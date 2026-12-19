import { randomUUID } from "node:crypto";
import { redirect } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type {
  JobokaCareerEntryRow,
  JobokaCompanyRow,
  JobokaConversationRow,
  JobokaJobRow,
  JobokaMessageRow,
  JobokaNotificationRow,
  JobokaProfileRow,
  JobokaProposalRow,
} from "./db.server";
import type {
  Company,
  Conversation,
  Job,
  NotificationDto,
  PipelineStage,
  Proposal,
} from "./joboka-types";

export interface PublicEntryDto {
  id: string;
  category: string;
  title: string;
  organization: string;
  period: string;
  description: string;
  link: string;
  verified: boolean;
}

export interface PublicProfileDto {
  career_id: string;
  full_name: string;
  headline: string;
  city: string;
  bio: string;
  skills: string[];
  languages: string[];
  experience_years: number;
  qualification: string;
  availability: string | null;
  avatar_url?: string;
  expected_salary?: number | null;
  email?: string;
  entries: PublicEntryDto[];
}

export interface MarketplaceSnapshot {
  companies: Company[];
  jobs: Job[];
}

export interface WorkspaceSnapshot {
  savedJobIds: string[];
  proposals: Proposal[];
  conversations: Conversation[];
  notifications: NotificationDto[];
}

interface CompanyStats {
  avgResponseHours: number | null;
  responseRate: number | null;
  activeVacanciesCount: number;
}

function isJobExpired(row: JobokaJobRow): boolean {
  if (!row.is_active || row.approval_status === "expired") return true;
  if (row.closing_date) {
    return new Date(row.closing_date).getTime() < Date.now();
  }
  const reference = row.renewed_at ?? row.created_at;
  const ageDays = (Date.now() - new Date(reference).getTime()) / 86_400_000;
  return ageDays > 60;
}

function mapCompany(row: JobokaCompanyRow, stats?: CompanyStats): Company {
  return {
    id: row.id,
    name: row.name,
    industry: row.industry,
    location: row.location,
    verified: row.verified || row.verification_status === "verified",
    verificationStatus: row.verification_status ?? (row.verified ? "verified" : "unverified"),
    isFoundingEmployer: Boolean(row.is_founding_employer),
    logo: row.logo,
    about: row.about,
    culture: row.culture ?? "",
    benefits: row.benefits ?? [],
    authorizedRecruiters: row.authorized_recruiters ?? [],
    size: row.size,
    website: row.website,
    avgResponseHours: stats?.avgResponseHours ?? null,
    responseRate: stats?.responseRate ?? null,
    activeVacanciesCount: stats?.activeVacanciesCount ?? 0,
  };
}

function mapJob(row: JobokaJobRow): Job {
  const createdMs = new Date(row.created_at).getTime();
  const days = Number.isFinite(createdMs)
    ? Math.max(0, Math.floor((Date.now() - createdMs) / 86_400_000))
    : 0;
  return {
    id: row.id,
    title: row.title,
    companyId: row.company_id,
    location: row.location,
    city: row.city,
    salaryMin: row.salary_min,
    salaryMax: row.salary_max,
    type: row.type,
    workMode: row.work_mode,
    industry: row.industry,
    experienceMin: row.experience_min,
    experienceMax: row.experience_max,
    postedDaysAgo: days,
    elite: row.elite,
    description: row.description,
    responsibilities: row.responsibilities ?? [],
    qualifications: row.qualifications ?? [],
    requiredSkills: row.required_skills ?? [],
    preferredSkills: row.preferred_skills ?? [],
    mandatoryQualification: row.mandatory_qualification,
    benefits: row.benefits ?? [],
    vacanciesCount: row.vacancies_count ?? 1,
    closingDate: row.closing_date ?? null,
    hiringTimeline: row.hiring_timeline ?? "2–4 weeks",
    workingConditions: row.working_conditions ?? "Standard full-time schedule",
    isExpired: isJobExpired(row),
  };
}

