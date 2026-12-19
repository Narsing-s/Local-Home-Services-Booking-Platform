-- KaamSetu database schema. Run in Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admin_users enable row level security;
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
