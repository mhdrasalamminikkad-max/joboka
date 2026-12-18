import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type {
  JobokaCareerEntryRow,
  JobokaCompanyRow,
  JobokaConversationRow,
  JobokaEliteApplicationRow,
  JobokaFeedPostRow,
  JobokaFoundingApplicationRow,
  JobokaFoundingConfigRow,
  JobokaJobRow,
  JobokaPlanConfigRow,
  JobokaProfileRow,
  JobokaProposalRow,
} from "./db.server";
import type {
  Company,
  FeedPostDto,
  Job,
  PipelineStage,
  PlanConfigDto,
  Proposal,
} from "./joboka-types";
import { FEED_CATEGORIES, moderateFeedSubmission } from "./moderation";
import { computeMatch, evaluateEliteEligibility } from "./matching";
import { toCandidate } from "./career";

export interface EmployerCandidateDto {
  userId: string;
  careerId: string;
  fullName: string;
  headline: string;
  city: string;
  qualification: string;
  experienceYears: number;
  skills: string[];
  availabilityMode: string;
  verifiedCredentialsCount: number;
  matchScore: number;
  matchEligible: boolean;
  reasons: Array<{ ok: boolean; text: string }>;
  stageGroup: "shortlisted" | "requirement_compatible" | "salary_compatible" | "potential";
}

function mapJobBasic(row: JobokaJobRow): Job {
  const createdMs = new Date(row.created_at).getTime();
  const days = Number.isFinite(createdMs)
    ? Math.max(0, Math.floor((Date.now() - createdMs) / 86_400_000))
    : 0;
  const expired =
    !row.is_active ||
    row.approval_status === "expired" ||
    (row.closing_date ? new Date(row.closing_date).getTime() < Date.now() : false);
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
    isExpired: expired,
  };
}