function formatRelativeWhen(value: Date | string): string {
  const date = value instanceof Date ? value : new Date(value);
  const diffMin = Math.max(0, Math.floor((Date.now() - date.getTime()) / 60_000));
  if (diffMin < 1) return "Just now";
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return date.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

function formatClock(value: Date | string): string {
  const date = value instanceof Date ? value : new Date(value);
  return date.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
}

async function computeCompanyStatsMap(
  sql: ReturnType<typeof import("./db.server").getDb>,
): Promise<Map<string, CompanyStats>> {
  const [jobCounts, proposalStats] = await Promise.all([
    sql<{ company_id: string; cnt: string }[]>`
      select company_id, count(*)::text as cnt
      from joboka.jobs
      where is_active = true
        and approval_status = 'approved'
        and (closing_date is null or closing_date >= now())
      group by company_id
    `,
    sql<{ company_id: string; total: string; responded: string; avg_hours: string | null }[]>`
      select
        company_id,
        count(*)::text as total,
        count(*) filter (where status <> 'PENDING')::text as responded,
        round(
          avg(extract(epoch from (updated_at - created_at)) / 3600)
          filter (where status <> 'PENDING')
        )::text as avg_hours
      from joboka.proposals
      where direction = 'sent'
      group by company_id
    `,
  ]);

  const map = new Map<string, CompanyStats>();
  for (const jc of jobCounts) {
    map.set(jc.company_id, {
      activeVacanciesCount: Number(jc.cnt) || 0,
      avgResponseHours: null,
      responseRate: null,
    });
  }
  for (const ps of proposalStats) {
    const total = Number(ps.total) || 0;
    const responded = Number(ps.responded) || 0;
    const existing = map.get(ps.company_id) ?? {
      activeVacanciesCount: 0,
      avgResponseHours: null,
      responseRate: null,
    };
    map.set(ps.company_id, {
      ...existing,
      responseRate: total > 0 ? Math.round((responded / total) * 100) : null,
      avgResponseHours: ps.avg_hours !== null ? Math.max(1, Number(ps.avg_hours)) : null,
    });
  }
  return map;
}

async function ensureProfileForClerkUser(
  userId: string,
  preferredAccountType?: "seeker" | "employer" | "both",
): Promise<{ profile: JobokaProfileRow; email: string; imageUrl: string; isAdmin: boolean }> {
  const { ensureJobokaSchema, generateCareerId, getDb, isBootstrapAdminEmail } =
    await import("./db.server");

  await ensureJobokaSchema();
  const sql = getDb();

  const [existingRows, roleRows] = await Promise.all([
    sql<JobokaProfileRow[]>`
      select * from joboka.profiles where user_id = ${userId} limit 1
    `,
    sql<{ role: string }[]>`
      select role from joboka.user_roles where user_id = ${userId} and role = 'admin' limit 1
    `,
  ]);

  let profile = existingRows[0];
  let clerkEmail = "";
  let clerkName = "";
  let imageUrl = "";
  let metadataAccountType: string | undefined;

  if (!profile) {
    try {
      const { clerkClient } = await import("@clerk/tanstack-react-start/server");
      const user = await clerkClient().users.getUser(userId);
      const primaryEmail =
        user.emailAddresses.find((e) => e.id === user.primaryEmailAddressId) ??
        user.emailAddresses[0];
      clerkEmail = primaryEmail?.emailAddress ?? "";
      clerkName =
        [user.firstName, user.lastName].filter(Boolean).join(" ").trim() || user.username || "";
      imageUrl = user.imageUrl ?? "";
      const metaRole = user.unsafeMetadata?.["account_type"];
      if (metaRole === "seeker" || metaRole === "employer" || metaRole === "both") {
        metadataAccountType = metaRole;
      }
    } catch {
      // Proceed cleanly even if Clerk user lookup is briefly unavailable
    }

    const accountType = preferredAccountType ?? metadataAccountType ?? "seeker";
    const careerId = generateCareerId();
    const inserted = await sql<JobokaProfileRow[]>`
      insert into joboka.profiles (
        user_id, career_id, email, full_name, account_type, avatar_url
      ) values (
        ${userId}, ${careerId}, ${clerkEmail}, ${clerkName.slice(0, 120)}, ${accountType}, ${imageUrl}
      )
      on conflict (user_id) do update set
        email = case
          when joboka.profiles.email = '' then excluded.email
          else joboka.profiles.email
        end,
        avatar_url = case
          when joboka.profiles.avatar_url = '' then excluded.avatar_url
          else joboka.profiles.avatar_url
        end
      returning *
    `;
    profile = inserted[0];
  } else {
    if (preferredAccountType && profile.account_type !== preferredAccountType) {
      const updated = await sql<JobokaProfileRow[]>`
        update joboka.profiles
        set account_type = ${preferredAccountType}, updated_at = now()
        where user_id = ${userId}
        returning *
      `;
      profile = updated[0] ?? profile;
    }
    if (!profile.email) {
      try {
        const { clerkClient } = await import("@clerk/tanstack-react-start/server");
        const user = await clerkClient().users.getUser(userId);
        const primaryEmail =
          user.emailAddresses.find((e) => e.id === user.primaryEmailAddressId) ??
          user.emailAddresses[0];
        clerkEmail = primaryEmail?.emailAddress ?? "";
        imageUrl = user.imageUrl ?? "";
        if (clerkEmail) {
          const updated = await sql<JobokaProfileRow[]>`
            update joboka.profiles
            set email = ${clerkEmail}, avatar_url = case when avatar_url = '' then ${imageUrl} else avatar_url end
            where user_id = ${userId}
            returning *
          `;
          profile = updated[0] ?? profile;
        }
      } catch {
        // Ignore Clerk lookup failure
      }
    }
  }

  if (!profile) {
    throw new Error("Could not initialize profile.");
  }

  const resolvedEmail = profile.email || clerkEmail;
  let isAdmin = roleRows.length > 0;
  if (!isAdmin && isBootstrapAdminEmail(resolvedEmail)) {
    await sql`
      insert into joboka.user_roles (user_id, role)
      values (${userId}, 'admin')
      on conflict do nothing
    `;
    isAdmin = true;
  }

  return {
    profile,
    email: resolvedEmail,
    imageUrl: profile.avatar_url || imageUrl,
    isAdmin,
  };
}

export const getClerkPublicConfigFn = createServerFn({ method: "GET" }).handler(async () => {
  const { resolveClerkProxyUrl, resolveClerkPublishableKey, resolveClerkSecretKey } =
    await import("./clerk-env.server");
  const proxyUrl = resolveClerkProxyUrl();
  return {
    publishableKey: resolveClerkPublishableKey(),
    clerkEnabled: Boolean(resolveClerkPublishableKey() && resolveClerkSecretKey()),
    ...(proxyUrl ? { proxyUrl } : {}),
  };
});

export const requireClerkAuthFn = createServerFn({ method: "GET" }).handler(async () => {
  const { auth } = await import("@clerk/tanstack-react-start/server");
  const { isAuthenticated, userId } = await auth();
  if (!isAuthenticated || !userId) {
    throw redirect({ to: "/login" });
  }
  return { userId };
});

export const getSessionDataFn = createServerFn({ method: "GET" }).handler(async () => {
  const [{ resolveClerkPublishableKey, resolveClerkSecretKey }, { auth, clerkClient }] =
    await Promise.all([import("./clerk-env.server"), import("@clerk/tanstack-react-start/server")]);
  if (!resolveClerkPublishableKey() || !resolveClerkSecretKey()) {
    return null;
  }
  let userId: string | null = null;
  try {
    const a = await auth();
    userId = a.isAuthenticated ? a.userId : null;
  } catch {
    return null;
  }
  if (!userId) {
    return null;
  }

  try {
    const { profile, email, imageUrl, isAdmin } = await ensureProfileForClerkUser(userId);
    return {
      userId,
      email,
      imageUrl,
      profile,
      isAdmin,
      dbConnected: true as const,
      dbErrorCode: null,
    };
  } catch (err) {
    console.error("[SESSION DATA DB ERROR]", err);
    const dbErrorCode =
      err && typeof err === "object" && "code" in err ? String(err.code) : "DB_ERROR";
    let email = "";
    let fullName = "Member";
    let imageUrl = "";
    try {
      const user = await clerkClient().users.getUser(userId);
      const primary =
        user.emailAddresses.find((e) => e.id === user.primaryEmailAddressId) ??
        user.emailAddresses[0];
      email = primary?.emailAddress ?? "";
      fullName =
        [user.firstName, user.lastName].filter(Boolean).join(" ").trim() ||
        user.username ||
        "Member";
      imageUrl = user.imageUrl ?? "";
    } catch {
      // Ignore Clerk lookup fallback error
    }
    const nowIso = new Date().toISOString();
    const fallbackProfile: JobokaProfileRow = {
      user_id: userId,
      career_id: "PENDING-DB",
      email,
      full_name: fullName,
      headline: "",
      city: "",
      bio: "",
      account_type: "seeker",
      availability_mode: "open",
      experience_years: 0,
      qualification: "",
      skills: [],
      languages: [],
      expected_salary: null,
      preferred_cities: [],
      work_modes: [],
      preferred_industries: [],
      is_public: false,
      avatar_url: imageUrl,
      privacy_show_photo: true,
      privacy_show_salary: false,
      privacy_show_email: false,
      autopilot_enabled: false,
      autopilot_notifications: true,
      desired_role: "",
      company_characteristics: [],
      career_goals: "",
      required_benefits: [],
      min_acceptable_salary: null,
      excluded_employers: [],
      notify_proposals: true,
      notify_messages: true,
      consent_marketing: false,
      account_status: "active",
      created_at: nowIso,
      updated_at: nowIso,
    };
    return {
      userId,
      email,
      imageUrl,
      profile: fallbackProfile,
      isAdmin: false,
      dbConnected: false as const,
      dbErrorCode,
    };
  }
});

export const syncPendingRoleFn = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      accountType: z.enum(["seeker", "employer", "both"]),
    }),
  )
  .handler(async ({ data }) => {
    const { auth } = await import("@clerk/tanstack-react-start/server");
    const { isAuthenticated, userId } = await auth();
    if (!isAuthenticated || !userId) {
      throw new Error("Unauthorized");
    }
    const { profile } = await ensureProfileForClerkUser(userId, data.accountType);
    return profile;
  });

