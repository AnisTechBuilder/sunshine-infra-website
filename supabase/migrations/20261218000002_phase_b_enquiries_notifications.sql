-- ============================================================================
-- SUNSHINE INFRA – Saad Nadaf Architects
-- Phase B Migration: Enquiry Management, References, Notifications & Notes
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Enquiry Reference Sequence & Helper
-- Generates SI-YYYY-0001 format sequential references.
-- ----------------------------------------------------------------------------
create sequence if not exists public.enquiry_reference_seq start with 1 increment by 1;

-- ----------------------------------------------------------------------------
-- 2. Extend Enquiries Table (B2)
-- Preserves existing Phase 1 columns while adding B2 canonical columns.
-- ----------------------------------------------------------------------------
alter table public.enquiries add column if not exists reference text;
alter table public.enquiries add column if not exists mobile text;
alter table public.enquiries add column if not exists whatsapp_number text;
alter table public.enquiries add column if not exists project_type text;
alter table public.enquiries add column if not exists location text not null default '';
alter table public.enquiries add column if not exists budget_range text not null default 'Not sure';
alter table public.enquiries add column if not exists requirements text;
alter table public.enquiries add column if not exists priority text not null default 'normal';
alter table public.enquiries add column if not exists next_follow_up_at timestamptz;
alter table public.enquiries add column if not exists last_contacted_at timestamptz;
alter table public.enquiries add column if not exists ip_address text;
alter table public.enquiries add column if not exists consent_at timestamptz;
alter table public.enquiries add column if not exists last_reminder_sent_at timestamptz;

-- Backfill existing rows cleanly
update public.enquiries
set
  reference = coalesce(
    reference,
    'SI-' || extract(year from created_at)::int || '-' || lpad(nextval('public.enquiry_reference_seq')::text, 4, '0')
  ),
  mobile = coalesce(mobile, phone),
  whatsapp_number = coalesce(whatsapp_number, phone),
  project_type = coalesce(project_type, service),
  requirements = coalesce(requirements, message, ''),
  consent_at = coalesce(consent_at, created_at);

-- Normalize status values to lowercase B2 set
alter table public.enquiries drop constraint if exists enquiries_status_check;

update public.enquiries
set status = case lower(status)
  when 'new' then 'new'
  when 'contacted' then 'contacted'
  when 'follow-up' then 'follow_up'
  when 'follow_up' then 'follow_up'
  when 'quotation sent' then 'quotation_sent'
  when 'quotation_sent' then 'quotation_sent'
  when 'converted' then 'converted'
  when 'closed' then 'closed'
  else 'new'
end;

alter table public.enquiries
  alter column status set default 'new',
  add constraint enquiries_status_check check (
    status in ('new', 'contacted', 'follow_up', 'quotation_sent', 'converted', 'closed')
  );

alter table public.enquiries drop constraint if exists enquiries_priority_check;
alter table public.enquiries
  add constraint enquiries_priority_check check (priority in ('normal', 'high'));

alter table public.enquiries drop constraint if exists enquiries_budget_range_check;
alter table public.enquiries
  add constraint enquiries_budget_range_check check (
    budget_range in (
      'Under ₹10 lakh',
      '₹10–25 lakh',
      '₹25–50 lakh',
      '₹50 lakh–1 crore',
      'Above ₹1 crore',
      'Not sure'
    )
  );

create unique index if not exists idx_enquiries_reference on public.enquiries (reference);
create index if not exists idx_enquiries_next_follow_up on public.enquiries (next_follow_up_at) where next_follow_up_at is not null;
create index if not exists idx_enquiries_priority on public.enquiries (priority);

create or replace function public.assign_enquiry_defaults()
returns trigger
language plpgsql
as $$
begin
  if new.reference is null or char_length(trim(new.reference)) = 0 then
    new.reference := 'SI-' || extract(year from coalesce(new.created_at, now()))::int || '-' ||
      lpad(nextval('public.enquiry_reference_seq')::text, 4, '0');
  end if;
  if new.mobile is null then
    new.mobile := new.phone;
  end if;
  if new.project_type is null then
    new.project_type := new.service;
  end if;
  if new.requirements is null then
    new.requirements := coalesce(new.message, '');
  end if;
  if new.consent_given = true and new.consent_at is null then
    new.consent_at := coalesce(new.created_at, now());
  end if;
  return new;
end;
$$;

drop trigger if exists trg_enquiries_defaults on public.enquiries;
create trigger trg_enquiries_defaults
  before insert on public.enquiries
  for each row
  execute function public.assign_enquiry_defaults();

-- ----------------------------------------------------------------------------
-- 3. Align Enquiry Notifications Status Values (pending, sent, failed)
-- ----------------------------------------------------------------------------
alter table public.enquiry_notifications drop constraint if exists enquiry_notifications_status_check;

update public.enquiry_notifications
set status = case lower(status)
  when 'sent' then 'sent'
  when 'failed' then 'failed'
  else 'pending'
end;

alter table public.enquiry_notifications
  alter column status set default 'pending',
  add constraint enquiry_notifications_status_check check (
    status in ('pending', 'sent', 'failed')
  );

grant select, update on public.enquiry_notifications to authenticated;

drop policy if exists "Admins can read enquiry notifications" on public.enquiry_notifications;
create policy "Admins can read enquiry notifications"
  on public.enquiry_notifications
  for select
  to authenticated
  using (public.is_active_admin());

-- ----------------------------------------------------------------------------
-- 4. Internal Enquiry Notes Table (B4)
-- ----------------------------------------------------------------------------
create table if not exists public.enquiry_notes (
  id uuid primary key default gen_random_uuid(),
  enquiry_id uuid not null references public.enquiries(id) on delete cascade,
  author_id uuid references auth.users(id) on delete set null,
  author_name text not null,
  note text not null check (char_length(trim(note)) between 1 and 2000),
  created_at timestamptz not null default now()
);

create index if not exists idx_enquiry_notes_enquiry_id
  on public.enquiry_notes (enquiry_id, created_at desc);

alter table public.enquiry_notes enable row level security;
revoke all on public.enquiry_notes from anon;
grant select, insert on public.enquiry_notes to authenticated;

drop policy if exists "Admins can manage enquiry notes" on public.enquiry_notes;
create policy "Admins can manage enquiry notes"
  on public.enquiry_notes
  for all
  to authenticated
  using (public.is_active_admin())
  with check (public.is_active_admin());

-- ----------------------------------------------------------------------------
-- 5. Extend Audit Log Event Types for Phase B Actions
-- ----------------------------------------------------------------------------
alter table public.audit_log drop constraint if exists audit_log_event_type_check;
alter table public.audit_log
  add constraint audit_log_event_type_check check (
    event_type in (
      'login',
      'logout',
      'failed_login',
      'mfa_enrolled',
      'mfa_verified',
      'password_reset_requested',
      'session_timeout',
      'project_created',
      'project_updated',
      'project_deleted',
      'project_image_uploaded',
      'project_image_deleted',
      'enquiry_updated',
      'enquiry_assigned',
      'enquiry_note_added',
      'notification_retried',
      'reminder_sent'
    )
  );
