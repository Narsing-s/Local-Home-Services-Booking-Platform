-- KaamSetu shared marketplace schema. Run in Supabase SQL Editor after reviewing.
create extension if not exists pgcrypto;

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admin_users enable row level security;
drop policy if exists "Admins can read own admin record" on public.admin_users;
create policy "Admins can read own admin record" on public.admin_users
  for select to authenticated using (user_id = auth.uid());
grant select on public.admin_users to authenticated;

create table if not exists public.bookings (
  id text primary key,
  created_at timestamptz not null default now(),
  customer_name text not null,
  phone text not null,
  service text not null,
  work_type text not null,
  description text not null default '',
  area text not null,
  address text not null,
  preferred_date date not null,
  preferred_time text not null default 'Any time',
  photo_url text,
  status text not null default 'pending',
  booking_fee integer not null default 100 check (booking_fee = 100),
  payment_status text not null default 'unpaid' check (payment_status in ('unpaid','paid','waived')),
  worker_name text,
  admin_note text,
  provider_id uuid references auth.users(id) on delete set null,
  provider_note text
);
alter table public.bookings add column if not exists provider_id uuid references auth.users(id) on delete set null;
alter table public.bookings add column if not exists provider_note text;
alter table public.bookings alter column description set default '';
alter table public.bookings drop constraint if exists bookings_status_check;
alter table public.bookings add constraint bookings_status_check check (status in ('pending','approved','rejected','assigned','in_progress','completed','cancelled'));
create index if not exists bookings_phone_idx on public.bookings(phone);
create index if not exists bookings_status_created_idx on public.bookings(status, created_at desc);
create index if not exists bookings_provider_idx on public.bookings(provider_id, created_at desc);
alter table public.bookings enable row level security;
grant insert on public.bookings to anon, authenticated;
grant select, update on public.bookings to authenticated;
drop policy if exists "Anyone can submit a booking" on public.bookings;
create policy "Anyone can submit a booking" on public.bookings
  for insert to anon, authenticated with check (status = 'pending' and payment_status = 'unpaid' and booking_fee = 100);

create table if not exists public.provider_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('professional','poojari')),
  full_name text not null,
  phone text not null,
  service text not null,
  languages text[] not null default '{}',
  rituals text[] not null default '{}',
  service_areas text[] not null default '{}',
  status text not null default 'pending' check (status in ('pending','approved','rejected','suspended')),
  created_at timestamptz not null default now(),
  verified_at timestamptz
);
alter table public.provider_profiles enable row level security;
drop policy if exists "Partners can view own profile" on public.provider_profiles;
create policy "Partners can view own profile" on public.provider_profiles
  for select to authenticated using (user_id = auth.uid());
drop policy if exists "Admins can view partner profiles" on public.provider_profiles;
create policy "Admins can view partner profiles" on public.provider_profiles
  for select to authenticated using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));
drop policy if exists "Partners can edit pending profile" on public.provider_profiles;
create policy "Partners can edit pending profile" on public.provider_profiles
  for update to authenticated using (user_id = auth.uid() and status = 'pending')
  with check (user_id = auth.uid() and status = 'pending');
drop policy if exists "Admins can verify partners" on public.provider_profiles;
create policy "Admins can verify partners" on public.provider_profiles
  for update to authenticated using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()))
  with check (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));
grant select, update on public.provider_profiles to authenticated;

-- Create a pending partner profile from trusted Auth signup metadata.
create or replace function public.create_provider_profile_from_signup()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare partner_role text;
begin
  partner_role := new.raw_user_meta_data->>'role';
  if partner_role in ('professional','poojari') then
    insert into public.provider_profiles(user_id,role,full_name,phone,service,languages,rituals,service_areas)
    values (
      new.id,
      partner_role,
      coalesce(new.raw_user_meta_data->>'full_name','Partner'),
      coalesce(new.raw_user_meta_data->>'phone',''),
      coalesce(new.raw_user_meta_data->>'service',case when partner_role='poojari' then 'Poojari' else 'Other' end),
      array(select jsonb_array_elements_text(coalesce(new.raw_user_meta_data->'languages','[]'::jsonb))),
      array(select jsonb_array_elements_text(coalesce(new.raw_user_meta_data->'rituals','[]'::jsonb))),
      array(select jsonb_array_elements_text(coalesce(new.raw_user_meta_data->'service_areas','[]'::jsonb)))
    ) on conflict (user_id) do nothing;
  end if;
  return new;
end;
$$;
drop trigger if exists create_provider_profile_after_signup on auth.users;
create trigger create_provider_profile_after_signup after insert on auth.users
for each row execute procedure public.create_provider_profile_from_signup();

-- Admins may view and manage all bookings. Providers may only view their own assignments.
drop policy if exists "Admins can view bookings" on public.bookings;
create policy "Admins can view bookings" on public.bookings
  for select to authenticated using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));
drop policy if exists "Assigned providers can view own jobs" on public.bookings;
create policy "Assigned providers can view own jobs" on public.bookings
  for select to authenticated using (provider_id = auth.uid() and exists (
    select 1 from public.provider_profiles p where p.user_id = auth.uid() and p.status = 'approved'
  ));
drop policy if exists "Admins can update bookings" on public.bookings;
create policy "Admins can update bookings" on public.bookings
  for update to authenticated using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()))
  with check (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

-- Provider workflow can only advance a job assigned to the signed-in, approved partner.
create or replace function public.provider_update_job(booking_id text, new_status text, job_note text default null)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare changed integer;
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  if not exists (select 1 from public.provider_profiles p where p.user_id = auth.uid() and p.status = 'approved') then
    raise exception 'Approved partner account required';
  end if;
  if new_status not in ('in_progress','completed') then raise exception 'Invalid job status'; end if;
  update public.bookings
     set status = new_status, provider_note = coalesce(job_note, provider_note)
   where id = booking_id and provider_id = auth.uid()
     and ((status = 'assigned' and new_status = 'in_progress') or (status = 'in_progress' and new_status = 'completed'));
  get diagnostics changed = row_count;
  if changed = 0 then raise exception 'Job not found or status transition is not allowed'; end if;
  return true;
end;
$$;
revoke all on function public.provider_update_job(text,text,text) from public;
grant execute on function public.provider_update_job(text,text,text) to authenticated;

-- Customer lookup requires both booking reference and phone; returns no address or payment details.
create or replace function public.track_customer_booking(lookup_phone text, lookup_booking_id text)
returns table (id text, service text, work_type text, status text, created_at timestamptz, area text)
language sql
security definer
set search_path = public
as $$
  select b.id, b.service, b.work_type, b.status, b.created_at, b.area
  from public.bookings b
  where b.phone = lookup_phone and lower(b.id) = lower(lookup_booking_id)
  limit 1;
$$;
revoke all on function public.track_customer_booking(text, text) from public;
grant execute on function public.track_customer_booking(text, text) to anon, authenticated;

-- After creating the first admin user in Supabase Auth, insert their UUID:
-- insert into public.admin_users (user_id) values ('YOUR-AUTH-USER-UUID');
