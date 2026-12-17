-- ============================================================================
-- SUNSHINE INFRA – Saad Nadaf Architects
-- Phase 1 Migration: Enquiries, Notification Tracking & User Profiles
-- Blueprint Reference: Sections 6 (Data Structure) & 7 (Security Checklist)
-- ============================================================================
--
-- RETENTION & DELETION POLICY PLACEHOLDER:
-- Data retention windows, archival procedures, and client enquiry deletion /
-- anonymization rules still require owner input before handling live customer
-- data in production. Review and enforce scheduled cleanup policies prior to
-- Phase 8 launch.
-- ============================================================================

create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. Enquiries Table
-- Stores validated public website enquiries before any notification dispatch.
-- ----------------------------------------------------------------------------
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  name text not null check (char_length(trim(name)) between 2 and 120),
  phone text not null check (char_length(trim(phone)) between 7 and 25),
  email text check (email is null or char_length(trim(email)) <= 254),
  service text not null check (
    service in (
      'Residential',
      'Commercial',
      'Interior Design',
      'Civil Construction',
      'Other'
    )
  ),
  message text check (message is null or char_length(message) <= 4000),
  consent_given boolean not null default false check (consent_given = true),
  status text not null default 'New' check (
    status in (
      'New',
      'Contacted',
      'Follow-up',
      'Quotation Sent',
      'Converted',
      'Closed'
    )
  ),
  assigned_to uuid references auth.users(id) on delete set null,
  source text not null default 'website' check (
    source in ('website', 'whatsapp', 'referral', 'portal', 'other')
  )
);

comment on table public.enquiries is
  'Client enquiries captured from the public website. Retention and deletion rules require owner input before production launch.';

create index if not exists idx_enquiries_created_at
  on public.enquiries (created_at desc);

create index if not exists idx_enquiries_status
  on public.enquiries (status);

create index if not exists idx_enquiries_assigned_to
  on public.enquiries (assigned_to)
  where assigned_to is not null;

-- ----------------------------------------------------------------------------
-- 2. Enquiry Notifications Table
-- Independent delivery record per channel (dashboard, email, whatsapp).
-- Phase 1 inserts Pending rows; Phase 4 dispatches and updates status/attempts.
-- ----------------------------------------------------------------------------
create table if not exists public.enquiry_notifications (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  enquiry_id uuid not null references public.enquiries(id) on delete cascade,
  channel text not null check (channel in ('dashboard', 'email', 'whatsapp')),
  status text not null default 'Pending' check (status in ('Pending', 'Sent', 'Failed')),
  provider_message_id text,
  error text,
  attempts integer not null default 0 check (attempts >= 0),
  sent_at timestamptz,
  constraint uq_enquiry_notifications_enquiry_channel unique (enquiry_id, channel)
);

comment on table public.enquiry_notifications is
  'Per-channel notification delivery log for enquiries (dashboard, email, whatsapp).';

create index if not exists idx_enquiry_notifications_created_at
  on public.enquiry_notifications (created_at desc);

create index if not exists idx_enquiry_notifications_status
  on public.enquiry_notifications (status);

create index if not exists idx_enquiry_notifications_enquiry_id
  on public.enquiry_notifications (enquiry_id);

-- ----------------------------------------------------------------------------
-- 3. Profiles Table
-- Role-based user directory mapped to auth.users (activated in Phase 2/5).
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  display_name text not null check (char_length(trim(display_name)) between 1 and 120),
  role text not null check (
    role in (
      'Super Admin',
      'Office Manager',
      'Architect',
      'Civil Engineer',
      'Site Supervisor',
      'Accountant',
      'Client'
    )
  ),
  active boolean not null default true
);

comment on table public.profiles is
  'Internal staff and client portal profiles with role-based permissions (Phase 2+).';

create index if not exists idx_profiles_created_at
  on public.profiles (created_at desc);

create index if not exists idx_profiles_role
  on public.profiles (role);

create index if not exists idx_profiles_active
  on public.profiles (active);

-- ----------------------------------------------------------------------------
-- 4. Updated-at Trigger Helper
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_enquiries_updated_at on public.enquiries;
create trigger trg_enquiries_updated_at
  before update on public.enquiries
  for each row
  execute function public.set_updated_at();

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row
  execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 5. Row Level Security (RLS) & Access Controls
-- Only the server (service_role) can insert or read enquiries in Phase 1.
-- No anonymous read, insert, update, or delete access on any table.
-- ----------------------------------------------------------------------------
alter table public.enquiries enable row level security;
alter table public.enquiry_notifications enable row level security;
alter table public.profiles enable row level security;

revoke all on public.enquiries from anon, authenticated;
revoke all on public.enquiry_notifications from anon, authenticated;
revoke all on public.profiles from anon;

-- Authenticated users may read only their own profile (for Phase 2 portal login).
-- Enquiries and notifications remain strictly service_role only until Phase 2/4
-- role policies are added.
grant select on public.profiles to authenticated;

drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles
  for select
  to authenticated
  using (auth.uid() = user_id);
