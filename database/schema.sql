-- Research Workflow Management System
-- Run this file in Supabase SQL Editor.

create extension if not exists "uuid-ossp";

do $$ begin
  create type public.user_role as enum ('researcher', 'reviewer', 'admin');
exception
  when duplicate_object then null;
end $$;

do $$ begin
  create type public.submission_status as enum (
    'draft',
    'submitted',
    'in_review',
    'changes_requested',
    'approved',
    'rejected'
  );
exception
  when duplicate_object then null;
end $$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text unique not null,
  role public.user_role not null default 'researcher',
  created_at timestamptz not null default now()
);

create table if not exists public.submissions (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  study_code text not null,
  department text not null,
  principal_investigator text not null,
  summary text not null,
  risk_level text not null check (risk_level in ('low', 'medium', 'high')),
  status public.submission_status not null default 'draft',
  created_by uuid not null references public.profiles(id) on delete cascade,
  assigned_reviewer uuid references public.profiles(id),
  submitted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.approval_events (
  id uuid primary key default uuid_generate_v4(),
  submission_id uuid not null references public.submissions(id) on delete cascade,
  actor_id uuid not null references public.profiles(id) on delete cascade,
  action text not null check (action in ('created', 'submitted', 'assigned', 'review_started', 'changes_requested', 'approved', 'rejected', 'updated')),
  comments text,
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    new.email,
    'researcher'
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists touch_submissions_updated_at on public.submissions;

create trigger touch_submissions_updated_at
before update on public.submissions
for each row execute function public.touch_updated_at();

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid()
    and role = 'admin'
  );
$$;

create or replace function public.is_reviewer_or_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid()
    and role in ('reviewer', 'admin')
  );
$$;

create or replace view public.submission_report as
select
  status,
  count(*)::int as total
from public.submissions
group by status;

alter table public.profiles enable row level security;
alter table public.submissions enable row level security;
alter table public.approval_events enable row level security;

drop policy if exists "profiles_select_own_or_admin" on public.profiles;
create policy "profiles_select_own_or_admin"
on public.profiles
for select
to authenticated
using (id = auth.uid() or public.is_admin() or public.is_reviewer_or_admin());

drop policy if exists "profiles_update_own_name" on public.profiles;
create policy "profiles_update_own_name"
on public.profiles
for update
to authenticated
using (id = auth.uid())
with check (id = auth.uid());

drop policy if exists "profiles_admin_update" on public.profiles;
create policy "profiles_admin_update"
on public.profiles
for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "submissions_select" on public.submissions;
create policy "submissions_select"
on public.submissions
for select
to authenticated
using (
  created_by = auth.uid()
  or assigned_reviewer = auth.uid()
  or public.is_reviewer_or_admin()
);

drop policy if exists "submissions_insert_own" on public.submissions;
create policy "submissions_insert_own"
on public.submissions
for insert
to authenticated
with check (created_by = auth.uid());

drop policy if exists "submissions_update_owner_draft_changes" on public.submissions;
create policy "submissions_update_owner_draft_changes"
on public.submissions
for update
to authenticated
using (
  created_by = auth.uid()
  and status in ('draft', 'changes_requested')
)
with check (
  created_by = auth.uid()
);

drop policy if exists "submissions_update_reviewer_admin" on public.submissions;
create policy "submissions_update_reviewer_admin"
on public.submissions
for update
to authenticated
using (public.is_reviewer_or_admin())
with check (public.is_reviewer_or_admin());

drop policy if exists "approval_events_select_related" on public.approval_events;
create policy "approval_events_select_related"
on public.approval_events
for select
to authenticated
using (
  exists (
    select 1 from public.submissions s
    where s.id = approval_events.submission_id
    and (
      s.created_by = auth.uid()
      or s.assigned_reviewer = auth.uid()
      or public.is_reviewer_or_admin()
    )
  )
);

drop policy if exists "approval_events_insert_authenticated" on public.approval_events;
create policy "approval_events_insert_authenticated"
on public.approval_events
for insert
to authenticated
with check (actor_id = auth.uid());

grant usage on schema public to authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select, insert, update on public.submissions to authenticated;
grant select, insert on public.approval_events to authenticated;
grant select on public.submission_report to authenticated;