export const getEmployerWorkspaceFn = createServerFn({ method: "GET" })
  .inputValidator(z.object({ selectedJobId: z.string().optional() }))
  .handler(async ({ data }) => {
    const [{ auth }, { ensureJobokaSchema, getDb }] = await Promise.all([
      import("@clerk/tanstack-react-start/server"),
      import("./db.server"),
    ]);
    const { isAuthenticated, userId } = await auth();
    if (!isAuthenticated || !userId) throw new Error("Unauthorized");
    await ensureJobokaSchema();
    const sql = getDb();

    const [companies, jobs, proposals] = await Promise.all([
      sql<JobokaCompanyRow[]>`
        select * from joboka.companies where owner_user_id = ${userId} order by created_at desc
      `,
      sql<JobokaJobRow[]>`
        select * from joboka.jobs where owner_user_id = ${userId} order by created_at desc
      `,
      sql<(JobokaProposalRow & { candidate_name?: string; candidate_career_id?: string })[]>`
        select p.*, pr.full_name as candidate_name, pr.career_id as candidate_career_id
        from joboka.proposals p
        left join joboka.profiles pr on pr.user_id = p.candidate_user_id
        where p.employer_user_id = ${userId}
        order by p.created_at desc
      `,
    ]);

    const activeJobRow =
      (data.selectedJobId ? jobs.find((j) => j.id === data.selectedJobId) : undefined) ?? jobs[0];
    const activeJob = activeJobRow ? mapJobBasic(activeJobRow) : null;
    const companyNames = companies.map((c) => c.name.trim().toLowerCase());

    let recommendedCandidates: EmployerCandidateDto[] = [];
    if (activeJob) {
      const [candidateProfiles, verifiedCounts] = await Promise.all([
        sql<JobokaProfileRow[]>`
          select * from joboka.profiles
          where account_status = 'active'
            and availability_mode <> 'not_interested'
            and user_id <> ${userId}
          order by updated_at desc
          limit 60
        `,
        sql<{ user_id: string; cnt: string }[]>`
          select user_id, count(*)::text as cnt
          from joboka.career_entries
          where verification_status = 'verified'
          group by user_id
        `,
      ]);
      const verifiedMap = new Map(verifiedCounts.map((v) => [v.user_id, Number(v.cnt) || 0]));

      recommendedCandidates = candidateProfiles
        .filter((p) => {
          const excluded = (p.excluded_employers ?? []).map((x) => x.trim().toLowerCase());
          return !companyNames.some((cn) =>
            excluded.some((ex) => ex && (cn.includes(ex) || ex.includes(cn))),
          );
        })
        .map((p) => {
          const candidate = toCandidate(p);
          const match = computeMatch(candidate, activeJob);
          const existingProposal = proposals.find(
            (pr) => pr.job_id === activeJob.id && pr.candidate_user_id === p.user_id,
          );
          const salaryCompat =
            (p.expected_salary ?? 0) <= 0 || (p.expected_salary ?? 0) <= activeJob.salaryMax;
          const stageGroup: EmployerCandidateDto["stageGroup"] =
            existingProposal?.pipeline_stage === "shortlisted"
              ? "shortlisted"
              : match.eligible
                ? "requirement_compatible"
                : salaryCompat
                  ? "salary_compatible"
                  : "potential";

          return {
            userId: p.user_id,
            careerId: p.career_id,
            fullName:
              p.availability_mode === "private"
                ? `Candidate ${p.career_id}`
                : p.full_name || "JOBOKA Member",
            headline: p.headline,
            city: p.city,
            qualification: p.qualification,
            experienceYears: p.experience_years,
            skills: p.skills,
            availabilityMode: p.availability_mode,
            verifiedCredentialsCount: verifiedMap.get(p.user_id) ?? 0,
            matchScore: match.score,
            matchEligible: match.eligible,
            reasons: match.reasons.slice(0, 4),
            stageGroup,
          };
        })
        .sort((a, b) => b.matchScore - a.matchScore);
    }

    return {
      companies: companies.map((c) => ({
        id: c.id,
        name: c.name,
        industry: c.industry,
        location: c.location,
        verified: c.verified || c.verification_status === "verified",
        verificationStatus: c.verification_status,
        verificationNotes: c.verification_notes,
        registrationNumber: c.registration_number,
        verificationDocRef: c.verification_doc_ref,
        isFoundingEmployer: c.is_founding_employer,
        culture: c.culture,
        benefits: c.benefits,
        authorizedRecruiters: c.authorized_recruiters,
        size: c.size,
        website: c.website,
      })),
      jobs: jobs.map(mapJobBasic),
      proposals: proposals.map((p): Proposal => ({
        id: p.id,
        jobId: p.job_id,
        companyId: p.company_id,
        direction: p.invited_by_employer ? "sent" : "received",
        role: p.role,
        salary: p.salary,
        status: p.status,
        pipelineStage: p.pipeline_stage as PipelineStage,
        offerDetails: p.offer_details ?? null,
        employerViewedAt: p.employer_viewed_at ?? null,
        when: new Date(p.created_at).toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
        }),
        message: p.message,
        ...(p.candidate_name ? { candidateName: p.candidate_name } : {}),
        ...(p.candidate_career_id ? { candidateCareerId: p.candidate_career_id } : {}),
      })),
      recommendedCandidates,
    };
  });

export const submitCompanyVerificationFn = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      companyId: z.string().trim().min(1).max(120),
      registrationNumber: z.string().trim().min(3).max(120),
      verificationDocRef: z.string().trim().min(5).max(300),
      culture: z.string().trim().max(800),
      benefits: z.array(z.string().trim().max(80)).max(20),
      authorizedRecruiters: z.array(z.string().trim().max(120)).max(10),
    }),
  )
  .handler(async ({ data }) => {
    const [{ auth }, { ensureJobokaSchema, getDb }, { enforceRateLimit }] = await Promise.all([
      import("@clerk/tanstack-react-start/server"),
      import("./db.server"),
      import("./rate-limit.server"),
    ]);
    const { isAuthenticated, userId } = await auth();
    if (!isAuthenticated || !userId) throw new Error("Unauthorized");
    enforceRateLimit(userId, "company_verify", 5, 60_000);
    await ensureJobokaSchema();
    const sql = getDb();

    await sql`
      update joboka.companies
      set
        registration_number = ${data.registrationNumber},
        verification_doc_ref = ${data.verificationDocRef},
        culture = ${data.culture},
        benefits = ${data.benefits},
        authorized_recruiters = ${data.authorizedRecruiters},
        verification_status = case
          when verification_status = 'verified' then 'verified'
          else 'pending'
        end
      where id = ${data.companyId} and owner_user_id = ${userId}
    `;
    return { ok: true };
  });

