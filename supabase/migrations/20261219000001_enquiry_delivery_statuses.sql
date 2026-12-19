-- ============================================================================
-- SUNSHINE INFRA – Saad Nadaf Architects
-- Enquiry Delivery Status Migration (Email via Resend & WhatsApp Cloud API)
-- Safe to run on either a fresh database or an existing schema.
-- ============================================================================

create extension if not exists pgcrypto;

create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  name text not null check (char_length(trim(name)) between 2 and 120),
  phone text not null check (char_length(trim(phone)) between 7 and 25),
  email text check (email is null or char_length(trim(email)) <= 254),
  service text not null default 'Other',
  message text,
  source_page text not null default '/',
  email_status text not null default 'not_configured'
    check (email_status in ('sent', 'failed', 'not_configured')),
  whatsapp_status text not null default 'not_configured'
    check (whatsapp_status in ('sent', 'failed', 'not_configured')),
  consent_given boolean not null default true,
  status text not null default 'new',
  assigned_to uuid references auth.users(id) on delete set null,
  source text not null default 'website'
);

alter table public.enquiries
  add column if not exists source_page text not null default '/';

alter table public.enquiries
  add column if not exists email_status text not null default 'not_configured';

alter table public.enquiries
  add column if not exists whatsapp_status text not null default 'not_configured';

alter table public.enquiries drop constraint if exists enquiries_email_status_check;
alter table public.enquiries
  add constraint enquiries_email_status_check
  check (email_status in ('sent', 'failed', 'not_configured'));

alter table public.enquiries drop constraint if exists enquiries_whatsapp_status_check;
alter table public.enquiries
  add constraint enquiries_whatsapp_status_check
  check (whatsapp_status in ('sent', 'failed', 'not_configured'));

alter table public.enquiries enable row level security;
