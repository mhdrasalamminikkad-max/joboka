
create type public.app_role as enum ('admin', 'moderator', 'user');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "Users read own roles" on public.user_roles for select to authenticated using (user_id = (select auth.uid()));

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

-- Profiles / Career ID
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  career_id text not null unique,
  full_name text not null default '' check (char_length(full_name) <= 120),
  headline text not null default '' check (char_length(headline) <= 160),
  city text not null default '' check (char_length(city) <= 80),
  bio text not null default '' check (char_length(bio) <= 1500),
  account_type text not null default 'seeker' check (account_type in ('seeker','employer','both')),
  availability_mode text not null default 'open' check (availability_mode in ('active','open','private','not_interested')),
  experience_years integer not null default 0 check (experience_years between 0 and 60),
  qualification text not null default '' check (char_length(qualification) <= 80),
  skills text[] not null default '{}',
  languages text[] not null default '{}',
  expected_salary integer check (expected_salary is null or expected_salary between 0 and 100000000),
  preferred_cities text[] not null default '{}',
  work_modes text[] not null default '{}',
  preferred_industries text[] not null default '{}',
  is_public boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;
create policy "Owner or admin reads profile" on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));
create policy "Owner updates profile" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create or replace function public.guard_profile() returns trigger language plpgsql set search_path = public as $$
begin
  new.id := old.id;
  new.career_id := old.career_id;
  new.created_at := old.created_at;
  new.updated_at := now();
  return new;
end $$;
create trigger profiles_guard before update on public.profiles for each row execute function public.guard_profile();

create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
declare _type text := coalesce(new.raw_user_meta_data->>'account_type', 'seeker');
begin
  if _type not in ('seeker','employer','both') then _type := 'seeker'; end if;
  insert into public.profiles (id, career_id, full_name, account_type)
  values (
    new.id,
    'JBK-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8)),
    left(coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', ''), 120),
    _type
  )
  on conflict (id) do nothing;
  return new;
end $$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- Career entries
create table public.career_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  category text not null check (category in ('education','experience','certification','achievement','project','portfolio','recommendation','milestone')),
  title text not null check (char_length(title) between 1 and 160),
  organization text not null default '' check (char_length(organization) <= 160),
  period text not null default '' check (char_length(period) <= 60),
  description text not null default '' check (char_length(description) <= 1000),
  link text not null default '' check (char_length(link) <= 300),
  verification_status text not null default 'self_declared' check (verification_status in ('self_declared','pending','verified','rejected')),
  verified_at timestamptz,
  created_at timestamptz not null default now()
);
create index career_entries_user_idx on public.career_entries (user_id, created_at desc);
create index career_entries_status_idx on public.career_entries (verification_status);
grant select, insert, update, delete on public.career_entries to authenticated;
grant all on public.career_entries to service_role;
alter table public.career_entries enable row level security;
create policy "Owner or admin reads entries" on public.career_entries for select to authenticated
  using (user_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));
create policy "Owner adds entries" on public.career_entries for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "Owner or admin updates entries" on public.career_entries for update to authenticated
  using (user_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')))
  with check (user_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));
create policy "Owner deletes entries" on public.career_entries for delete to authenticated
  using (user_id = (select auth.uid()));

create or replace function public.guard_entry_verification() returns trigger language plpgsql security definer set search_path = public as $$
declare _admin boolean := auth.uid() is null or public.has_role(auth.uid(), 'admin');
begin
  if tg_op = 'INSERT' then
    if not _admin then new.verification_status := 'self_declared'; new.verified_at := null; end if;
    return new;
  end if;
  new.user_id := old.user_id;
  if _admin then
    if new.verification_status = 'verified' and old.verification_status <> 'verified' then new.verified_at := now(); end if;
    if new.verification_status <> 'verified' then new.verified_at := null; end if;
    return new;
  end if;
  -- owner: content edits reset verification; may only request or cancel a request
  if (new.title, new.organization, new.period, new.description, new.link, new.category)
     is distinct from (old.title, old.organization, old.period, old.description, old.link, old.category) then
    new.verification_status := 'self_declared';
  elsif new.verification_status is distinct from old.verification_status then
    if not ((old.verification_status in ('self_declared','rejected') and new.verification_status = 'pending')
         or (old.verification_status = 'pending' and new.verification_status = 'self_declared')) then
      raise exception 'Only an administrator can change verification status';
    end if;
  end if;
  if new.verification_status <> 'verified' then new.verified_at := null; else new.verified_at := old.verified_at; end if;
  return new;
end $$;
revoke execute on function public.guard_entry_verification() from public, anon, authenticated;
create trigger career_entries_guard before insert or update on public.career_entries for each row execute function public.guard_entry_verification();

