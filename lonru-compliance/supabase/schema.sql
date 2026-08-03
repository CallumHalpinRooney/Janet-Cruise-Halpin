-- Lonrú Compliance — run once in the Supabase SQL editor.
-- Single-user tool: RLS allows any authenticated user, and only one account exists.

create extension if not exists "pgcrypto";

create table if not exists clients (
  id uuid primary key default gen_random_uuid(),
  business_name text not null,
  sector text,
  contact_name text,
  contact_email text,
  employee_count text,
  created_at timestamptz not null default now()
);

create table if not exists assessments (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references clients(id) on delete cascade,
  status text not null default 'Draft',
  answers jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

create table if not exists reports (
  id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null unique references assessments(id) on delete cascade,
  overall_score integer not null,
  category_scores jsonb not null default '[]'::jsonb,
  action_items jsonb not null default '[]'::jsonb,
  closing_note text,
  pdf_url text,
  generated_at timestamptz not null default now()
);

create index if not exists assessments_client_id_idx on assessments(client_id);

alter table clients enable row level security;
alter table assessments enable row level security;
alter table reports enable row level security;

do $$
declare t text;
begin
  foreach t in array array['clients', 'assessments', 'reports'] loop
    execute format(
      'drop policy if exists "authenticated full access" on %I', t
    );
    execute format(
      'create policy "authenticated full access" on %I for all to authenticated using (true) with check (true)', t
    );
  end loop;
end $$;
