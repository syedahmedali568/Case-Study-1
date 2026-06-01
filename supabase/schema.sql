-- EstateOps AI baseline Supabase schema.
-- Apply in a Supabase SQL editor or with psql/supabase db query before running the app.

create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.app_users (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  email text not null unique,
  password_hash text not null,
  name text not null,
  role text not null default 'leasing_agent'
    check (role in ('admin', 'ops_manager', 'property_manager', 'leasing_agent', 'viewer')),
  initials text,
  avatar_url text,
  is_active boolean not null default true,
  last_login_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.properties (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  type text,
  address text,
  city text,
  state text,
  zip_code text,
  owner_name text,
  manager_name text,
  total_floors integer,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.units (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  property_id uuid not null references public.properties(id) on delete cascade,
  unit_number text not null,
  floor integer,
  bedrooms integer,
  bathrooms numeric,
  square_feet integer,
  rent_amount numeric,
  status text not null default 'vacant',
  tenant_name text,
  lease_start_date date,
  lease_end_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (property_id, unit_number)
);

create table if not exists public.tenant_applications (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  applicant_name text not null,
  email text,
  phone text,
  property_id uuid references public.properties(id) on delete set null,
  unit_id uuid references public.units(id) on delete set null,
  monthly_income numeric,
  employment_status text,
  desired_move_in_date date,
  status text not null default 'submitted',
  ai_review_status text not null default 'not_reviewed',
  ai_score numeric,
  ai_summary text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  application_id uuid references public.tenant_applications(id) on delete set null,
  property_id uuid references public.properties(id) on delete set null,
  unit_id uuid references public.units(id) on delete set null,
  document_type text,
  file_name text not null,
  file_path text not null,
  file_url text,
  mime_type text,
  file_size bigint,
  upload_status text not null default 'uploaded',
  created_at timestamptz not null default now()
);

create table if not exists public.ai_extractions (
  id uuid primary key default gen_random_uuid(),
  org_id uuid references public.organizations(id) on delete cascade,
  document_id uuid references public.documents(id) on delete set null,
  extraction_type text not null,
  status text not null default 'completed',
  raw_text text,
  extracted_json jsonb,
  missing_fields jsonb,
  confidence_score numeric,
  ai_model text,
  error_message text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.maintenance_requests (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  property_id uuid references public.properties(id) on delete set null,
  unit_id uuid references public.units(id) on delete set null,
  title text not null,
  description text,
  category text,
  priority text not null default 'medium',
  status text not null default 'open',
  assigned_vendor text,
  estimated_cost numeric,
  actual_cost numeric,
  requested_by text,
  requested_date timestamptz not null default now(),
  completed_date timestamptz,
  ai_priority_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.compliance_tasks (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  property_id uuid references public.properties(id) on delete set null,
  title text not null,
  description text,
  compliance_type text,
  due_date date,
  status text not null default 'pending',
  risk_level text not null default 'medium',
  required_documents jsonb,
  completed_at timestamptz,
  assigned_to text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  property_id uuid references public.properties(id) on delete set null,
  unit_id uuid references public.units(id) on delete set null,
  lead_name text not null,
  email text,
  phone text,
  lead_type text,
  source text,
  budget numeric,
  desired_move_in_date date,
  status text not null default 'new',
  assigned_agent text,
  follow_up_date date,
  lead_score numeric,
  notes text,
  commission_amount numeric,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  report_type text not null,
  title text not null,
  period_start date,
  period_end date,
  property_id uuid references public.properties(id) on delete set null,
  summary text,
  metrics jsonb,
  ai_summary text,
  status text not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_app_users_org_id on public.app_users(org_id);
create index if not exists idx_properties_org_id on public.properties(org_id);
create index if not exists idx_units_org_id on public.units(org_id);
create index if not exists idx_units_property_id on public.units(property_id);
create index if not exists idx_tenant_applications_org_id on public.tenant_applications(org_id);
create index if not exists idx_documents_org_id on public.documents(org_id);
create index if not exists idx_ai_extractions_org_id on public.ai_extractions(org_id);
create index if not exists idx_ai_extractions_document_id on public.ai_extractions(document_id);
create index if not exists idx_maintenance_requests_org_id on public.maintenance_requests(org_id);
create index if not exists idx_compliance_tasks_org_id on public.compliance_tasks(org_id);
create index if not exists idx_leads_org_id on public.leads(org_id);
create index if not exists idx_reports_org_id on public.reports(org_id);

drop trigger if exists set_updated_at on public.organizations;
create trigger set_updated_at before update on public.organizations
for each row execute function public.set_updated_at();

drop trigger if exists set_updated_at on public.app_users;
create trigger set_updated_at before update on public.app_users
for each row execute function public.set_updated_at();

drop trigger if exists set_updated_at on public.properties;
create trigger set_updated_at before update on public.properties
for each row execute function public.set_updated_at();

drop trigger if exists set_updated_at on public.units;
create trigger set_updated_at before update on public.units
for each row execute function public.set_updated_at();

drop trigger if exists set_updated_at on public.tenant_applications;
create trigger set_updated_at before update on public.tenant_applications
for each row execute function public.set_updated_at();

drop trigger if exists set_updated_at on public.ai_extractions;
create trigger set_updated_at before update on public.ai_extractions
for each row execute function public.set_updated_at();

drop trigger if exists set_updated_at on public.maintenance_requests;
create trigger set_updated_at before update on public.maintenance_requests
for each row execute function public.set_updated_at();

drop trigger if exists set_updated_at on public.compliance_tasks;
create trigger set_updated_at before update on public.compliance_tasks
for each row execute function public.set_updated_at();

drop trigger if exists set_updated_at on public.leads;
create trigger set_updated_at before update on public.leads
for each row execute function public.set_updated_at();

drop trigger if exists set_updated_at on public.reports;
create trigger set_updated_at before update on public.reports
for each row execute function public.set_updated_at();

alter table public.organizations enable row level security;
alter table public.app_users enable row level security;
alter table public.properties enable row level security;
alter table public.units enable row level security;
alter table public.tenant_applications enable row level security;
alter table public.documents enable row level security;
alter table public.ai_extractions enable row level security;
alter table public.maintenance_requests enable row level security;
alter table public.compliance_tasks enable row level security;
alter table public.leads enable row level security;
alter table public.reports enable row level security;

-- The FastAPI backend uses the Supabase service role key and enforces org scoping
-- server-side. These grants keep browser anon/authenticated roles from reading
-- tables directly until a future Supabase Auth/RLS policy layer is added.
revoke all on all tables in schema public from anon, authenticated;