export const renewJobFn = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      jobId: z.string().trim().min(1).max(120),
      closingDate: z.string().trim().max(40).optional(),
    }),
  )
  .handler(async ({ data }) => {
    const [{ auth }, { ensureJobokaSchema, getDb }] = await Promise.all([
      import("@clerk/tanstack-react-start/server"),
      import("./db.server"),
    ]);
    const { isAuthenticated, userId } = await auth();
    if (!isAuthenticated || !userId) throw new Error("Unauthorized");
    await ensureJobokaSchema();
    const sql = getDb();
    const closingIso =
      data.closingDate && !Number.isNaN(Date.parse(data.closingDate))
        ? new Date(data.closingDate).toISOString()
        : null;

    await sql`
      update joboka.jobs
      set
        renewed_at = now(),
        closing_date = coalesce(${closingIso}, closing_date),
        is_active = true,
        approval_status = 'approved'
      where id = ${data.jobId} and owner_user_id = ${userId}
    `;
    return { ok: true };
  });

export const updateEmployerCandidateStageFn = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      proposalId: z.string().uuid(),
      stage: z.enum([
        "viewed",
        "under_review",
        "shortlisted",
        "interview_scheduled",
        "offer_received",
        "not_selected",
        "position_closed",
      ]),
      offerDetails: z.string().trim().max(500).optional(),
    }),
  )
  .handler(async ({ data }) => {
    const [{ auth }, { ensureJobokaSchema, getDb }] = await Promise.all([
      import("@clerk/tanstack-react-start/server"),
      import("./db.server"),
    ]);
    const { isAuthenticated, userId } = await auth();
    if (!isAuthenticated || !userId) throw new Error("Unauthorized");
    await ensureJobokaSchema();
    const sql = getDb();

    const nextStatus =
      data.stage === "shortlisted" ||
      data.stage === "interview_scheduled" ||
      data.stage === "offer_received"
        ? "ACCEPTED"
        : data.stage === "not_selected" || data.stage === "position_closed"
          ? "DECLINED"
          : "PENDING";

    const rows = await sql<JobokaProposalRow[]>`
      update joboka.proposals
      set
        pipeline_stage = ${data.stage},
        status = case when status = 'WITHDRAWN' then status else ${nextStatus} end,
        employer_viewed_at = coalesce(employer_viewed_at, now()),
        offer_details = coalesce(${data.offerDetails ?? null}, offer_details),
        updated_at = now()
      where id = ${data.proposalId} and employer_user_id = ${userId}
      returning *
    `;
    const updated = rows[0];
    if (!updated) throw new Error("Proposal not found");

    if (nextStatus === "ACCEPTED") {
      const convs = await sql<JobokaConversationRow[]>`
        select id from joboka.conversations
        where company_id = ${updated.company_id}
          and candidate_user_id = ${updated.candidate_user_id}
        limit 1
      `;
      if (convs.length === 0) {
        await sql`
          insert into joboka.conversations (
            company_id, candidate_user_id, employer_user_id, proposal_id
          ) values (
            ${updated.company_id}, ${updated.candidate_user_id},
            ${updated.employer_user_id}, ${updated.id}
          )
        `;
      }
    }

    await sql`
      insert into joboka.user_notifications (user_id, kind, title, body, link)
      values (
        ${updated.candidate_user_id},
        'pipeline',
        ${`Application update: ${updated.role}`},
        ${`Your status moved to "${data.stage.replace(/_/g, " ")}"${data.offerDetails ? ` — ${data.offerDetails}` : ""}`},
        '/proposals'
      )
    `;
    return { ok: true };
  });