export const getProfileBundleFn = createServerFn({ method: "GET" }).handler(async () => {
  const [{ auth }, { ensureJobokaSchema, getDb }] = await Promise.all([
    import("@clerk/tanstack-react-start/server"),
    import("./db.server"),
  ]);
  const [{ isAuthenticated, userId }] = await Promise.all([auth(), ensureJobokaSchema()]);
  if (!isAuthenticated || !userId) {
    throw redirect({ to: "/login" });
  }
  const sql = getDb();
  const [{ profile, email, imageUrl, isAdmin }, entries] = await Promise.all([
    ensureProfileForClerkUser(userId),
    sql<JobokaCareerEntryRow[]>`
      select * from joboka.career_entries
      where user_id = ${userId}
      order by created_at desc
    `,
  ]);
  return { profile, entries: [...entries], email, imageUrl, isAdmin };
});

const profileUpdateSchema = z.object({
  full_name: z.string().trim().min(2).max(120).optional(),
  headline: z.string().trim().max(160).optional(),
  city: z.string().trim().max(80).optional(),
  bio: z.string().trim().max(1500).optional(),
  qualification: z.string().trim().max(80).optional(),
  experience_years: z.number().int().min(0).max(60).optional(),
  skills: z.array(z.string().trim().max(60)).max(30).optional(),
  languages: z.array(z.string().trim().max(60)).max(30).optional(),
  expected_salary: z.number().int().min(0).max(100_000_000).nullable().optional(),
  preferred_cities: z.array(z.string().trim().max(60)).max(30).optional(),
  preferred_industries: z.array(z.string().trim().max(60)).max(30).optional(),
  work_modes: z
    .array(z.enum(["On-site", "Hybrid", "Remote"]))
    .max(3)
    .optional(),
  account_type: z.enum(["seeker", "employer", "both"]).optional(),
  availability_mode: z.enum(["active", "open", "private", "not_interested"]).optional(),
  is_public: z.boolean().optional(),
  avatar_url: z
    .string()
    .trim()
    .max(400)
    .refine((v) => !v || /^https:\/\/\S+\.\S+$/.test(v), "Photo URL must start with https://")
    .optional(),
  privacy_show_photo: z.boolean().optional(),
  privacy_show_salary: z.boolean().optional(),
  privacy_show_email: z.boolean().optional(),
  autopilot_enabled: z.boolean().optional(),
  autopilot_notifications: z.boolean().optional(),
  desired_role: z.string().trim().max(120).optional(),
  company_characteristics: z.array(z.string().trim().max(60)).max(20).optional(),
  career_goals: z.string().trim().max(600).optional(),
  required_benefits: z.array(z.string().trim().max(60)).max(20).optional(),
  min_acceptable_salary: z.number().int().min(0).max(100_000_000).nullable().optional(),
  excluded_employers: z.array(z.string().trim().max(120)).max(30).optional(),
  notify_proposals: z.boolean().optional(),
  notify_messages: z.boolean().optional(),
  consent_marketing: z.boolean().optional(),
});

export const updateProfileFn = createServerFn({ method: "POST" })
  .inputValidator(profileUpdateSchema)
  .handler(async ({ data }) => {
    const [{ auth }, { ensureJobokaSchema, getDb }, { enforceRateLimit }] = await Promise.all([
      import("@clerk/tanstack-react-start/server"),
      import("./db.server"),
      import("./rate-limit.server"),
    ]);
    const [{ isAuthenticated, userId }] = await Promise.all([auth(), ensureJobokaSchema()]);
    if (!isAuthenticated || !userId) {
      throw new Error("Unauthorized");
    }
    enforceRateLimit(userId, "update_profile", 30, 60_000);
    const sql = getDb();

    const runUpdate = () => sql<JobokaProfileRow[]>`
      update joboka.profiles
      set
        full_name = case when ${data.full_name !== undefined} then ${data.full_name ?? ""} else full_name end,
        headline = case when ${data.headline !== undefined} then ${data.headline ?? ""} else headline end,
        city = case when ${data.city !== undefined} then ${data.city ?? ""} else city end,
        bio = case when ${data.bio !== undefined} then ${data.bio ?? ""} else bio end,
        qualification = case when ${data.qualification !== undefined} then ${data.qualification ?? ""} else qualification end,
        experience_years = case when ${data.experience_years !== undefined} then ${data.experience_years ?? 0} else experience_years end,
        skills = case when ${data.skills !== undefined} then ${data.skills ?? []} else skills end,
        languages = case when ${data.languages !== undefined} then ${data.languages ?? []} else languages end,
        expected_salary = case when ${data.expected_salary !== undefined} then ${data.expected_salary ?? null} else expected_salary end,
        preferred_cities = case when ${data.preferred_cities !== undefined} then ${data.preferred_cities ?? []} else preferred_cities end,
        preferred_industries = case when ${data.preferred_industries !== undefined} then ${data.preferred_industries ?? []} else preferred_industries end,
        work_modes = case when ${data.work_modes !== undefined} then ${data.work_modes ?? []} else work_modes end,
        account_type = case when ${data.account_type !== undefined} then ${data.account_type ?? "seeker"} else account_type end,
        availability_mode = case when ${data.availability_mode !== undefined} then ${data.availability_mode ?? "open"} else availability_mode end,
        is_public = case when ${data.is_public !== undefined} then ${data.is_public ?? false} else is_public end,
        avatar_url = case when ${data.avatar_url !== undefined} then ${data.avatar_url ?? ""} else avatar_url end,
        privacy_show_photo = case when ${data.privacy_show_photo !== undefined} then ${data.privacy_show_photo ?? true} else privacy_show_photo end,
        privacy_show_salary = case when ${data.privacy_show_salary !== undefined} then ${data.privacy_show_salary ?? false} else privacy_show_salary end,
        privacy_show_email = case when ${data.privacy_show_email !== undefined} then ${data.privacy_show_email ?? false} else privacy_show_email end,
        autopilot_enabled = case when ${data.autopilot_enabled !== undefined} then ${data.autopilot_enabled ?? false} else autopilot_enabled end,
        autopilot_notifications = case when ${data.autopilot_notifications !== undefined} then ${data.autopilot_notifications ?? true} else autopilot_notifications end,
        desired_role = case when ${data.desired_role !== undefined} then ${data.desired_role ?? ""} else desired_role end,
        company_characteristics = case when ${data.company_characteristics !== undefined} then ${data.company_characteristics ?? []} else company_characteristics end,
        career_goals = case when ${data.career_goals !== undefined} then ${data.career_goals ?? ""} else career_goals end,
        required_benefits = case when ${data.required_benefits !== undefined} then ${data.required_benefits ?? []} else required_benefits end,
        min_acceptable_salary = case when ${data.min_acceptable_salary !== undefined} then ${data.min_acceptable_salary ?? null} else min_acceptable_salary end,
        excluded_employers = case when ${data.excluded_employers !== undefined} then ${data.excluded_employers ?? []} else excluded_employers end,
        notify_proposals = case when ${data.notify_proposals !== undefined} then ${data.notify_proposals ?? true} else notify_proposals end,
        notify_messages = case when ${data.notify_messages !== undefined} then ${data.notify_messages ?? true} else notify_messages end,
        consent_marketing = case when ${data.consent_marketing !== undefined} then ${data.consent_marketing ?? false} else consent_marketing end,
        updated_at = now()
      where user_id = ${userId}
      returning *
    `;

    let rows = await runUpdate();
    if (rows.length === 0) {
      await ensureProfileForClerkUser(userId);
      rows = await runUpdate();
    }

    return rows[0];
  });

