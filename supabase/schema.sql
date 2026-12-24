-- KaamSetu database schema. Run in Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admin_users enable row level security;
drop policy if exists "Admins can read own admin record" on public.admin_users;
create policy "Admins can read own admin record" on public.admin_users
  for select to authenticated using (user_id = auth.uid());

create table if not exists public.bookings (
  id text primary key,
  created_at timestamptz not null default now(),
  customer_name text not null,
  phone text not null,
  service text not null,
  work_type text not null,
  description text not null,
  area text not null,
  address text not null,
  preferred_date date not null,
  preferred_time text not null default 'Any time',
  photo_url text,
  status text not null default 'pending' check (status in ('pending','approved','rejected','assigned','completed','cancelled')),
  booking_fee integer not null default 100 check (booking_fee = 100),
  payment_status text not null default 'unpaid' check (payment_status in ('unpaid','paid','waived')),
  worker_name text,
  admin_note text
);
create index if not exists bookings_phone_idx on public.bookings(phone);
create index if not exists bookings_status_created_idx on public.bookings(status, created_at desc);
alter table public.bookings enable row level security;

grant select on public.admin_users to authenticated;
grant insert on public.bookings to anon, authenticated;
grant select, update on public.bookings to authenticated;

drop policy if exists "Admins can view bookings" on public.bookings;
drop policy if exists "Admins can update bookings" on public.bookings;
drop policy if exists "Anyone can submit a booking" on public.bookings;
-- Anyone may submit a booking request. Public users cannot read or modify requests.
create policy "Anyone can submit a booking" on public.bookings
  for insert to anon, authenticated with check (
    status = 'pending' and payment_status = 'unpaid' and booking_fee = 100
  );
create policy "Admins can view bookings" on public.bookings
  for select to authenticated using (
    exists (select 1 from public.admin_users a where a.user_id = auth.uid())
  );
create policy "Admins can update bookings" on public.bookings
  for update to authenticated using (
    exists (select 1 from public.admin_users a where a.user_id = auth.uid())
  ) with check (
    exists (select 1 from public.admin_users a where a.user_id = auth.uid())
  );

-- After creating an admin user in Supabase Authentication, add their UUID:
-- insert into public.admin_users (user_id) values ('YOUR-AUTH-USER-UUID');

-- Customer tracking requires both the booking reference and the matching phone number.
-- Only minimal, non-address booking details are returned.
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


-- KaamSetu advanced marketplace upgrade (additive; preserves existing booking rows).
create table if not exists public.provider_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  full_name text not null default '',
  phone text not null default '',
  email text not null default '',
  service_categories text[] not null default '{}',
  experience_years integer not null default 0 check (experience_years between 0 and 60),
  bio text not null default '',
  city text not null default '',
  area text not null default '',
  availability text not null default 'available' check (availability in ('available','busy','unavailable')),
  status text not null default 'pending' check (status in ('pending','verified','rejected','suspended')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.bookings add column if not exists customer_user_id uuid references auth.users(id) on delete set null;
alter table public.bookings add column if not exists provider_id uuid references public.provider_profiles(id) on delete set null;
alter table public.bookings add column if not exists cancelled_at timestamptz;
create index if not exists bookings_customer_user_idx on public.bookings(customer_user_id, created_at desc);
create index if not exists bookings_provider_idx on public.bookings(provider_id, status, preferred_date);
create index if not exists providers_status_idx on public.provider_profiles(status, created_at desc);

create table if not exists public.service_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text not null default '',
  active boolean not null default true,
  created_at timestamptz not null default now()
);
insert into public.service_categories(name,description) values
 ('Painter','Interior, exterior and touch-ups'),('Plumber','Leaks, fittings and repairs'),
 ('Mason','Brickwork, plaster and tiling'),('Electrician','Wiring, fans and installations'),
 ('Poojari','Home poojas, vrathams and homams'),('Carpenter','Furniture, doors and woodwork'),
 ('AC technician','AC service and installation'),('Cleaner','Deep cleaning and maintenance'),
 ('Pest control','Home and commercial pest control'),('Appliance repair','Refrigerator, washing machine and RO')
on conflict(name) do nothing;