export const sendEmployerInviteFn = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      jobId: z.string().trim().min(1).max(120),
      candidateUserId: z.string().trim().min(1).max(120),
      message: z.string().trim().min(15).max(1000),
    }),
  )
  .handler(async ({ data }) => {
    const [{ auth }, { ensureJobokaSchema, getDb }, { enforceRateLimit }] = await Promise.all([
      import("@clerk/tanstack-react-start/server"),
      import("./db.server"),
      import("./rate-limit.server"),
    ]);
    const { isAuthenticated, userId } = await auth();
    if (!isAuthenticated || !userId) throw new Error("Unauthorized");
    enforceRateLimit(userId, "employer_invite", 20, 60_000);
    await ensureJobokaSchema();
    const sql = getDb();

    const jobs = await sql<JobokaJobRow[]>`
      select * from joboka.jobs where id = ${data.jobId} and owner_user_id = ${userId} limit 1
    `;
    const job = jobs[0];
    if (!job) throw new Error("Vacancy not found");

    await sql`
      insert into joboka.proposals (
        job_id, company_id, candidate_user_id, employer_user_id,
        direction, role, salary, status, pipeline_stage, invited_by_employer, message
      ) values (
        ${job.id}, ${job.company_id}, ${data.candidateUserId}, ${userId},
        ${"received"}, ${job.title},
        ${`₹${job.salary_min.toLocaleString("en-IN")} – ₹${job.salary_max.toLocaleString("en-IN")}`},
        ${"PENDING"}, ${"submitted"}, ${true}, ${data.message}
      )
    `;

    await sql`
      insert into joboka.user_notifications (user_id, kind, title, body, link)
      values (
        ${data.candidateUserId},
        'invite',
        ${`Employer invitation: ${job.title}`},
        'An employer invited you directly to consider an opening.',
        '/proposals'
      )
    `;
    return { ok: true };
  });

export const scheduleInterviewFn = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      proposalId: z.string().uuid(),
      date: z.string().trim().min(4).max(40),
      time: z.string().trim().min(2).max(40),
      mode: z.enum(["Video Call", "In-Person Office", "Phone Screen"]),
      location: z.string().trim().min(2).max(200),
    }),
  )
  .handler(async ({ data }) => {
    const [{ auth }, { ensureJobokaSchema, getDb }] = await Promise.all([
      import("@clerk/tanstack-react-start/server"),
      import("./db.server"),
    ]);
    const { isAuthenticated, userId } = await auth();
    if (!isAuthenticated || !userId) throw new Error("Unauthorized");
    await ensureJobokaSchema();
    const sql = getDb();

    const proposals = await sql<JobokaProposalRow[]>`
      update joboka.proposals
      set pipeline_stage = 'interview_scheduled', status = 'ACCEPTED', updated_at = now()
      where id = ${data.proposalId} and employer_user_id = ${userId}
      returning *
    `;
    const proposal = proposals[0];
    if (!proposal) throw new Error("Proposal not found");

    let convRows = await sql<JobokaConversationRow[]>`
      select * from joboka.conversations
      where company_id = ${proposal.company_id}
        and candidate_user_id = ${proposal.candidate_user_id}
      limit 1
    `;
    if (convRows.length === 0) {
      convRows = await sql<JobokaConversationRow[]>`
        insert into joboka.conversations (
          company_id, candidate_user_id, employer_user_id, proposal_id
        ) values (
          ${proposal.company_id}, ${proposal.candidate_user_id},
          ${proposal.employer_user_id}, ${proposal.id}
        )
        returning *
      `;
    }
    const conv = convRows[0];
    if (!conv) throw new Error("Could not create conversation");

    const interview = {
      date: data.date,
      time: data.time,
      mode: data.mode,
      location: data.location,
      status: "PENDING",
    };

    await sql`
      insert into joboka.messages (
        conversation_id, sender_user_id, sender_role, text, interview, read
      ) values (
        ${conv.id},
        ${userId},
        ${"me"},
        ${`Interview scheduled for ${proposal.role}`},
        ${JSON.stringify(interview)}::jsonb,
        ${false}
      )
    `;

    await sql`
      insert into joboka.user_notifications (user_id, kind, title, body, link)
      values (
        ${proposal.candidate_user_id},
        'interview',
        ${`Interview invitation: ${proposal.role}`},
        ${`${data.date} · ${data.time} (${data.mode})`},
        ${`/messages?c=${conv.id}`}
      )
    `;
    return { ok: true, conversationId: conv.id };
  });