const addEntrySchema = z.object({
  category: z.enum([
    "education",
    "experience",
    "certification",
    "achievement",
    "project",
    "portfolio",
    "recommendation",
    "milestone",
  ]),
  title: z.string().trim().min(1).max(160),
  organization: z.string().trim().max(160),
  period: z.string().trim().max(60),
  description: z.string().trim().max(1000),
  link: z
    .string()
    .trim()
    .max(300)
    .refine((v) => !v || /^https:\/\/\S+\.\S+$/.test(v), "Links must start with https://"),
});

export const addCareerEntryFn = createServerFn({ method: "POST" })
  .inputValidator(addEntrySchema)
  .handler(async ({ data }) => {
    const [{ auth }, { ensureJobokaSchema, getDb }, { enforceRateLimit }] = await Promise.all([
      import("@clerk/tanstack-react-start/server"),
      import("./db.server"),
      import("./rate-limit.server"),
    ]);
    const [{ isAuthenticated, userId }] = await Promise.all([auth(), ensureJobokaSchema()]);
    if (!isAuthenticated || !userId) {
      throw new Error("Unauthorized");
    }
    enforceRateLimit(userId, "add_entry", 20, 60_000);
    const sql = getDb();

    const insertEntry = () => sql<JobokaCareerEntryRow[]>`
      insert into joboka.career_entries (
        user_id, category, title, organization, period, description, link
      ) values (
        ${userId}, ${data.category}, ${data.title}, ${data.organization},
        ${data.period}, ${data.description}, ${data.link}
      )
      returning *
    `;

    try {
      const rows = await insertEntry();
      return rows[0];
    } catch (err) {
      if (err && typeof err === "object" && "code" in err && err.code === "23503") {
        await ensureProfileForClerkUser(userId);
        const rows = await insertEntry();
        return rows[0];
      }
      throw err;
    }
  });

export const mutateCareerEntryFn = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      id: z.string().uuid(),
      op: z.enum(["delete", "request", "cancel"]),
    }),
  )
  .handler(async ({ data }) => {
    const [{ auth }, { ensureJobokaSchema, getDb }] = await Promise.all([
      import("@clerk/tanstack-react-start/server"),
      import("./db.server"),
    ]);
    const [{ isAuthenticated, userId }] = await Promise.all([auth(), ensureJobokaSchema()]);
    if (!isAuthenticated || !userId) {
      throw new Error("Unauthorized");
    }
    const sql = getDb();

    if (data.op === "delete") {
      await sql`
        delete from joboka.career_entries
        where id = ${data.id} and user_id = ${userId}
      `;
      return { ok: true };
    }

    const nextStatus = data.op === "request" ? "pending" : "self_declared";
    await sql`
      update joboka.career_entries
      set verification_status = ${nextStatus}
      where id = ${data.id} and user_id = ${userId}
    `;
    return { ok: true };
  });

export const exportMyDataFn = createServerFn({ method: "GET" }).handler(async () => {
  const [{ auth }, { ensureJobokaSchema, getDb }] = await Promise.all([
    import("@clerk/tanstack-react-start/server"),
    import("./db.server"),
  ]);
  const { isAuthenticated, userId } = await auth();
  if (!isAuthenticated || !userId) {
    throw new Error("Unauthorized");
  }
  await ensureJobokaSchema();
  const sql = getDb();

  const [profiles, entries, saved, proposals, feedPosts] = await Promise.all([
    sql<JobokaProfileRow[]>`select * from joboka.profiles where user_id = ${userId}`,
    sql<JobokaCareerEntryRow[]>`select * from joboka.career_entries where user_id = ${userId}`,
    sql<{ job_id: string; created_at: string }[]>`
      select job_id, created_at from joboka.saved_jobs where user_id = ${userId}
    `,
    sql<JobokaProposalRow[]>`
      select * from joboka.proposals
      where candidate_user_id = ${userId} or employer_user_id = ${userId}
    `,
    sql`select * from joboka.feed_posts where author_user_id = ${userId}`,
  ]);

  return {
    exportedAt: new Date().toISOString(),
    profile: profiles[0] ?? null,
    careerEntries: entries,
    savedJobs: saved,
    proposals,
    feedPosts,
  };
});

