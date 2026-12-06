-- Floral website: initial schema.
-- Run in the Supabase SQL editor, or with the Supabase CLI: `supabase db push`.

-- ---------------------------------------------------------------------------
-- Admins
-- ---------------------------------------------------------------------------
-- Admin accounts are normal Supabase Auth users whose id is listed here.
-- After creating your user in Auth > Users, run:
--   insert into public.admin_users (user_id) values ('<your-user-uuid>');
create table public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

-- Users can see whether *they* are an admin (used by the frontend route guard).
create policy "Users can read their own admin row"
  on public.admin_users for select
  to authenticated
  using (user_id = (select auth.uid()));

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admin_users where user_id = auth.uid());
$$;

-- ---------------------------------------------------------------------------
-- Booking requests
-- ---------------------------------------------------------------------------
create type public.booking_status as enum (
  'new', 'contacted', 'consultation_scheduled', 'booked', 'declined', 'archived'
);

create table public.booking_requests (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null,
  email text not null,
  phone text,
  event_type text not null,
  event_date date,
  venue text,
  guest_count integer check (guest_count >= 0),
  budget text,
  message text,
  status public.booking_status not null default 'new',
  consultation_at timestamptz,
  admin_notes text
);

create index booking_requests_status_created_idx
  on public.booking_requests (status, created_at desc);

alter table public.booking_requests enable row level security;

-- No anon policies: the public form inserts through /api/booking-request using
-- the service role key (which bypasses RLS) so we can validate + send email.
create policy "Admins can read booking requests"
  on public.booking_requests for select
  to authenticated
  using ((select public.is_admin()));

create policy "Admins can update booking requests"
  on public.booking_requests for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "Admins can delete booking requests"
  on public.booking_requests for delete
  to authenticated
  using ((select public.is_admin()));

-- ---------------------------------------------------------------------------
-- Gallery
-- ---------------------------------------------------------------------------
create table public.gallery_images (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  storage_path text not null unique,
  caption text,
  sort_order integer not null default 0,
  published boolean not null default true
);

alter table public.gallery_images enable row level security;

create policy "Anyone can view published gallery images"
  on public.gallery_images for select
  to anon, authenticated
  using (published or (select public.is_admin()));

create policy "Admins manage gallery images"
  on public.gallery_images for all
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- Public bucket: files are readable by URL; only admins can write.
insert into storage.buckets (id, name, public)
values ('gallery', 'gallery', true)
on conflict (id) do nothing;

create policy "Admins can upload gallery files"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'gallery' and (select public.is_admin()));

create policy "Admins can update gallery files"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'gallery' and (select public.is_admin()));

create policy "Admins can delete gallery files"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'gallery' and (select public.is_admin()));