export const listFeedPostsFn = createServerFn({ method: "GET" }).handler(
  async (): Promise<FeedPostDto[]> => {
    const [{ auth }, { ensureJobokaSchema, getDb }] = await Promise.all([
      import("@clerk/tanstack-react-start/server"),
      import("./db.server"),
    ]);
    await ensureJobokaSchema();
    const sql = getDb();
    let viewerId = "";
    try {
      const a = await auth();
      viewerId = a.userId ?? "";
    } catch {
      viewerId = "";
    }

    const rows = await sql<JobokaFeedPostRow[]>`
      select * from joboka.feed_posts
      where moderation_status = 'approved'
        or author_user_id = ${viewerId}
      order by created_at desc
      limit 50
    `;
    return rows.map((r) => ({
      id: r.id,
      authorUserId: r.author_user_id,
      authorName: r.author_name || "JOBOKA Member",
      authorHeadline: r.author_headline,
      authorCareerId: r.author_career_id,
      category: r.category,
      title: r.title,
      body: r.body,
      link: r.link,
      moderationStatus: r.moderation_status,
      moderationReason: r.moderation_reason,
      addedToCareerId: r.added_to_career_id,
      createdAt: new Date(r.created_at).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
      }),
    }));
  },
);

export const createFeedPostFn = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      category: z.enum([
        "achievement",
        "education",
        "certification",
        "project",
        "portfolio",
        "promotion",
        "milestone",
        "research",
        "industry_insight",
        "learning",
        "company_achievement",
        "hiring_announcement",
      ]),
      title: z.string().trim().min(4).max(160),
      body: z.string().trim().min(15).max(1500),
      link: z
        .string()
        .trim()
        .max(300)
        .refine((v) => !v || /^https:\/\/\S+\.\S+$/.test(v), "Links must start with https://"),
    }),
  )
  .handler(async ({ data }) => {
    const [{ auth }, { ensureJobokaSchema, getDb }, { enforceRateLimit }] = await Promise.all([
      import("@clerk/tanstack-react-start/server"),
      import("./db.server"),
      import("./rate-limit.server"),
    ]);
    const { isAuthenticated, userId } = await auth();
    if (!isAuthenticated || !userId) throw new Error("Sign in required to publish.");
    enforceRateLimit(userId, "feed_post", 10, 60_000);
    await ensureJobokaSchema();
    const sql = getDb();

    const profiles = await sql<JobokaProfileRow[]>`
      select * from joboka.profiles where user_id = ${userId} limit 1
    `;
    const p = profiles[0];
    if (!p) throw new Error("Profile not initialized.");
    if (p.account_status === "restricted") {
      throw new Error("Posting is restricted on your account pending moderation review.");
    }

    const mod = moderateFeedSubmission(data.title, data.body, data.link);
    const rows = await sql<JobokaFeedPostRow[]>`
      insert into joboka.feed_posts (
        author_user_id, author_name, author_headline, author_career_id,
        category, title, body, link, moderation_status, moderation_reason
      ) values (
        ${userId}, ${p.full_name || "JOBOKA Professional"}, ${p.headline}, ${p.career_id},
        ${data.category}, ${data.title}, ${data.body}, ${data.link},
        ${mod.status}, ${mod.reason}
      )
      returning *
    `;
    return { post: rows[0], moderation: mod };
  });