export const deleteMyAccountFn = createServerFn({ method: "POST" })
  .inputValidator(z.object({ confirmText: z.literal("DELETE") }))
  .handler(async () => {
    const [{ auth }, { ensureJobokaSchema, getDb }] = await Promise.all([
      import("@clerk/tanstack-react-start/server"),
      import("./db.server"),
    ]);
    const { isAuthenticated, userId } = await auth();
    if (!isAuthenticated || !userId) {
      throw new Error("Unauthorized");
    }
    await ensureJobokaSchema();
    const sql = getDb();

    await sql`delete from joboka.saved_jobs where user_id = ${userId}`;
    await sql`delete from joboka.profiles where user_id = ${userId}`;
    return { deleted: true };
  });

export const listMarketplaceFn = createServerFn({ method: "GET" }).handler(
  async (): Promise<MarketplaceSnapshot> => {
    const { ensureJobokaSchema, getDb } = await import("./db.server");
    await ensureJobokaSchema();
    const sql = getDb();
    const [companyRows, jobRows, statsMap] = await Promise.all([
      sql<JobokaCompanyRow[]>`
        select * from joboka.companies
        where account_status = 'active'
        order by created_at desc
      `,
      sql<JobokaJobRow[]>`
        select j.*
        from joboka.jobs j
        join joboka.companies c on c.id = j.company_id
        where j.is_active = true
          and j.approval_status = 'approved'
          and c.account_status = 'active'
        order by j.created_at desc
      `,
      computeCompanyStatsMap(sql),
    ]);

    return {
      companies: companyRows.map((c) => mapCompany(c, statsMap.get(c.id))),
      jobs: jobRows.map(mapJob).filter((j) => !j.isExpired),
    };
  },
);

export const getJobDetailFn = createServerFn({ method: "GET" })
  .inputValidator(z.object({ jobId: z.string().trim().min(1).max(120) }))
  .handler(async ({ data }): Promise<{ job: Job; company: Company } | null> => {
    const { ensureJobokaSchema, getDb } = await import("./db.server");
    await ensureJobokaSchema();
    const sql = getDb();
    const jobRows = await sql<JobokaJobRow[]>`
      select * from joboka.jobs where id = ${data.jobId} limit 1
    `;
    const jobRow = jobRows[0];
    if (!jobRow) return null;
    const [companyRows, statsMap] = await Promise.all([
      sql<JobokaCompanyRow[]>`
        select * from joboka.companies where id = ${jobRow.company_id} limit 1
      `,
      computeCompanyStatsMap(sql),
    ]);
    const companyRow = companyRows[0];
    if (!companyRow) return null;
    return {
      job: mapJob(jobRow),
      company: mapCompany(companyRow, statsMap.get(companyRow.id)),
    };
  });

export const getCompanyDetailFn = createServerFn({ method: "GET" })
  .inputValidator(z.object({ companyId: z.string().trim().min(1).max(120) }))
  .handler(async ({ data }): Promise<{ company: Company; jobs: Job[] } | null> => {
    const { ensureJobokaSchema, getDb } = await import("./db.server");
    await ensureJobokaSchema();
    const sql = getDb();
    const [companyRows, statsMap] = await Promise.all([
      sql<JobokaCompanyRow[]>`
        select * from joboka.companies where id = ${data.companyId} limit 1
      `,
      computeCompanyStatsMap(sql),
    ]);
    const companyRow = companyRows[0];
    if (!companyRow) return null;
    const jobRows = await sql<JobokaJobRow[]>`
      select * from joboka.jobs
      where company_id = ${companyRow.id} and is_active = true
      order by created_at desc
    `;
    return {
      company: mapCompany(companyRow, statsMap.get(companyRow.id)),
      jobs: jobRows.map(mapJob),
    };
  });

const createJobSchema = z.object({
  companyName: z.string().trim().min(2).max(160),
  companyIndustry: z.string().trim().min(2).max(80),
  companyLocation: z.string().trim().min(2).max(120),
  companyAbout: z.string().trim().max(1000),
  companyCulture: z.string().trim().max(800).optional(),
  companySize: z.string().trim().max(60),
  companyWebsite: z.string().trim().max(200),
  registrationNumber: z.string().trim().max(120).optional(),
  authorizedRecruiters: z.array(z.string().trim().max(120)).max(10).optional(),
  title: z.string().trim().min(2).max(160),
  city: z.string().trim().min(2).max(80),
  salaryMin: z.number().int().min(1000).max(10_000_000),
  salaryMax: z.number().int().min(1000).max(10_000_000),
  type: z.enum(["Full-time", "Part-time", "Contract", "Internship"]),
  workMode: z.enum(["On-site", "Hybrid", "Remote"]),
  experienceMin: z.number().int().min(0).max(40),
  experienceMax: z.number().int().min(0).max(50),
  description: z.string().trim().min(10).max(2000),
  mandatoryQualification: z.string().trim().max(80),
  requiredSkills: z.array(z.string().trim().max(60)).max(20),
  benefits: z.array(z.string().trim().max(80)).max(20).optional(),
  vacanciesCount: z.number().int().min(1).max(500).optional(),
  closingDate: z.string().trim().max(40).optional(),
  hiringTimeline: z.string().trim().max(80).optional(),
  workingConditions: z.string().trim().max(240).optional(),
  elite: z.boolean().optional(),
  directEmployerConfirmed: z.boolean().optional(),
});