-- Public Career ID lookup (safe fields only, only when sharing is on)
create or replace function public.get_public_career_profile(_career_id text)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'career_id', p.career_id, 'full_name', p.full_name, 'headline', p.headline, 'city', p.city, 'bio', p.bio,
    'skills', p.skills, 'languages', p.languages, 'experience_years', p.experience_years, 'qualification', p.qualification,
    'availability', case when p.availability_mode in ('active','open') then p.availability_mode end,
    'entries', coalesce((select jsonb_agg(jsonb_build_object(
        'id', e.id, 'category', e.category, 'title', e.title, 'organization', e.organization, 'period', e.period,
        'description', e.description, 'link', e.link, 'verified', e.verification_status = 'verified') order by e.created_at desc)
      from public.career_entries e where e.user_id = p.id), '[]'::jsonb))
  from public.profiles p where p.career_id = upper(_career_id) and p.is_public
$$;
revoke execute on function public.get_public_career_profile(text) from public;
grant execute on function public.get_public_career_profile(text) to anon, authenticated, service_role;

-- Founding Employer applications
create table public.founding_employer_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  company_name text not null check (char_length(company_name) between 2 and 160),
  industry text not null check (char_length(industry) between 2 and 80),
  company_size text not null default '' check (char_length(company_size) <= 40),
  city text not null check (char_length(city) between 2 and 80),
  website text not null default '' check (char_length(website) <= 200),
  registration_number text not null check (char_length(registration_number) between 3 and 60),
  contact_name text not null check (char_length(contact_name) between 2 and 120),
  contact_role text not null check (char_length(contact_role) between 2 and 120),
  contact_phone text not null default '' check (char_length(contact_phone) <= 20),
  hiring_needs text not null default '' check (char_length(hiring_needs) <= 1000),
  direct_hiring_declared boolean not null check (direct_hiring_declared),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  admin_note text not null default '' check (char_length(admin_note) <= 1000),
  created_at timestamptz not null default now()
);
create index founding_apps_user_idx on public.founding_employer_applications (user_id, created_at desc);
grant select, insert, update on public.founding_employer_applications to authenticated;
grant all on public.founding_employer_applications to service_role;
alter table public.founding_employer_applications enable row level security;
create policy "Applicant or admin reads application" on public.founding_employer_applications for select to authenticated
  using (user_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));
create policy "Applicant submits application" on public.founding_employer_applications for insert to authenticated
  with check (user_id = (select auth.uid()) and status = 'pending' and admin_note = '');
create policy "Admin reviews application" on public.founding_employer_applications for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));

-- Fraud reports
create table public.fraud_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  target_type text not null check (target_type in ('vacancy','company','user','message')),
  target_ref text not null check (char_length(target_ref) between 1 and 120),
  target_label text not null default '' check (char_length(target_label) <= 200),
  reason text not null check (reason in ('agent','payment','fake_vacancy','impersonation','misleading_salary','fake_company','data_misuse','other')),
  details text not null check (char_length(details) between 10 and 2000),
  status text not null default 'open' check (status in ('open','investigating','resolved','dismissed')),
  admin_note text not null default '' check (char_length(admin_note) <= 1000),
  created_at timestamptz not null default now()
);
create index fraud_reports_reporter_idx on public.fraud_reports (reporter_id, created_at desc);
grant select, insert, update on public.fraud_reports to authenticated;
grant all on public.fraud_reports to service_role;
alter table public.fraud_reports enable row level security;
create policy "Reporter or admin reads report" on public.fraud_reports for select to authenticated
  using (reporter_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));
create policy "Signed-in users file reports" on public.fraud_reports for insert to authenticated
  with check (reporter_id = (select auth.uid()) and status = 'open' and admin_note = '');
create policy "Admin reviews report" on public.fraud_reports for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));

-- Audit log
create table public.admin_audit_log (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid not null,
  action text not null,
  target_table text not null,
  target_id uuid not null,
  detail jsonb not null default '{}',
  created_at timestamptz not null default now()
);
create index admin_audit_log_created_idx on public.admin_audit_log (created_at desc);
grant select on public.admin_audit_log to authenticated;
grant all on public.admin_audit_log to service_role;
alter table public.admin_audit_log enable row level security;
create policy "Admins read audit log" on public.admin_audit_log for select to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));

create or replace function public.log_admin_decision() returns trigger language plpgsql security definer set search_path = public as $$
declare _old text := coalesce(to_jsonb(old)->>'status', to_jsonb(old)->>'verification_status');
        _new text := coalesce(to_jsonb(new)->>'status', to_jsonb(new)->>'verification_status');
begin
  if auth.uid() is not null and _old is distinct from _new and public.has_role(auth.uid(), 'admin') then
    insert into public.admin_audit_log (admin_id, action, target_table, target_id, detail)
    values (auth.uid(), 'status_change', tg_table_name, new.id, jsonb_build_object('from', _old, 'to', _new));
  end if;
  return new;
end $$;
revoke execute on function public.log_admin_decision() from public, anon, authenticated;
create trigger career_entries_audit after update on public.career_entries for each row execute function public.log_admin_decision();
create trigger founding_apps_audit after update on public.founding_employer_applications for each row execute function public.log_admin_decision();
create trigger fraud_reports_audit after update on public.fraud_reports for each row execute function public.log_admin_decision();