export const promoteFeedPostToCareerIdFn = createServerFn({ method: "POST" })
  .inputValidator(z.object({ postId: z.string().uuid() }))
  .handler(async ({ data }) => {
    const [{ auth }, { ensureJobokaSchema, getDb }] = await Promise.all([
      import("@clerk/tanstack-react-start/server"),
      import("./db.server"),
    ]);
    const { isAuthenticated, userId } = await auth();
    if (!isAuthenticated || !userId) throw new Error("Unauthorized");
    await ensureJobokaSchema();
    const sql = getDb();

    const posts = await sql<JobokaFeedPostRow[]>`
      select * from joboka.feed_posts
      where id = ${data.postId} and author_user_id = ${userId}
      limit 1
    `;
    const post = posts[0];
    if (!post) throw new Error("Post not found");
    if (post.added_to_career_id) return { ok: true };

    const meta = FEED_CATEGORIES.find((c) => c.id === post.category);
    if (!meta?.careerCategory) {
      throw new Error("Only achievements, qualifications, projects, or milestones can be added.");
    }

    await sql`
      insert into joboka.career_entries (
        user_id, category, title, organization, period, description, link
      ) values (
        ${userId}, ${meta.careerCategory}, ${post.title}, ${"JOBOKA Career Feed"},
        ${new Date(post.created_at).getFullYear().toString()}, ${post.body}, ${post.link}
      )
    `;
    await sql`update joboka.feed_posts set added_to_career_id = true where id = ${post.id}`;
    return { ok: true };
  });

export const submitFeedAppealFn = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      postId: z.string().uuid(),
      reason: z.string().trim().min(10).max(800),
    }),
  )
  .handler(async ({ data }) => {
    const [{ auth }, { ensureJobokaSchema, getDb }] = await Promise.all([
      import("@clerk/tanstack-react-start/server"),
      import("./db.server"),
    ]);
    const { isAuthenticated, userId } = await auth();
    if (!isAuthenticated || !userId) throw new Error("Unauthorized");
    await ensureJobokaSchema();
    const sql = getDb();

    await sql`
      insert into joboka.feed_appeals (post_id, user_id, reason)
      values (${data.postId}, ${userId}, ${data.reason})
    `;
    return { ok: true };
  });

export const getEliteStatusFn = createServerFn({ method: "GET" }).handler(async () => {
  const [{ auth }, { ensureJobokaSchema, getDb }] = await Promise.all([
    import("@clerk/tanstack-react-start/server"),
    import("./db.server"),
  ]);
  await ensureJobokaSchema();
  let userId: string | null = null;
  try {
    const a = await auth();
    userId = a.isAuthenticated ? a.userId : null;
  } catch {
    userId = null;
  }
  if (!userId) {
    return null;
  }
  const sql = getDb();
  const [profiles, entries, apps] = await Promise.all([
    sql<JobokaProfileRow[]>`select * from joboka.profiles where user_id = ${userId} limit 1`,
    sql<JobokaCareerEntryRow[]>`select * from joboka.career_entries where user_id = ${userId}`,
    sql<JobokaEliteApplicationRow[]>`
      select * from joboka.elite_applications where user_id = ${userId} limit 1
    `,
  ]);
  const p = profiles[0];
  if (!p) return null;
  const eligibility = evaluateEliteEligibility(p, entries);
  return {
    eligibility,
    application: apps[0] ?? null,
  };
});

export const applyForEliteFn = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      leadershipSummary: z.string().trim().min(20).max(1200),
      achievementsSummary: z.string().trim().min(20).max(1200),
      executivePreferences: z.string().trim().max(600),
      confidentialMode: z.boolean(),
    }),
  )
  .handler(async ({ data }) => {
    const [{ auth }, { ensureJobokaSchema, getDb }] = await Promise.all([
      import("@clerk/tanstack-react-start/server"),
      import("./db.server"),
    ]);
    const { isAuthenticated, userId } = await auth();
    if (!isAuthenticated || !userId) throw new Error("Sign in required.");
    await ensureJobokaSchema();
    const sql = getDb();

    const [profiles, entries] = await Promise.all([
      sql<JobokaProfileRow[]>`select * from joboka.profiles where user_id = ${userId} limit 1`,
      sql<JobokaCareerEntryRow[]>`select * from joboka.career_entries where user_id = ${userId}`,
    ]);
    const p = profiles[0];
    if (!p) throw new Error("Profile not found");
    const eligibility = evaluateEliteEligibility(p, entries);

    await sql`
      insert into joboka.elite_applications (
        user_id, leadership_summary, achievements_summary, executive_preferences,
        confidential_mode, eligibility_score, status
      ) values (
        ${userId}, ${data.leadershipSummary}, ${data.achievementsSummary},
        ${data.executivePreferences}, ${data.confidentialMode},
        ${eligibility.points}, 'pending'
      )
      on conflict (user_id) do update set
        leadership_summary = excluded.leadership_summary,
        achievements_summary = excluded.achievements_summary,
        executive_preferences = excluded.executive_preferences,
        confidential_mode = excluded.confidential_mode,
        eligibility_score = excluded.eligibility_score,
        status = 'pending'
    `;
    return { ok: true };
  });