export const createEmployerJobFn = createServerFn({ method: "POST" })
  .inputValidator(createJobSchema)
  .handler(async ({ data }) => {
    const [{ auth }, { ensureJobokaSchema, getDb }, { enforceRateLimit }] = await Promise.all([
      import("@clerk/tanstack-react-start/server"),
      import("./db.server"),
      import("./rate-limit.server"),
    ]);
    const [{ isAuthenticated, userId }] = await Promise.all([auth(), ensureJobokaSchema()]);
    if (!isAuthenticated || !userId) {
      throw new Error("Sign in required to publish a vacancy.");
    }
    enforceRateLimit(userId, "create_job", 10, 60_000);
    const sql = getDb();

    const [profileRows, existingCompany] = await Promise.all([
      sql<{ account_type: string }[]>`
        select account_type from joboka.profiles where user_id = ${userId} limit 1
      `,
      sql<JobokaCompanyRow[]>`
        select * from joboka.companies
        where owner_user_id = ${userId} and lower(name) = ${data.companyName.toLowerCase()}
        limit 1
      `,
    ]);
    if (profileRows[0]?.account_type === "seeker") {
      throw new Error(
        "Job Seeker accounts cannot publish vacancies. Switch your account role to Employer or Both in Profile.",
      );
    }
    if (profileRows.length === 0) {
      const { profile } = await ensureProfileForClerkUser(userId);
      if (profile.account_type === "seeker") {
        throw new Error(
          "Job Seeker accounts cannot publish vacancies. Switch your account role to Employer or Both in Profile.",
        );
      }
    }

    const slugBase = data.companyName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 32);

    let companyId = existingCompany[0]?.id;
    if (!companyId) {
      companyId = `${slugBase || "company"}-${randomUUID().slice(0, 6)}`;
      await sql`
        insert into joboka.companies (
          id, owner_user_id, name, industry, location, verified, verification_status,
          registration_number, logo, about, culture, benefits, authorized_recruiters,
          size, website
        ) values (
          ${companyId}, ${userId}, ${data.companyName}, ${data.companyIndustry},
          ${data.companyLocation}, ${false}, ${data.registrationNumber ? "pending" : "unverified"},
          ${data.registrationNumber ?? ""}, ${"sunrise"}, ${data.companyAbout},
          ${data.companyCulture ?? ""}, ${data.benefits ?? []}, ${data.authorizedRecruiters ?? []},
          ${data.companySize}, ${data.companyWebsite}
        )
      `;
    } else if (existingCompany[0]?.account_status === "restricted") {
      throw new Error("Your company account is currently restricted pending review.");
    }

    const jobSlug = data.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 36);
    const jobId = `${jobSlug || "job"}-${randomUUID().slice(0, 6)}`;
    const minSal = Math.min(data.salaryMin, data.salaryMax);
    const maxSal = Math.max(data.salaryMin, data.salaryMax);
    const minExp = Math.min(data.experienceMin, data.experienceMax);
    const maxExp = Math.max(data.experienceMin, data.experienceMax);
    const closingIso =
      data.closingDate && !Number.isNaN(Date.parse(data.closingDate))
        ? new Date(data.closingDate).toISOString()
        : null;

    await sql`
      insert into joboka.jobs (
        id, company_id, owner_user_id, title, location, city,
        salary_min, salary_max, type, work_mode, industry,
        experience_min, experience_max, elite, description,
        required_skills, mandatory_qualification, benefits,
        vacancies_count, closing_date, hiring_timeline, working_conditions,
        is_active, approval_status
      ) values (
        ${jobId}, ${companyId}, ${userId}, ${data.title},
        ${`${data.city}, Kerala`}, ${data.city},
        ${minSal}, ${maxSal}, ${data.type}, ${data.workMode}, ${data.companyIndustry},
        ${minExp}, ${maxExp}, ${Boolean(data.elite)}, ${data.description},
        ${data.requiredSkills}, ${data.mandatoryQualification}, ${data.benefits ?? []},
        ${data.vacanciesCount ?? 1}, ${closingIso}, ${data.hiringTimeline ?? "2–4 weeks"},
        ${data.workingConditions ?? "Standard full-time schedule"},
        ${true}, ${"approved"}
      )
    `;

    return { jobId, companyId };
  });

export const getWorkspaceStateFn = createServerFn({ method: "GET" }).handler(
  async (): Promise<WorkspaceSnapshot> => {
    const [
      { resolveClerkPublishableKey, resolveClerkSecretKey },
      { auth },
      { ensureJobokaSchema, getDb },
    ] = await Promise.all([
      import("./clerk-env.server"),
      import("@clerk/tanstack-react-start/server"),
      import("./db.server"),
    ]);
    if (!resolveClerkPublishableKey() || !resolveClerkSecretKey()) {
      return { savedJobIds: [], proposals: [], conversations: [], notifications: [] };
    }
    let userId: string | null = null;
    try {
      const a = await auth();
      userId = a.isAuthenticated ? a.userId : null;
    } catch {
      userId = null;
    }
    if (!userId) {
      return { savedJobIds: [], proposals: [], conversations: [], notifications: [] };
    }
    await ensureJobokaSchema();
    const sql = getDb();

    const [savedRows, proposalRows, convRows, notificationRows] = await Promise.all([
      sql<{ job_id: string }[]>`
        select job_id from joboka.saved_jobs where user_id = ${userId}
      `,
      sql<(JobokaProposalRow & { candidate_name?: string; candidate_career_id?: string })[]>`
        select p.*, pr.full_name as candidate_name, pr.career_id as candidate_career_id
        from joboka.proposals p
        left join joboka.profiles pr on pr.user_id = p.candidate_user_id
        where p.candidate_user_id = ${userId} or p.employer_user_id = ${userId}
        order by p.created_at desc
      `,
      sql<JobokaConversationRow[]>`
        select * from joboka.conversations
        where candidate_user_id = ${userId} or employer_user_id = ${userId}
        order by created_at desc
      `,
      sql<JobokaNotificationRow[]>`
        select * from joboka.user_notifications
        where user_id = ${userId}
        order by created_at desc
        limit 25
      `,
    ]);

    const convIds = convRows.map((c) => c.id);
    const messageRows =
      convIds.length > 0
        ? await sql<JobokaMessageRow[]>`
            select * from joboka.messages
            where conversation_id = any(${convIds}::uuid[])
            order by created_at asc
          `
        : [];

    const msgByConv = new Map<string, JobokaMessageRow[]>();
    for (const m of messageRows) {
      const list = msgByConv.get(m.conversation_id) ?? [];
      list.push(m);
      msgByConv.set(m.conversation_id, list);
    }

    return {
      savedJobIds: savedRows.map((r) => r.job_id),
      proposals: proposalRows.map((p) => {
        const direction =
          p.candidate_user_id === userId && !p.invited_by_employer
            ? "sent"
            : p.candidate_user_id === userId && p.invited_by_employer
              ? "received"
              : "received";
        return {
          id: p.id,
          jobId: p.job_id,
          companyId: p.company_id,
          direction,
          role: p.role,
          salary: p.salary,
          status: p.status,
          pipelineStage: (p.pipeline_stage as PipelineStage) ?? "submitted",
          offerDetails: p.offer_details ?? null,
          employerViewedAt: p.employer_viewed_at ?? null,
          when: formatRelativeWhen(p.created_at),
          message: p.message,
          ...(p.candidate_name ? { candidateName: p.candidate_name } : {}),
          ...(p.candidate_career_id ? { candidateCareerId: p.candidate_career_id } : {}),
        };
      }),
      conversations: convRows.map((c) => ({
        id: c.id,
        companyId: c.company_id,
        messages: (msgByConv.get(c.id) ?? []).map((m) => ({
          id: m.id,
          from: m.sender_user_id === userId ? "me" : "them",
          text: m.text,
          time: formatClock(m.created_at),
          read: m.read,
          ...(m.interview ? { interview: m.interview } : {}),
        })),
      })),
      notifications: notificationRows.map((n) => ({
        id: n.id,
        kind: n.kind,
        title: n.title,
        body: n.body,
        link: n.link,
        read: n.read,
        createdAt: formatRelativeWhen(n.created_at),
      })),
    };
  },
);