create table if not exists public.booking_events (
  id uuid primary key default gen_random_uuid(),
  booking_id text not null references public.bookings(id) on delete cascade,
  actor_id uuid references auth.users(id) on delete set null,
  event_type text not null,
  note text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists booking_events_booking_idx on public.booking_events(booking_id,created_at desc);

create table if not exists public.booking_reviews (
  id uuid primary key default gen_random_uuid(),
  booking_id text not null unique references public.bookings(id) on delete cascade,
  customer_user_id uuid not null references auth.users(id) on delete cascade,
  provider_id uuid references public.provider_profiles(id) on delete set null,
  rating integer not null check (rating between 1 and 5),
  comment text not null default '',
  created_at timestamptz not null default now()
);
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  message text not null,
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists notifications_user_idx on public.notifications(user_id,created_at desc);

alter table public.provider_profiles enable row level security;
alter table public.service_categories enable row level security;
alter table public.booking_events enable row level security;
alter table public.booking_reviews enable row level security;
alter table public.notifications enable row level security;

drop policy if exists "Anyone can submit a booking" on public.bookings;
create policy "Anyone can submit a booking" on public.bookings for insert to anon, authenticated
with check (status='pending' and payment_status='unpaid' and booking_fee=100 and (customer_user_id is null or customer_user_id=auth.uid()));
drop policy if exists "Customers can view own bookings" on public.bookings;
create policy "Customers can view own bookings" on public.bookings for select to authenticated using (customer_user_id=auth.uid());
drop policy if exists "Assigned providers can view jobs" on public.bookings;
create policy "Assigned providers can view jobs" on public.bookings for select to authenticated using (
 exists(select 1 from public.provider_profiles p where p.id=provider_id and p.user_id=auth.uid() and p.status='verified')
);


drop policy if exists "Users can read own provider profile" on public.provider_profiles;
create policy "Users can read own provider profile" on public.provider_profiles for select to authenticated using (user_id=auth.uid());
drop policy if exists "Admins can manage provider profiles" on public.provider_profiles;
create policy "Admins can manage provider profiles" on public.provider_profiles for all to authenticated
using (exists(select 1 from public.admin_users a where a.user_id=auth.uid()))
with check (exists(select 1 from public.admin_users a where a.user_id=auth.uid()));
drop policy if exists "Public can read active services" on public.service_categories;
create policy "Public can read active services" on public.service_categories for select to anon,authenticated using (active=true or exists(select 1 from public.admin_users a where a.user_id=auth.uid()));
drop policy if exists "Admins manage services" on public.service_categories;
create policy "Admins manage services" on public.service_categories for all to authenticated
using (exists(select 1 from public.admin_users a where a.user_id=auth.uid()))
with check (exists(select 1 from public.admin_users a where a.user_id=auth.uid()));
drop policy if exists "Customers read own booking events" on public.booking_events;
create policy "Customers read own booking events" on public.booking_events for select to authenticated using (
 exists(select 1 from public.bookings b where b.id=booking_id and b.customer_user_id=auth.uid())
 or exists(select 1 from public.admin_users a where a.user_id=auth.uid())
 or exists(select 1 from public.bookings b join public.provider_profiles p on p.id=b.provider_id where b.id=booking_id and p.user_id=auth.uid())
);
drop policy if exists "Users read own notifications" on public.notifications;
create policy "Users read own notifications" on public.notifications for select to authenticated using(user_id=auth.uid());
drop policy if exists "Users update own notifications" on public.notifications;
create policy "Users update own notifications" on public.notifications for update to authenticated using(user_id=auth.uid()) with check(user_id=auth.uid());
drop policy if exists "Customers manage own reviews" on public.booking_reviews;
create policy "Customers manage own reviews" on public.booking_reviews for all to authenticated using(customer_user_id=auth.uid()) with check(customer_user_id=auth.uid());

grant select on public.provider_profiles to authenticated;
grant select on public.service_categories to anon,authenticated;
grant select on public.booking_events, public.booking_reviews, public.notifications to authenticated;
grant update (read_at) on public.notifications to authenticated;

-- Automatically create a limited provider profile for people who sign up with role=provider.
create or replace function public.handle_marketplace_signup()
returns trigger language plpgsql security definer set search_path=public,auth as $$
begin
 if new.raw_user_meta_data->>'role'='provider' then
  insert into public.provider_profiles(user_id,full_name,phone,email)
  values(new.id,coalesce(new.raw_user_meta_data->>'full_name',''),coalesce(new.raw_user_meta_data->>'phone',''),coalesce(new.email,''))
  on conflict(user_id) do nothing;
 end if;
 return new;
end; $$;
drop trigger if exists on_marketplace_user_created on auth.users;
create trigger on_marketplace_user_created after insert on auth.users for each row execute procedure public.handle_marketplace_signup();

-- Provider status is admin-controlled; providers can only update their own availability/profile fields.
create or replace function public.protect_provider_status()
returns trigger language plpgsql security definer set search_path=public as $$
begin
 if auth.uid() is not null and not exists(select 1 from public.admin_users where user_id=auth.uid()) then
  if new.status is distinct from old.status or new.user_id is distinct from old.user_id then
   raise exception 'Only an administrator can change provider verification status.';
  end if;
 end if;
 new.updated_at=now();
 return new;
end; $$;
drop trigger if exists provider_status_guard on public.provider_profiles;
create trigger provider_status_guard before update on public.provider_profiles for each row execute procedure public.protect_provider_status();

create or replace function public.customer_cancel_booking(booking_ref text)
returns boolean language plpgsql security definer set search_path=public as $$
declare changed integer;
begin
 update public.bookings set status='cancelled',cancelled_at=now()
 where id=booking_ref and customer_user_id=auth.uid() and status in ('pending','approved');
 get diagnostics changed=row_count;
 if changed=1 then
  insert into public.booking_events(booking_id,actor_id,event_type,note) values(booking_ref,auth.uid(),'cancelled','Cancelled by customer');
 end if;
 return changed=1;
end; $$;
revoke all on function public.customer_cancel_booking(text) from public;
grant execute on function public.customer_cancel_booking(text) to authenticated;

create or replace function public.provider_update_job(booking_ref text,new_status text,note_text text default '')
returns boolean language plpgsql security definer set search_path=public as $$
declare changed integer;
begin
 if new_status not in ('accepted','on_the_way','started','completed') then raise exception 'Invalid job status.'; end if;
 update public.bookings b set status=case when new_status='accepted' then 'assigned' when new_status='on_the_way' then 'assigned' when new_status='started' then 'assigned' else 'completed' end,
 admin_note=case when note_text='' then b.admin_note else note_text end
 where b.id=booking_ref and b.provider_id in (select p.id from public.provider_profiles p where p.user_id=auth.uid() and p.status='verified')
 and ((new_status='accepted' and b.status='assigned') or (new_status in ('on_the_way','started') and b.status='assigned') or (new_status='completed' and b.status='assigned'));
 get diagnostics changed=row_count;
 if changed=1 then
  insert into public.booking_events(booking_id,actor_id,event_type,note) values(booking_ref,auth.uid(),new_status,note_text);
 end if;
 return changed=1;
end; $$;
revoke all on function public.provider_update_job(text,text,text) from public;
grant execute on function public.provider_update_job(text,text,text) to authenticated;

create or replace function public.customer_submit_review(booking_ref text,stars integer,review_text text default '')
returns uuid language plpgsql security definer set search_path=public as $$
declare new_review uuid; provider_ref uuid;
begin
 if stars<1 or stars>5 then raise exception 'Rating must be between 1 and 5.'; end if;
 select provider_id into provider_ref from public.bookings where id=booking_ref and customer_user_id=auth.uid() and status='completed';
 if not found then raise exception 'Only completed bookings can be reviewed.'; end if;
 insert into public.booking_reviews(booking_id,customer_user_id,provider_id,rating,comment)
 values(booking_ref,auth.uid(),provider_ref,stars,review_text) returning id into new_review;
 return new_review;
end; $$;
revoke all on function public.customer_submit_review(text,integer,text) from public;
grant execute on function public.customer_submit_review(text,integer,text) to authenticated;

-- Admin/provider assignment history is recorded by the admin UI and database events.


-- Operational state and role-specific permissions.
alter table public.bookings add column if not exists provider_job_status text not null default 'assigned'
 check (provider_job_status in ('assigned','accepted','on_the_way','started','completed'));
grant update (full_name,phone,service_categories,experience_years,bio,city,area,availability) on public.provider_profiles to authenticated;
grant update on public.provider_profiles to authenticated;
create or replace function public.provider_update_job(booking_ref text,new_status text,note_text text default '')
returns boolean language plpgsql security definer set search_path=public as $$
declare changed integer;
begin
 if new_status not in ('accepted','on_the_way','started','completed') then raise exception 'Invalid job status.'; end if;
 update public.bookings b set provider_job_status=new_status,
 status=case when new_status='completed' then 'completed' else 'assigned' end,
 admin_note=case when note_text='' then b.admin_note else note_text end
 where b.id=booking_ref and b.provider_id in (select p.id from public.provider_profiles p where p.user_id=auth.uid() and p.status='verified')
 and ((new_status='accepted' and b.provider_job_status='assigned') or
      (new_status='on_the_way' and b.provider_job_status='accepted') or
      (new_status='started' and b.provider_job_status='on_the_way') or
      (new_status='completed' and b.provider_job_status='started'));
 get diagnostics changed=row_count;
 if changed=1 then insert into public.booking_events(booking_id,actor_id,event_type,note) values(booking_ref,auth.uid(),new_status,note_text); end if;
 return changed=1;
end; $$;
revoke all on function public.provider_update_job(text,text,text) from public;
grant execute on function public.provider_update_job(text,text,text) to authenticated;


drop policy if exists "Providers update own profile" on public.provider_profiles;
create policy "Providers update own profile" on public.provider_profiles for update to authenticated using(user_id=auth.uid()) with check(user_id=auth.uid());

grant insert,update,delete on public.service_categories to authenticated;
