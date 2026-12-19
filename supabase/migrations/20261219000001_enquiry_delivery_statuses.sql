-- ============================================================================
-- SUNSHINE INFRA – Saad Nadaf Architects
-- Enquiries Table Adjustment: Ensure source_page exists and email_status /
-- whatsapp_status (if present) are nullable for WhatsApp-redirect submissions.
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
  consent_given boolean not null default true,
  status text not null default 'new',
  assigned_to uuid references auth.users(id) on delete set null,
  source text not null default 'website'
);

alter table public.enquiries
  add column if not exists source_page text not null default '/';

do $$
begin
  if exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'enquiries'
      and column_name = 'email_status'
  ) then
    alter table public.enquiries alter column email_status drop not null;
    alter table public.enquiries alter column email_status drop default;
  end if;

  if exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'enquiries'
      and column_name = 'whatsapp_status'
  ) then
    alter table public.enquiries alter column whatsapp_status drop not null;
    alter table public.enquiries alter column whatsapp_status drop default;
  end if;
end $$;

alter table public.enquiries enable row level security;
