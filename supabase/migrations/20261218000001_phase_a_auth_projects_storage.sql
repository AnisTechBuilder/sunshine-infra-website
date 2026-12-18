-- ============================================================================
-- SUNSHINE INFRA – Saad Nadaf Architects
-- Phase A Migration: Roles, Auth Audit Log, Lockouts, Projects, Storage & RLS
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Roles Reference Table (Blueprint Section 4)
-- ----------------------------------------------------------------------------
create table if not exists public.roles (
  name text primary key check (
    name in (
      'owner',
      'office_manager',
      'architect',
      'civil_engineer',
      'site_supervisor',
      'accountant',
      'client'
    )
  ),
  label text not null,
  modules text[] not null default '{}',
  is_admin boolean not null default false,
  requires_mfa boolean not null default false
);

insert into public.roles (name, label, modules, is_admin, requires_mfa)
values
  (
    'owner',
    'Super Admin / Owner',
    array[
      'dashboard', 'enquiries', 'projects', 'site_reports', 'checklists',
      'materials', 'labour', 'drawings', 'clients', 'accounts', 'team',
      'calendar', 'reports', 'settings'
    ],
    true,
    true
  ),
  (
    'office_manager',
    'Office Manager',
    array['dashboard', 'enquiries', 'clients', 'projects', 'calendar', 'team', 'reports'],
    true,
    false
  ),
  (
    'architect',
    'Architect',
    array['dashboard', 'projects', 'drawings', 'clients'],
    true,
    false
  ),
  (
    'civil_engineer',
    'Civil Engineer',
    array['dashboard', 'projects', 'site_reports', 'checklists', 'materials'],
    true,
    false
  ),
  (
    'site_supervisor',
    'Site Supervisor',
    array['dashboard', 'projects', 'site_reports', 'labour', 'checklists', 'materials'],
    true,
    false
  ),
  (
    'accountant',
    'Accountant',
    array['dashboard', 'accounts', 'reports'],
    true,
    false
  ),
  (
    'client',
    'Client',
    array['dashboard', 'client_projects'],
    false,
    false
  )
on conflict (name) do update set
  label = excluded.label,
  modules = excluded.modules,
  is_admin = excluded.is_admin,
  requires_mfa = excluded.requires_mfa;

-- ----------------------------------------------------------------------------
-- 2. Align Profiles Table to Lowercase Roles
-- ----------------------------------------------------------------------------
alter table public.profiles add column if not exists email text;

alter table public.profiles drop constraint if exists profiles_role_check;

update public.profiles
set role = case role
  when 'Super Admin' then 'owner'
  when 'Office Manager' then 'office_manager'
  when 'Architect' then 'architect'
  when 'Civil Engineer' then 'civil_engineer'
  when 'Site Supervisor' then 'site_supervisor'
  when 'Accountant' then 'accountant'
  when 'Client' then 'client'
  else lower(replace(role, ' ', '_'))
end;

alter table public.profiles
  add constraint profiles_role_fkey
  foreign key (role) references public.roles(name);

-- ----------------------------------------------------------------------------
-- 3. Enquiries Unread Flag (for Phase A3 Dashboard Card)
-- ----------------------------------------------------------------------------
alter table public.enquiries
  add column if not exists is_read boolean not null default false;

create index if not exists idx_enquiries_is_read
  on public.enquiries (is_read)
  where is_read = false;

-- ----------------------------------------------------------------------------
-- 4. Security Helpers (RLS helper functions)
-- ----------------------------------------------------------------------------
create or replace function public.current_user_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select p.role
  from public.profiles p
  where p.user_id = auth.uid()
    and p.active = true
  limit 1;
$$;

create or replace function public.is_active_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles p
    join public.roles r on r.name = p.role
    where p.user_id = auth.uid()
      and p.active = true
      and r.is_admin = true
  );
$$;

-- ----------------------------------------------------------------------------
-- 5. Audit Log & Login Rate-Limit / Lockout Tables
-- ----------------------------------------------------------------------------
create table if not exists public.audit_log (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  user_id uuid references auth.users(id) on delete set null,
  email text,
  event_type text not null check (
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
      'project_image_deleted'
    )
  ),
  ip_address text,
  user_agent text,
  metadata jsonb not null default '{}'::jsonb
);

create index if not exists idx_audit_log_created_at on public.audit_log (created_at desc);
create index if not exists idx_audit_log_user_id on public.audit_log (user_id);
create index if not exists idx_audit_log_event_type on public.audit_log (event_type);

create table if not exists public.login_attempts (
  key text primary key,
  failed_count integer not null default 0 check (failed_count >= 0),
  first_failed_at timestamptz not null default now(),
  locked_until timestamptz,
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 6. Projects & Project Images Tables
-- ----------------------------------------------------------------------------
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(trim(title)) between 2 and 160),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  category text not null check (
    category in ('residential', 'commercial', 'interior', 'civil')
  ),
  status text not null default 'upcoming' check (
    status in ('upcoming', 'ongoing', 'completed')
  ),
  location text not null default '',
  summary text not null default '',
  description text not null default '',
  scope text[] not null default '{}',
  materials text[] not null default '{}',
  year text not null default '',
  area text not null default '',
  progress_percent integer not null default 0 check (progress_percent between 0 and 100),
  start_date date,
  target_date date,
  completed_date date,
  client_id uuid references auth.users(id) on delete set null,
  is_published boolean not null default false,
  is_sample boolean not null default false,
  featured_on_home boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_projects_status on public.projects (status);