export const markNotificationsReadFn = createServerFn({ method: "POST" }).handler(async () => {
  const [{ auth }, { ensureJobokaSchema, getDb }] = await Promise.all([
    import("@clerk/tanstack-react-start/server"),
    import("./db.server"),
  ]);
  const { isAuthenticated, userId } = await auth();
  if (!isAuthenticated || !userId) throw new Error("Unauthorized");
  await ensureJobokaSchema();
  const sql = getDb();
  await sql`update joboka.user_notifications set read = true where user_id = ${userId}`;
  return { ok: true };
});

export const toggleSavedJobFn = createServerFn({ method: "POST" })
  .inputValidator(z.object({ jobId: z.string().trim().min(1).max(120) }))
  .handler(async ({ data }) => {
    const [{ auth }, { ensureJobokaSchema, getDb }] = await Promise.all([
      import("@clerk/tanstack-react-start/server"),
      import("./db.server"),
    ]);
    const [{ isAuthenticated, userId }] = await Promise.all([auth(), ensureJobokaSchema()]);
    if (!isAuthenticated || !userId) {
      throw new Error("Sign in to save jobs.");
    }
    const sql = getDb();

    const rows = await sql<{ saved: boolean }[]>`
      with deleted as (
        delete from joboka.saved_jobs
        where user_id = ${userId} and job_id = ${data.jobId}
        returning job_id
      ),
      inserted as (
        insert into joboka.saved_jobs (user_id, job_id)
        select ${userId}, ${data.jobId}
        where not exists (select 1 from deleted)
        on conflict do nothing
        returning job_id
      )
      select exists(select 1 from inserted) as saved
    `;
    return { saved: Boolean(rows[0]?.saved) };
  });

export const sendProposalFn = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      jobId: z.string().trim().min(1).max(120),
      companyId: z.string().trim().min(1).max(120),
      role: z.string().trim().min(1).max(160),
      salary: z.string().trim().min(1).max(120),
      message: z.string().trim().min(20).max(1000),
      availability: z.string().trim().max(60),
    }),
  )
  .handler(async ({ data }) => {
    const [{ auth }, { ensureJobokaSchema, getDb }, { enforceRateLimit }] = await Promise.all([
      import("@clerk/tanstack-react-start/server"),
      import("./db.server"),
      import("./rate-limit.server"),
    ]);
    const [{ isAuthenticated, userId }] = await Promise.all([auth(), ensureJobokaSchema()]);
    if (!isAuthenticated || !userId) {
      return { ok: false as const, reason: "Please sign in to send a proposal." };
    }
    enforceRateLimit(userId, "send_proposal", 15, 60_000);
    const sql = getDb();

    const [profileRows, existing, companyRows] = await Promise.all([
      sql<{ account_type: string }[]>`
        select account_type from joboka.profiles where user_id = ${userId} limit 1
      `,
      sql<{ id: string }[]>`
        select id from joboka.proposals
        where candidate_user_id = ${userId}
          and job_id = ${data.jobId}
          and direction = 'sent'
          and status = 'PENDING'
        limit 1
      `,
      sql<{ owner_user_id: string }[]>`
        select owner_user_id from joboka.companies where id = ${data.companyId} limit 1
      `,
    ]);

    if (profileRows[0]?.account_type === "employer") {
      return {
        ok: false as const,
        reason:
          "Employer accounts cannot apply to jobs as candidates. Switch your role to Both or Job Seeker in Account Settings.",
      };
    }

    if (existing.length > 0) {
      return {
        ok: false as const,
        reason: "You already have a pending proposal for this vacancy.",
      };
    }

    const employerUserId = companyRows[0]?.owner_user_id ?? "";

    await Promise.all([
      sql`
        insert into joboka.proposals (
          job_id, company_id, candidate_user_id, employer_user_id,
          direction, role, salary, status, pipeline_stage, message, availability
        ) values (
          ${data.jobId}, ${data.companyId}, ${userId}, ${employerUserId},
          ${"sent"}, ${data.role}, ${data.salary}, ${"PENDING"}, ${"submitted"},
          ${data.message}, ${data.availability}
        )
      `,
      employerUserId && employerUserId !== userId
        ? sql`
            insert into joboka.user_notifications (user_id, kind, title, body, link)
            values (
              ${employerUserId},
              'proposal',
              'New candidate proposal',
              ${`Received proposal for ${data.role}`},
              '/employer'
            )
          `
        : Promise.resolve(),
    ]);

    return { ok: true as const };
  });

export const updateProposalStatusFn = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      id: z.string().uuid(),
      status: z.enum(["ACCEPTED", "DECLINED", "WITHDRAWN"]),
    }),
  )
  .handler(async ({ data }) => {
    const [{ auth }, { ensureJobokaSchema, getDb }] = await Promise.all([
      import("@clerk/tanstack-react-start/server"),
      import("./db.server"),
    ]);
    const [{ isAuthenticated, userId }] = await Promise.all([auth(), ensureJobokaSchema()]);
    if (!isAuthenticated || !userId) {
      throw new Error("Unauthorized");
    }
    const sql = getDb();

    const nextStage: PipelineStage = data.status === "ACCEPTED" ? "shortlisted" : "not_selected";

    const rows = await sql<JobokaProposalRow[]>`
      update joboka.proposals
      set
        status = ${data.status},
        pipeline_stage = ${nextStage},
        employer_viewed_at = coalesce(employer_viewed_at, now()),
        updated_at = now()
      where id = ${data.id}
        and status = 'PENDING'
        and (candidate_user_id = ${userId} or employer_user_id = ${userId})
      returning *
    `;
    const updated = rows[0];
    if (updated && data.status === "ACCEPTED") {
      const existingConv = await sql<{ id: string }[]>`
        select id from joboka.conversations
        where company_id = ${updated.company_id}
          and candidate_user_id = ${updated.candidate_user_id}
        limit 1
      `;
      if (existingConv.length === 0) {
        await sql`
          insert into joboka.conversations (
            company_id, candidate_user_id, employer_user_id, proposal_id
          ) values (
            ${updated.company_id}, ${updated.candidate_user_id},
            ${updated.employer_user_id}, ${updated.id}
          )
        `;
      }
      const otherUser =
        updated.candidate_user_id === userId ? updated.employer_user_id : updated.candidate_user_id;
      if (otherUser) {
        await sql`
          insert into joboka.user_notifications (user_id, kind, title, body, link)
          values (
            ${otherUser},
            'match',
            'Proposal accepted — match unlocked',
            ${`Private messaging is now unlocked for ${updated.role}.`},
            '/messages'
          )
        `;
      }
    }
    return { ok: true };
  });