export const getFoundingProgrammeFn = createServerFn({ method: "GET" }).handler(async () => {
  const [{ auth }, { ensureJobokaSchema, getDb }] = await Promise.all([
    import("@clerk/tanstack-react-start/server"),
    import("./db.server"),
  ]);
  await ensureJobokaSchema();
  const sql = getDb();
  let userId = "";
  try {
    const a = await auth();
    userId = a.userId ?? "";
  } catch {
    userId = "";
  }

  const [configs, approvedCount, myApps, myCompanies] = await Promise.all([
    sql<JobokaFoundingConfigRow[]>`
      select * from joboka.founding_programme_config where id = 'default' limit 1
    `,
    sql<{ cnt: string }[]>`
      select count(*)::text as cnt from joboka.founding_applications where status = 'approved'
    `,
    userId
      ? sql<JobokaFoundingApplicationRow[]>`
          select * from joboka.founding_applications
          where user_id = ${userId}
          order by created_at desc
          limit 5
        `
      : Promise.resolve([]),
    userId
      ? sql<JobokaCompanyRow[]>`
          select * from joboka.companies where owner_user_id = ${userId}
        `
      : Promise.resolve([]),
  ]);

  return {
    config: configs[0] ?? null,
    approvedCount: Number(approvedCount[0]?.cnt ?? 0),
    myApplications: myApps,
    myCompanies: myCompanies.map((c): Pick<Company, "id" | "name" | "isFoundingEmployer"> => ({
      id: c.id,
      name: c.name,
      isFoundingEmployer: c.is_founding_employer,
    })),
  };
});

export const applyFoundingEmployerFn = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      companyId: z.string().trim().max(120).optional(),
      companyName: z.string().trim().min(2).max(160),
      businessRegistration: z.string().trim().min(3).max(120),
      contactRole: z.string().trim().min(2).max(100),
      hiringPlan: z.string().trim().min(15).max(1200),
      feedback: z.string().trim().max(1000),
    }),
  )
  .handler(async ({ data }) => {
    const [{ auth }, { ensureJobokaSchema, getDb }, { enforceRateLimit }] = await Promise.all([
      import("@clerk/tanstack-react-start/server"),
      import("./db.server"),
      import("./rate-limit.server"),
    ]);
    const { isAuthenticated, userId } = await auth();
    if (!isAuthenticated || !userId) throw new Error("Sign in required.");
    enforceRateLimit(userId, "founding_apply", 5, 60_000);
    await ensureJobokaSchema();
    const sql = getDb();

    await sql`
      insert into joboka.founding_applications (
        user_id, company_id, company_name, business_registration,
        contact_role, hiring_plan, feedback
      ) values (
        ${userId}, ${data.companyId ?? ""}, ${data.companyName},
        ${data.businessRegistration}, ${data.contactRole},
        ${data.hiringPlan}, ${data.feedback}
      )
    `;
    return { ok: true };
  });

export const listPublicPlansFn = createServerFn({ method: "GET" }).handler(
  async (): Promise<PlanConfigDto[]> => {
    const { ensureJobokaSchema, getDb } = await import("./db.server");
    await ensureJobokaSchema();
    const sql = getDb();
    const rows = await sql<JobokaPlanConfigRow[]>`
      select * from joboka.subscription_plans
      where active = true
      order by sort_order asc
    `;
    return rows.map((r) => ({
      id: r.id,
      audience: r.audience,
      name: r.name,
      price: r.price,
      features: r.features,
      elite: r.elite,
      active: r.active,
    }));
  },
);
