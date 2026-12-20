import { randomUUID } from "node:crypto";
import postgres from "postgres";
import type {
  ChatMessage,
  CompanyVerificationStatus,
  FeedCategory,
  LogoVariant,
  PipelineStage,
  ProposalStatus,
} from "./joboka-types";

export interface JobokaProfileRow {
  user_id: string;
  career_id: string;
  email: string;
  full_name: string;
  headline: string;
  city: string;
  bio: string;
  account_type: string;
  availability_mode: string;
  experience_years: number;
  qualification: string;
  skills: string[];
  languages: string[];
  expected_salary: number | null;
  preferred_cities: string[];
  work_modes: string[];
  preferred_industries: string[];
  is_public: boolean;
  avatar_url: string;
  privacy_show_photo: boolean;
  privacy_show_salary: boolean;
  privacy_show_email: boolean;
  autopilot_enabled: boolean;
  autopilot_notifications: boolean;
  desired_role: string;
  company_characteristics: string[];
  career_goals: string;
  required_benefits: string[];
  min_acceptable_salary: number | null;
  excluded_employers: string[];
  notify_proposals: boolean;
  notify_messages: boolean;
  consent_marketing: boolean;
  account_status: "active" | "restricted" | "deactivated";
  profile_verification_status: "unverified" | "pending" | "verified" | "rejected";
  profile_verified_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface JobokaCareerEntryRow {
  id: string;
  user_id: string;
  category: string;
  title: string;
  organization: string;
  period: string;
  description: string;
  link: string;
  verification_status: string;
  verified_at: string | null;
  created_at: string;
}

export interface JobokaCompanyRow {
  id: string;
  owner_user_id: string;
  name: string;
  industry: string;
  location: string;
  verified: boolean;
  verification_status: CompanyVerificationStatus;
  verification_notes: string;
  registration_number: string;
  verification_doc_ref: string;
  logo: LogoVariant;
  about: string;
  culture: string;
  benefits: string[];
  authorized_recruiters: string[];
  size: string;
  website: string;
  is_founding_employer: boolean;
  account_status: "active" | "restricted";
  created_at: string;
}

export interface JobokaJobRow {
  id: string;
  company_id: string;
  owner_user_id: string;
  title: string;
  location: string;
  city: string;
  salary_min: number;
  salary_max: number;
  type: "Full-time" | "Part-time" | "Contract" | "Internship";
  work_mode: "On-site" | "Hybrid" | "Remote";
  industry: string;
  experience_min: number;
  experience_max: number;
  elite: boolean;
  description: string;
  responsibilities: string[];
  qualifications: string[];
  required_skills: string[];
  preferred_skills: string[];
  mandatory_qualification: string;
  benefits: string[];
  vacancies_count: number;
  closing_date: string | null;
  hiring_timeline: string;
  working_conditions: string;
  renewed_at: string | null;
  approval_status: "approved" | "pending" | "flagged" | "expired";
  is_active: boolean;
  created_at: string;
}

export interface JobokaProposalRow {
  id: string;
  job_id: string;
  company_id: string;
  candidate_user_id: string;
  employer_user_id: string;
  direction: "received" | "sent";
  role: string;
  salary: string;
  status: ProposalStatus;
  pipeline_stage: PipelineStage;
  employer_viewed_at: string | null;
  offer_details: string | null;
  invited_by_employer: boolean;
  message: string;
  availability: string;
  created_at: string;
  updated_at: string;
}

export interface JobokaConversationRow {
  id: string;
  company_id: string;
  candidate_user_id: string;
  employer_user_id: string;
  proposal_id: string | null;
  created_at: string;
}

export interface JobokaMessageRow {
  id: string;
  conversation_id: string;
  sender_user_id: string;
  sender_role: "me" | "them";
  text: string;
  interview: ChatMessage["interview"] | null;
  read: boolean;
  created_at: string;
}

export interface JobokaFeedPostRow {
  id: string;
  author_user_id: string;
  author_name: string;
  author_headline: string;
  author_career_id: string;
  category: FeedCategory;
  title: string;
  body: string;
  link: string;
  moderation_status: "approved" | "flagged" | "restricted";
  moderation_reason: string;
  added_to_career_id: boolean;
  created_at: string;
}

export interface JobokaFeedAppealRow {
  id: string;
  post_id: string;
  user_id: string;
  reason: string;
  status: "open" | "approved" | "rejected";
  admin_notes: string;
  created_at: string;
}

export interface JobokaEliteApplicationRow {
  id: string;
  user_id: string;
  leadership_summary: string;
  achievements_summary: string;
  executive_preferences: string;
  confidential_mode: boolean;
  eligibility_score: number;
  status: "pending" | "approved" | "rejected";
  reviewer_notes: string;
  created_at: string;
}

export interface JobokaFoundingApplicationRow {
  id: string;
  user_id: string;
  company_id: string;
  company_name: string;
  business_registration: string;
  contact_role: string;
  hiring_plan: string;
  feedback: string;
  status: "pending" | "approved" | "rejected";
  benefits_granted: string;
  reviewer_notes: string;
  created_at: string;
}

export interface JobokaFoundingConfigRow {
  id: string;
  is_open: boolean;
  max_slots: number;
  duration_months: number;
  benefits_summary: string;
  updated_at: string;
}

export interface JobokaPlanConfigRow {
  id: string;
  audience: "candidate" | "employer";
  name: string;
  price: number;
  features: string[];
  elite: boolean;
  active: boolean;
  sort_order: number;
  updated_at: string;
}

export interface JobokaNotificationRow {
  id: string;
  user_id: string;
  kind: string;
  title: string;
  body: string;
  link: string;
  read: boolean;
  created_at: string;
}

export interface JobokaAuditLogRow {
  id: string;
  admin_user_id: string;
  action: string;
  target_type: string;
  target_id: string;
  details: string;
  created_at: string;
}

let sqlInstance: postgres.Sql | null = null;
let schemaPromise: Promise<void> | null = null;
let schemaReady = false;

export function getDb(): postgres.Sql {
  if (sqlInstance) return sqlInstance;

  const rawUrl =
    process.env["DATABASE_URL"]?.trim() || process.env["LOVABLE_DB_MIGRATION_URL"]?.trim() || "";
  const url = rawUrl.replace(/^['"]|['"]$/g, "");

  if (!url) {
    throw new Error("DATABASE_URL is not configured in environment variables.");
  }

  const isLocal = url.includes("localhost") || url.includes("127.0.0.1");
  sqlInstance = postgres(url, {
    ssl: isLocal ? false : "require",
    max: 5,
    idle_timeout: 20,
    connect_timeout: 10,
    prepare: false,
    onnotice: () => {},
  });

  return sqlInstance;
}

export async function ensureJobokaSchema(): Promise<void> {
  if (schemaReady) return;
  if (schemaPromise) return schemaPromise;

  const sql = getDb();
  schemaPromise = (async () => {
    const check = await sql<{ ready: boolean }[]>`
      select (
        to_regclass('joboka.admin_audit_logs') is not null
        and col_length('joboka.profiles', 'profile_verification_status') is not null
      ) as ready
    `;
    if (check[0]?.ready) {
      schemaReady = true;
      return;
    }

    await sql.unsafe(`
      create schema if not exists joboka;

      create table if not exists joboka.profiles (
        user_id text primary key,
        career_id text not null unique,
        email text not null default '',
        full_name text not null default '',
        headline text not null default '',
        city text not null default '',
        bio text not null default '',
        account_type text not null default 'seeker'
          check (account_type in ('seeker', 'employer', 'both')),
        availability_mode text not null default 'open'
          check (availability_mode in ('active', 'open', 'private', 'not_interested')),
        experience_years integer not null default 0
          check (experience_years between 0 and 60),
        qualification text not null default '',
        skills text[] not null default '{}',
        languages text[] not null default '{}',
        expected_salary integer
          check (expected_salary is null or expected_salary between 0 and 100000000),
        preferred_cities text[] not null default '{}',
        work_modes text[] not null default '{}',
        preferred_industries text[] not null default '{}',
        is_public boolean not null default false,
        created_at timestamptz not null default now(),
        updated_at timestamptz not null default now()
      );

      alter table joboka.profiles
        add column if not exists avatar_url text not null default '',
        add column if not exists privacy_show_photo boolean not null default true,
        add column if not exists privacy_show_salary boolean not null default false,
        add column if not exists privacy_show_email boolean not null default false,
        add column if not exists autopilot_enabled boolean not null default false,
        add column if not exists autopilot_notifications boolean not null default true,
        add column if not exists desired_role text not null default '',
        add column if not exists company_characteristics text[] not null default '{}',
        add column if not exists career_goals text not null default '',
        add column if not exists required_benefits text[] not null default '{}',
        add column if not exists min_acceptable_salary integer,
        add column if not exists excluded_employers text[] not null default '{}',
        add column if not exists notify_proposals boolean not null default true,
        add column if not exists notify_messages boolean not null default true,
        add column if not exists consent_marketing boolean not null default false,
        add column if not exists account_status text not null default 'active',
        add column if not exists profile_verification_status text not null default 'unverified',
        add column if not exists profile_verified_at timestamptz;

      create table if not exists joboka.career_entries (
        id uuid primary key default gen_random_uuid(),
        user_id text not null references joboka.profiles(user_id) on delete cascade,
        category text not null check (
          category in (
            'education', 'experience', 'certification', 'achievement',
            'project', 'portfolio', 'recommendation', 'milestone'
          )
        ),
        title text not null,
        organization text not null default '',
        period text not null default '',
        description text not null default '',
        link text not null default '',
        verification_status text not null default 'self_declared'
          check (verification_status in ('self_declared', 'pending', 'verified', 'rejected')),
        verified_at timestamptz,
        created_at timestamptz not null default now()
      );

      create index if not exists joboka_career_entries_user_idx
        on joboka.career_entries (user_id, created_at desc);

      create table if not exists joboka.user_roles (
        user_id text not null,
        role text not null check (role in ('admin', 'moderator', 'user')),
        primary key (user_id, role)
      );

      create table if not exists joboka.fraud_reports (
        id uuid primary key default gen_random_uuid(),
        reporter_id text not null references joboka.profiles(user_id) on delete cascade,
        target_type text not null check (target_type in ('vacancy', 'company', 'user', 'message')),
        target_ref text not null,
        target_label text not null default '',
        reason text not null check (
          reason in (
            'agent', 'payment', 'fake_vacancy', 'impersonation',
            'misleading_salary', 'fake_company', 'data_misuse', 'other'
          )
        ),
        details text not null,
        status text not null default 'open'
          check (status in ('open', 'investigating', 'resolved', 'dismissed')),
        created_at timestamptz not null default now()
      );

      create table if not exists joboka.companies (
        id text primary key,
        owner_user_id text not null,
        name text not null,
        industry text not null,
        location text not null,
        verified boolean not null default false,
        logo text not null default 'sunrise'
          check (logo in ('sunrise', 'leaf', 'orb', 'violet', 'block')),
        about text not null default '',
        size text not null default '',
        website text not null default '',
        created_at timestamptz not null default now()
      );

      alter table joboka.companies
        add column if not exists verification_status text not null default 'unverified',
        add column if not exists verification_notes text not null default '',
        add column if not exists registration_number text not null default '',
        add column if not exists verification_doc_ref text not null default '',
        add column if not exists culture text not null default '',
        add column if not exists benefits text[] not null default '{}',
        add column if not exists authorized_recruiters text[] not null default '{}',
        add column if not exists is_founding_employer boolean not null default false,
        add column if not exists account_status text not null default 'active';

      create table if not exists joboka.jobs (
        id text primary key,
        company_id text not null references joboka.companies(id) on delete cascade,
        owner_user_id text not null,
        title text not null,
        location text not null,
        city text not null,
        salary_min integer not null,
        salary_max integer not null,
        type text not null check (type in ('Full-time', 'Part-time', 'Contract', 'Internship')),
        work_mode text not null check (work_mode in ('On-site', 'Hybrid', 'Remote')),
        industry text not null,
        experience_min integer not null default 0,
        experience_max integer not null default 5,
        elite boolean not null default false,
        description text not null default '',
        responsibilities text[] not null default '{}',
        qualifications text[] not null default '{}',
        required_skills text[] not null default '{}',
        preferred_skills text[] not null default '{}',
        mandatory_qualification text not null default '',
        benefits text[] not null default '{}',
        is_active boolean not null default true,
        created_at timestamptz not null default now()
      );

      alter table joboka.jobs
        add column if not exists vacancies_count integer not null default 1,
        add column if not exists closing_date timestamptz,
        add column if not exists hiring_timeline text not null default '2–4 weeks',
        add column if not exists working_conditions text not null default 'Standard full-time schedule',
        add column if not exists renewed_at timestamptz,
        add column if not exists approval_status text not null default 'approved';

      create index if not exists joboka_jobs_active_idx
        on joboka.jobs (is_active, created_at desc);

      create table if not exists joboka.saved_jobs (
        user_id text not null,
        job_id text not null references joboka.jobs(id) on delete cascade,
        created_at timestamptz not null default now(),
        primary key (user_id, job_id)
      );

      create table if not exists joboka.proposals (
        id uuid primary key default gen_random_uuid(),
        job_id text not null references joboka.jobs(id) on delete cascade,
        company_id text not null references joboka.companies(id) on delete cascade,
        candidate_user_id text not null,
        employer_user_id text not null,
        direction text not null check (direction in ('received', 'sent')),
        role text not null,
        salary text not null,
        status text not null default 'PENDING'
          check (status in ('PENDING', 'ACCEPTED', 'DECLINED', 'WITHDRAWN', 'EXPIRED')),
        message text not null,
        availability text not null default 'Immediately',
        created_at timestamptz not null default now(),
        updated_at timestamptz not null default now()
      );

      alter table joboka.proposals
        add column if not exists pipeline_stage text not null default 'submitted',
        add column if not exists employer_viewed_at timestamptz,
        add column if not exists offer_details text,
        add column if not exists invited_by_employer boolean not null default false;

      create index if not exists joboka_proposals_user_idx
        on joboka.proposals (candidate_user_id, employer_user_id, created_at desc);

      create table if not exists joboka.conversations (
        id uuid primary key default gen_random_uuid(),
        company_id text not null references joboka.companies(id) on delete cascade,
        candidate_user_id text not null,
        employer_user_id text not null,
        proposal_id uuid references joboka.proposals(id) on delete set null,
        created_at timestamptz not null default now()
      );

      create table if not exists joboka.messages (
        id uuid primary key default gen_random_uuid(),
        conversation_id uuid not null references joboka.conversations(id) on delete cascade,
        sender_user_id text not null,
        sender_role text not null check (sender_role in ('me', 'them')),
        text text not null,
        interview jsonb,
        read boolean not null default false,
        created_at timestamptz not null default now()
      );

      create table if not exists joboka.feed_posts (
        id uuid primary key default gen_random_uuid(),
        author_user_id text not null references joboka.profiles(user_id) on delete cascade,
        author_name text not null default '',
        author_headline text not null default '',
        author_career_id text not null default '',
        category text not null,
        title text not null,
        body text not null,
        link text not null default '',
        moderation_status text not null default 'approved'
          check (moderation_status in ('approved', 'flagged', 'restricted')),
        moderation_reason text not null default '',
        added_to_career_id boolean not null default false,
        created_at timestamptz not null default now()
      );

      create table if not exists joboka.feed_appeals (
        id uuid primary key default gen_random_uuid(),
        post_id uuid not null references joboka.feed_posts(id) on delete cascade,
        user_id text not null references joboka.profiles(user_id) on delete cascade,
        reason text not null,
        status text not null default 'open' check (status in ('open', 'approved', 'rejected')),
        admin_notes text not null default '',
        created_at timestamptz not null default now()
      );

      create table if not exists joboka.elite_applications (
        id uuid primary key default gen_random_uuid(),
        user_id text not null unique references joboka.profiles(user_id) on delete cascade,
        leadership_summary text not null,
        achievements_summary text not null,
        executive_preferences text not null default '',
        confidential_mode boolean not null default true,
        eligibility_score integer not null default 0,
        status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
        reviewer_notes text not null default '',
        created_at timestamptz not null default now()
      );

      create table if not exists joboka.founding_programme_config (
        id text primary key,
        is_open boolean not null default true,
        max_slots integer not null default 50,
        duration_months integer not null default 12,
        benefits_summary text not null default 'Zero-commission direct hiring, Founding Employer badge, priority verification review, and early recruitment analytics.',
        updated_at timestamptz not null default now()
      );

      insert into joboka.founding_programme_config (id)
      values ('default')
      on conflict (id) do nothing;

      create table if not exists joboka.founding_applications (
        id uuid primary key default gen_random_uuid(),
        user_id text not null references joboka.profiles(user_id) on delete cascade,
        company_id text not null default '',
        company_name text not null,
        business_registration text not null,
        contact_role text not null,
        hiring_plan text not null,
        feedback text not null default '',
        status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
        benefits_granted text not null default '',
        reviewer_notes text not null default '',
        created_at timestamptz not null default now()
      );

      create table if not exists joboka.subscription_plans (
        id text primary key,
        audience text not null check (audience in ('candidate', 'employer')),
        name text not null,
        price integer not null check (price >= 0),
        features text[] not null default '{}',
        elite boolean not null default false,
        active boolean not null default true,
        sort_order integer not null default 0,
        updated_at timestamptz not null default now()
      );

      insert into joboka.subscription_plans (id, audience, name, price, features, elite, active, sort_order)
      values
        ('basic', 'candidate', 'Basic', 0, array['Receive proposals from verified employers', 'Accept matches and chat', '5 proposals per month'], false, true, 1),
        ('plus', 'candidate', 'Plus', 199, array['Everything in Basic', '25 proposals per month', 'Advanced filters', 'Profile views'], false, true, 2),
        ('pro', 'candidate', 'Pro', 499, array['Everything in Plus', 'Unlimited proposals', 'Profile analytics', 'Career assistant'], false, true, 3),
        ('starter', 'employer', 'Starter', 999, array['2 active vacancies', '20 proposals per month', 'Talent discovery'], false, true, 4),
        ('growth', 'employer', 'Growth', 2499, array['10 active vacancies', '100 proposals per month', 'Hiring pipeline', '3 team members'], false, true, 5),
        ('corporate-elite', 'employer', 'Corporate Elite', 9999, array['Unlimited vacancies', 'Elite talent access', 'Confidential recruitment', 'Recruitment analytics', 'Unlimited team'], true, true, 6)
      on conflict (id) do nothing;

      create table if not exists joboka.user_notifications (
        id uuid primary key default gen_random_uuid(),
        user_id text not null references joboka.profiles(user_id) on delete cascade,
        kind text not null,
        title text not null,
        body text not null,
        link text not null default '',
        read boolean not null default false,
        created_at timestamptz not null default now()
      );

      create index if not exists joboka_notifications_user_idx
        on joboka.user_notifications (user_id, read, created_at desc);

      create table if not exists joboka.admin_audit_logs (
        id uuid primary key default gen_random_uuid(),
        admin_user_id text not null,
        action text not null,
        target_type text not null,
        target_id text not null,
        details text not null default '',
        created_at timestamptz not null default now()
      );
    `);

    schemaReady = true;
  })().catch((err) => {
    schemaPromise = null;
    throw err;
  });

  return schemaPromise;
}

export function generateCareerId(): string {
  return `JBK-${randomUUID().replace(/-/g, "").slice(0, 8).toUpperCase()}`;
}

const DEFAULT_ADMIN_EMAILS = new Set(["mhdrasalamminikkad@gmail.com"]);

export function isBootstrapAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  if (DEFAULT_ADMIN_EMAILS.has(normalized)) return true;
  const extra = (process.env["JOBOKA_ADMIN_EMAILS"] ?? "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  return extra.includes(normalized);
}