export const sendChatMessageFn = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      conversationId: z.string().uuid(),
      text: z.string().trim().min(1).max(2000),
    }),
  )
  .handler(async ({ data }) => {
    const [{ auth }, { ensureJobokaSchema, getDb }, { enforceRateLimit }] = await Promise.all([
      import("@clerk/tanstack-react-start/server"),
      import("./db.server"),
      import("./rate-limit.server"),
    ]);
    const [{ isAuthenticated, userId }] = await Promise.all([auth(), ensureJobokaSchema()]);
    if (!isAuthenticated || !userId) {
      throw new Error("Unauthorized");
    }
    enforceRateLimit(userId, "send_message", 40, 60_000);
    const sql = getDb();

    const convs = await sql<JobokaConversationRow[]>`
      select * from joboka.conversations
      where id = ${data.conversationId}
        and (candidate_user_id = ${userId} or employer_user_id = ${userId})
      limit 1
    `;
    const conv = convs[0];
    if (!conv) {
      throw new Error("Conversation not found");
    }

    const recipientId =
      conv.candidate_user_id === userId ? conv.employer_user_id : conv.candidate_user_id;

    await Promise.all([
      sql`
        insert into joboka.messages (
          conversation_id, sender_user_id, sender_role, text, read
        ) values (
          ${data.conversationId}, ${userId}, ${"me"}, ${data.text}, ${false}
        )
      `,
      recipientId && recipientId !== userId
        ? sql`
            insert into joboka.user_notifications (user_id, kind, title, body, link)
            values (
              ${recipientId},
              'message',
              'New private message',
              ${data.text.slice(0, 100)},
              ${`/messages?c=${conv.id}`}
            )
          `
        : Promise.resolve(),
    ]);
    return { ok: true };
  });

export const updateInterviewStatusFn = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      conversationId: z.string().uuid(),
      messageId: z.string().uuid(),
      status: z.enum(["PENDING", "CONFIRMED", "DECLINED"]),
    }),
  )
  .handler(async ({ data }) => {
    const [{ auth }, { ensureJobokaSchema, getDb }] = await Promise.all([
      import("@clerk/tanstack-react-start/server"),
      import("./db.server"),
    ]);
    const [{ isAuthenticated, userId }] = await Promise.all([auth(), ensureJobokaSchema()]);
    if (!isAuthenticated || !userId) {
      throw new Error("Unauthorized");
    }
    const sql = getDb();

    const convs = await sql<JobokaConversationRow[]>`
      select * from joboka.conversations
      where id = ${data.conversationId}
        and (candidate_user_id = ${userId} or employer_user_id = ${userId})
      limit 1
    `;
    if (convs.length === 0) {
      throw new Error("Conversation not found");
    }

    await sql`
      update joboka.messages
      set interview = jsonb_set(interview, '{status}', ${JSON.stringify(data.status)}::jsonb)
      where id = ${data.messageId}
        and conversation_id = ${data.conversationId}
        and interview is not null
    `;
    return { ok: true };
  });

export const getPublicCareerProfileFn = createServerFn({ method: "GET" })
  .inputValidator(z.object({ careerId: z.string().trim().min(1).max(60) }))
  .handler(async ({ data }): Promise<PublicProfileDto | null> => {
    const { ensureJobokaSchema, getDb } = await import("./db.server");
    await ensureJobokaSchema();
    const sql = getDb();
    const normalized = data.careerId.toUpperCase();

    const profiles = await sql<JobokaProfileRow[]>`
      select * from joboka.profiles
      where upper(career_id) = ${normalized}
        and is_public = true
        and account_status = 'active'
      limit 1
    `;
    const p = profiles[0];
    if (p) {
      const entries = await sql<JobokaCareerEntryRow[]>`
        select * from joboka.career_entries
        where user_id = ${p.user_id}
        order by created_at desc
      `;
      return {
        career_id: p.career_id,
        full_name: p.full_name,
        headline: p.headline,
        city: p.city,
        bio: p.bio,
        skills: p.skills,
        languages: p.languages,
        experience_years: p.experience_years,
        qualification: p.qualification,
        availability:
          p.availability_mode === "active" || p.availability_mode === "open"
            ? p.availability_mode
            : null,
        ...(p.privacy_show_photo && p.avatar_url ? { avatar_url: p.avatar_url } : {}),
        ...(p.privacy_show_salary && p.expected_salary !== null
          ? { expected_salary: p.expected_salary }
          : {}),
        ...(p.privacy_show_email && p.email ? { email: p.email } : {}),
        entries: entries.map((e) => ({
          id: e.id,
          category: e.category,
          title: e.title,
          organization: e.organization,
          period: e.period,
          description: e.description,
          link: e.link,
          verified: e.verification_status === "verified",
        })),
      };
    }

    try {
      const legacy = await sql<{ result: PublicProfileDto | null }[]>`
        select public.get_public_career_profile(${normalized}) as result
      `;
      return legacy[0]?.result ?? null;
    } catch {
      return null;
    }
  });

const reportSchema = z.object({
  target_type: z.enum(["vacancy", "company", "user", "message"]),
  target_ref: z.string().trim().min(1).max(120),
  target_label: z.string().trim().max(200),
  reason: z.enum([
    "agent",
    "payment",
    "fake_vacancy",
    "impersonation",
    "misleading_salary",
    "fake_company",
    "data_misuse",
    "other",
  ]),
  details: z.string().trim().min(10).max(2000),
});

export const submitFraudReportFn = createServerFn({ method: "POST" })
  .inputValidator(reportSchema)
  .handler(async ({ data }) => {
    const [{ auth }, { getDb }, { enforceRateLimit }] = await Promise.all([
      import("@clerk/tanstack-react-start/server"),
      import("./db.server"),
      import("./rate-limit.server"),
    ]);
    const { isAuthenticated, userId } = await auth();
    if (!isAuthenticated || !userId) {
      throw new Error("Unauthorized");
    }
    enforceRateLimit(userId, "submit_report", 10, 60_000);
    await ensureProfileForClerkUser(userId);
    const sql = getDb();

    await sql`
      insert into joboka.fraud_reports (
        reporter_id, target_type, target_ref, target_label, reason, details
      ) values (
        ${userId}, ${data.target_type}, ${data.target_ref},
        ${data.target_label}, ${data.reason}, ${data.details}
      )
    `;
    return { ok: true };
  });