create index if not exists idx_projects_category on public.projects (category);
create index if not exists idx_projects_published on public.projects (is_published);
create index if not exists idx_projects_client_id on public.projects (client_id) where client_id is not null;

create or replace function public.sync_project_completion_fields()
returns trigger
language plpgsql
as $$
begin
  if new.status = 'completed' then
    new.progress_percent := 100;
    if new.completed_date is null then
      new.completed_date := current_date;
    end if;
  end if;
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists trg_projects_sync on public.projects;
create trigger trg_projects_sync
  before insert or update on public.projects
  for each row
  execute function public.sync_project_completion_fields();

create table if not exists public.project_images (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  storage_path text not null,
  caption text not null default '',
  sort_order integer not null default 0,
  is_cover boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_project_images_project_id
  on public.project_images (project_id, sort_order);

-- ----------------------------------------------------------------------------
-- 7. Row Level Security Policies (Strict Least-Privilege)
-- ----------------------------------------------------------------------------
alter table public.roles enable row level security;
alter table public.audit_log enable row level security;
alter table public.login_attempts enable row level security;
alter table public.projects enable row level security;
alter table public.project_images enable row level security;

revoke all on public.roles from anon;
revoke all on public.audit_log from anon, authenticated;
revoke all on public.login_attempts from anon, authenticated;

-- Roles readable by authenticated users
grant select on public.roles to authenticated;
drop policy if exists "Authenticated users can read roles" on public.roles;
create policy "Authenticated users can read roles"
  on public.roles
  for select
  to authenticated
  using (true);

-- Profiles: owner/office_manager can view all profiles; any user can view own profile
drop policy if exists "Admins can view all profiles" on public.profiles;
create policy "Admins can view all profiles"
  on public.profiles
  for select
  to authenticated
  using (public.current_user_role() in ('owner', 'office_manager'));

-- Audit log: only owner can read (server inserts via service_role)
grant select on public.audit_log to authenticated;
drop policy if exists "Owner can view audit logs" on public.audit_log;
create policy "Owner can view audit logs"
  on public.audit_log
  for select
  to authenticated
  using (public.current_user_role() = 'owner');

-- Enquiries: active internal staff/admins can read/update; anon/clients cannot
grant select, update on public.enquiries to authenticated;
drop policy if exists "Admins can read enquiries" on public.enquiries;
create policy "Admins can read enquiries"
  on public.enquiries
  for select
  to authenticated
  using (public.is_active_admin());

drop policy if exists "Admins can update enquiries" on public.enquiries;
create policy "Admins can update enquiries"
  on public.enquiries
  for update
  to authenticated
  using (public.is_active_admin())
  with check (public.is_active_admin());

-- Projects:
-- 1. Public/anon can read only published projects
-- 2. Clients can read their own assigned projects (client_id = auth.uid())
-- 3. Active admins can read/write all projects
grant select on public.projects to anon, authenticated;
grant insert, update, delete on public.projects to authenticated;

drop policy if exists "Public can read published projects" on public.projects;
create policy "Public can read published projects"
  on public.projects
  for select
  to anon, authenticated
  using (is_published = true);

drop policy if exists "Clients can read own assigned projects" on public.projects;
create policy "Clients can read own assigned projects"
  on public.projects
  for select
  to authenticated
  using (client_id = auth.uid());

drop policy if exists "Admins can manage all projects" on public.projects;
create policy "Admins can manage all projects"
  on public.projects
  for all
  to authenticated
  using (public.is_active_admin())
  with check (public.is_active_admin());

-- Project Images: follow parent project visibility
grant select on public.project_images to anon, authenticated;
grant insert, update, delete on public.project_images to authenticated;

drop policy if exists "Public can read published project images" on public.project_images;
create policy "Public can read published project images"
  on public.project_images
  for select
  to anon, authenticated
  using (
    exists (
      select 1 from public.projects p
      where p.id = project_images.project_id
        and p.is_published = true
    )
  );

drop policy if exists "Clients can read own project images" on public.project_images;
create policy "Clients can read own project images"
  on public.project_images
  for select
  to authenticated
  using (
    exists (
      select 1 from public.projects p
      where p.id = project_images.project_id
        and p.client_id = auth.uid()
    )
  );

drop policy if exists "Admins can manage project images" on public.project_images;
create policy "Admins can manage project images"
  on public.project_images
  for all
  to authenticated
  using (public.is_active_admin())
  with check (public.is_active_admin());

-- ----------------------------------------------------------------------------
-- 8. Private Storage Bucket for Project Photos (10MB, JPG/PNG/WebP)
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'project-photos',
  'project-photos',
  false,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  public = false,
  file_size_limit = 10485760,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

drop policy if exists "Admins can manage project-photos objects" on storage.objects;
create policy "Admins can manage project-photos objects"
  on storage.objects
  for all
  to authenticated
  using (bucket_id = 'project-photos' and public.is_active_admin())
  with check (bucket_id = 'project-photos' and public.is_active_admin());

-- ----------------------------------------------------------------------------
-- 9. Seed Sample Projects (Marked is_sample = true until owner replaces them)
-- ----------------------------------------------------------------------------
insert into public.projects (
  title, slug, category, status, location, summary, description,
  scope, materials, year, area, progress_percent, is_published, is_sample, featured_on_home
)
values
  (
    'Courtyard Villa Residence',
    'courtyard-villa-residence',
    'residential',
    'completed',
    'Location Placeholder',
    'A two-storey private residence organized around a shaded central courtyard, limestone colonnades, and passive cross-ventilation.',
    'SAMPLE PROJECT — Designed as an inward-looking sanctuary, this courtyard villa frames filtered daylight across travertine floors and textured plaster walls.',
    array['Architectural Design', 'Landscape Integration', 'Turnkey Civil Execution'],
    array['Honed Limestone', 'Architectural Concrete', 'Seasoned Teak', 'Lime Plaster'],
    'Sample',
    'Area Placeholder',
    100,
    true,
    true,
    true
  ),
  (
    'Atelier Residence Interiors',
    'atelier-residence-interiors',
    'interior',
    'completed',
    'Location Placeholder',
    'Calm residential interiors composed with monolithic stone counters, fluted oak cabinetry, and concealed architectural lighting.',
    'SAMPLE PROJECT — Crafted for quiet tactile richness, the interior palette pairs warm ivory mineral finishes with brushed brass details and custom timber millwork.',
    array['Interior Architecture', 'Custom Joinery', 'Lighting & Finish Curation'],
    array['Brushed Limestone', 'White Oak Millwork', 'Aged Brass', 'Bouclé Upholstery'],
    'Sample',
    'Area Placeholder',
    100,
    true,
    true,
    true
  ),
  (
    'Atrium Studio Pavilion',
    'atrium-studio-pavilion',
    'commercial',
    'ongoing',
    'Location Placeholder',
    'A daylight-filled boutique office and gallery pavilion structured around a three-storey central atrium and timber louver screen.',
    'SAMPLE PROJECT — Conceived as a calm alternative to sealed glass towers, the Atrium Studio Pavilion brings diffused north light deep into studio workspaces.',
    array['Commercial Architecture', 'Facade Engineering', 'Workplace Planning'],
    array['Exposed Concrete Frame', 'Anodized Bronze Louvers', 'Acoustic Timber', 'Low-Iron Glazing'],
    'Sample',
    'Area Placeholder',
    62,
    true,
    true,
    true
  ),
  (
    'Limestone Terrace House',
    'limestone-terrace-house',
    'civil',
    'upcoming',
    'Location Placeholder',
    'A stepped hillside structure utilizing retaining stone terraces, long-span post-tensioned slabs, and exposed architectural masonry.',
    'SAMPLE PROJECT — Engineered for a sloped terrain, this concept minimizes cut-and-fill excavation by stepping structural bays along natural contours.',
    array['Structural Concept', 'Civil Engineering', 'Turnkey Cost & Execution Planning'],
    array['Split-Face Limestone', 'Board-Formed Concrete', 'Galvanized Steel', 'Terracotta Screening'],
    'Sample',
    'Area Placeholder',
    15,
    true,
    true,
    true
  ),
  (
    'Sandstone Veranda Bungalow',
    'sandstone-veranda-bungalow',
    'residential',
    'ongoing',
    'Location Placeholder',
    'A single-level family bungalow defined by wrap-around shaded verandas, clerestory ventilation, and warm sandstone plinths.',
    'SAMPLE PROJECT — Planned for effortless single-level accessibility, wide veranda corridors act as social thresholds between indoor rooms and mature trees.',
    array['Architectural Design', 'Interior Architecture', 'Site Supervision'],
    array['Dressed Sandstone', 'Lime Render', 'Clay Roof Tiles', 'Natural Timber'],
    'Sample',
    'Area Placeholder',
    45,
    true,
    true,
    false
  ),
  (
    'Monolith Gallery Showroom',
    'monolith-gallery-showroom',
    'commercial',
    'upcoming',
    'Location Placeholder',
    'A quiet architectural showroom featuring monolithic display plinths, vaulted plaster ceilings, and gallery-grade track illumination.',
    'SAMPLE PROJECT — Designed for tactile product curation, the showroom sequences visitors through compressed thresholds into high-volume exhibition bays.',
    array['Commercial Concept', 'Exhibition Interior Design', 'Lighting Strategy'],
    array['Microcement', 'Brushed Aluminium', 'Travertine Plinths', 'Matte Plaster'],
    'Sample',
    'Area Placeholder',
    10,
    true,
    true,
    false
  )
on conflict (slug) do nothing;
