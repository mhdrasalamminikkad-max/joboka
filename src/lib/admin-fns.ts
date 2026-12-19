import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type {
  JobokaAuditLogRow,
  JobokaCareerEntryRow,
  JobokaCompanyRow,
  JobokaEliteApplicationRow,
  JobokaFeedAppealRow,
  JobokaFeedPostRow,
  JobokaFoundingApplicationRow,
  JobokaFoundingConfigRow,
  JobokaJobRow,
  JobokaPlanConfigRow,
  JobokaProfileRow,
} from "./db.server";

async function requireAdminActor() {
  const [{ auth }, { ensureJobokaSchema, getDb, isBootstrapAdminEmail }] = await Promise.all([
    import("@clerk/tanstack-react-start/server"),
    import("./db.server"),
  ]);
  const [{ isAuthenticated, userId }] = await Promise.all([auth(), ensureJobokaSchema()]);
  if (!isAuthenticated || !userId) throw new Error("Unauthorized");
  const sql = getDb();

  const initialRoles = await sql<{ role: string }[]>`
    select role from joboka.user_roles
    where user_id = ${userId} and role in ('admin', 'moderator')
  `;
  let roles: Array<{ role: string }> = [...initialRoles];
  if (roles.length === 0) {
    const profileRows = await sql<{ email: string }[]>`
      select email from joboka.profiles where user_id = ${userId} limit 1
    `;
    if (isBootstrapAdminEmail(profileRows[0]?.email)) {
      await sql`
        insert into joboka.user_roles (user_id, role)
        values (${userId}, 'admin')
        on conflict do nothing
      `;
      roles = [{ role: "admin" }];
    }
  }
  if (roles.length === 0) {
    throw new Error("Admin access required.");
  }
  return { userId, roles: roles.map((r) => r.role), sql };
}

async function logAdminAction(
  sql: ReturnType<typeof import("./db.server").getDb>,
  adminUserId: string,
  action: string,
  targetType: string,
  targetId: string,
  details: string,
) {
  await sql`
    insert into joboka.admin_audit_logs (
      admin_user_id, action, target_type, target_id, details
    ) values (
      ${adminUserId}, ${action}, ${targetType}, ${targetId}, ${details}
    )
  `;
}

export const getAdminCommandDataFn = createServerFn({ method: "GET" }).handler(async () => {
  const { sql } = await requireAdminActor();

  const [
    profiles,
    companies,
    pendingEntries,
    jobs,
    reports,
    feedPosts,
    feedAppeals,
    eliteApps,
    foundingApps,
    foundingConfig,
    plans,
    auditLogs,
    proposalStats,
    interviewCount,
  ] = await Promise.all([
    sql<JobokaProfileRow[]>`
      select * from joboka.profiles order by created_at desc limit 50
    `,
    sql<JobokaCompanyRow[]>`
      select * from joboka.companies order by created_at desc limit 50
    `,
    sql<(JobokaCareerEntryRow & { full_name?: string; career_id?: string })[]>`
      select e.*, p.full_name, p.career_id
      from joboka.career_entries e
      left join joboka.profiles p on p.user_id = e.user_id
      where e.verification_status in ('pending', 'self_declared')
      order by case when e.verification_status = 'pending' then 0 else 1 end, e.created_at desc
      limit 40
    `,
    sql<JobokaJobRow[]>`
      select * from joboka.jobs order by created_at desc limit 50
    `,
    sql<
      {
        id: string;
        reporter_id: string;
        target_type: string;
        target_ref: string;
        target_label: string;
        reason: string;
        details: string;
        status: string;
        created_at: string;
      }[]
    >`select * from joboka.fraud_reports order by created_at desc limit 50`,
    sql<JobokaFeedPostRow[]>`
      select * from joboka.feed_posts order by created_at desc limit 50
    `,
    sql<JobokaFeedAppealRow[]>`
      select * from joboka.feed_appeals order by created_at desc limit 30
    `,
    sql<(JobokaEliteApplicationRow & { full_name?: string; career_id?: string })[]>`
      select a.*, p.full_name, p.career_id
      from joboka.elite_applications a
      left join joboka.profiles p on p.user_id = a.user_id
      order by a.created_at desc
      limit 40
    `,
    sql<JobokaFoundingApplicationRow[]>`
      select * from joboka.founding_applications order by created_at desc limit 40
    `,
    sql<JobokaFoundingConfigRow[]>`
      select * from joboka.founding_programme_config where id = 'default' limit 1
    `,
    sql<JobokaPlanConfigRow[]>`
      select * from joboka.subscription_plans order by sort_order asc
    `,
    sql<JobokaAuditLogRow[]>`
      select * from joboka.admin_audit_logs order by created_at desc limit 50
    `,
    sql<{ total: string; accepted: string; hired: string }[]>`
      select
        count(*)::text as total,
        count(*) filter (where status = 'ACCEPTED')::text as accepted,
        count(*) filter (where pipeline_stage = 'offer_received')::text as hired
      from joboka.proposals
    `,
    sql<{ cnt: string }[]>`
      select count(*)::text as cnt from joboka.messages where interview is not null
    `,
  ]);

  const totalProposals = Number(proposalStats[0]?.total ?? 0);
  const acceptedProposals = Number(proposalStats[0]?.accepted ?? 0);
  const interviews = Number(interviewCount[0]?.cnt ?? 0);

  return {
    analytics: {
      totalUsers: profiles.length,
      totalCompanies: companies.length,
      verifiedCompanies: companies.filter((c) => c.verification_status === "verified").length,
      activeJobs: jobs.filter((j) => j.is_active && j.approval_status === "approved").length,
      totalProposals,
      acceptedProposals,
      interviewsScheduled: interviews,
      interviewConversionPct:
        totalProposals > 0 ? Math.round((interviews / totalProposals) * 100) : 0,
      offersIssued: Number(proposalStats[0]?.hired ?? 0),
    },
    profiles,
    companies,
    pendingEntries,
    jobs,
    reports,
    feedPosts,
    feedAppeals,
    eliteApps,
    foundingApps,
    foundingConfig: foundingConfig[0] ?? null,
    plans,
    auditLogs,
  };
});

export const adminVerifyCompanyFn = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      companyId: z.string().min(1),
      status: z.enum(["verified", "unverified", "restricted"]),
      notes: z.string().trim().max(400),
    }),
  )
  .handler(async ({ data }) => {
    const { userId, sql } = await requireAdminActor();
    await sql`
      update joboka.companies
      set
        verification_status = ${data.status},
        verified = ${data.status === "verified"},
        account_status = ${data.status === "restricted" ? "restricted" : "active"},
        verification_notes = ${data.notes}
      where id = ${data.companyId}
    `;
    await logAdminAction(
      sql,
      userId,
      `company_${data.status}`,
      "company",
      data.companyId,
      data.notes,
    );
    return { ok: true };
  });

export const adminVerifyCredentialFn = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      entryId: z.string().uuid(),
      status: z.enum(["verified", "rejected"]),
    }),
  )
  .handler(async ({ data }) => {
    const { userId, sql } = await requireAdminActor();
    await sql`
      update joboka.career_entries
      set
        verification_status = ${data.status},
        verified_at = case when ${data.status} = 'verified' then now() else null end
      where id = ${data.entryId}
    `;
    await logAdminAction(
      sql,
      userId,
      `credential_${data.status}`,
      "career_entry",
      data.entryId,
      "",
    );
    return { ok: true };
  });

export const adminUpdateJobApprovalFn = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      jobId: z.string().min(1),
      approvalStatus: z.enum(["approved", "flagged", "expired"]),
    }),
  )
  .handler(async ({ data }) => {
    const { userId, sql } = await requireAdminActor();
    await sql`
      update joboka.jobs
      set
        approval_status = ${data.approvalStatus},
        is_active = ${data.approvalStatus === "approved"}
      where id = ${data.jobId}
    `;
    await logAdminAction(sql, userId, `job_${data.approvalStatus}`, "job", data.jobId, "");
    return { ok: true };
  });

export const adminUpdateReportStatusFn = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      reportId: z.string().uuid(),
      status: z.enum(["investigating", "resolved", "dismissed"]),
    }),
  )
  .handler(async ({ data }) => {
    const { userId, sql } = await requireAdminActor();
    await sql`
      update joboka.fraud_reports set status = ${data.status} where id = ${data.reportId}
    `;
    await logAdminAction(sql, userId, `report_${data.status}`, "fraud_report", data.reportId, "");
    return { ok: true };
  });

export const adminSetAccountStatusFn = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      targetUserId: z.string().min(1),
      accountStatus: z.enum(["active", "restricted"]),
    }),
  )
  .handler(async ({ data }) => {
    const { userId, sql } = await requireAdminActor();
    await sql`
      update joboka.profiles set account_status = ${data.accountStatus}
      where user_id = ${data.targetUserId}
    `;
    await logAdminAction(
      sql,
      userId,
      `account_${data.accountStatus}`,
      "profile",
      data.targetUserId,
      "",
    );
    return { ok: true };
  });

export const adminModerateFeedPostFn = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      postId: z.string().uuid(),
      status: z.enum(["approved", "restricted"]),
      reason: z.string().trim().max(300),
    }),
  )
  .handler(async ({ data }) => {
    const { userId, sql } = await requireAdminActor();
    await sql`
      update joboka.feed_posts
      set moderation_status = ${data.status}, moderation_reason = ${data.reason}
      where id = ${data.postId}
    `;
    await logAdminAction(sql, userId, `feed_${data.status}`, "feed_post", data.postId, data.reason);
    return { ok: true };
  });

export const adminReviewFeedAppealFn = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      appealId: z.string().uuid(),
      decision: z.enum(["approved", "rejected"]),
      notes: z.string().trim().max(300),
    }),
  )
  .handler(async ({ data }) => {
    const { userId, sql } = await requireAdminActor();
    const rows = await sql<JobokaFeedAppealRow[]>`
      update joboka.feed_appeals
      set status = ${data.decision}, admin_notes = ${data.notes}
      where id = ${data.appealId}
      returning *
    `;
    const appeal = rows[0];
    if (appeal && data.decision === "approved") {
      await sql`
        update joboka.feed_posts
        set moderation_status = 'approved', moderation_reason = ''
        where id = ${appeal.post_id}
      `;
    }
    await logAdminAction(
      sql,
      userId,
      `appeal_${data.decision}`,
      "feed_appeal",
      data.appealId,
      data.notes,
    );
    return { ok: true };
  });

export const adminReviewEliteApplicationFn = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      id: z.string().uuid(),
      status: z.enum(["approved", "rejected"]),
      notes: z.string().trim().max(400),
    }),
  )
  .handler(async ({ data }) => {
    const { userId, sql } = await requireAdminActor();
    await sql`
      update joboka.elite_applications
      set status = ${data.status}, reviewer_notes = ${data.notes}
      where id = ${data.id}
    `;
    await logAdminAction(
      sql,
      userId,
      `elite_${data.status}`,
      "elite_application",
      data.id,
      data.notes,
    );
    return { ok: true };
  });

export const adminReviewFoundingApplicationFn = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      id: z.string().uuid(),
      status: z.enum(["approved", "rejected"]),
      benefitsGranted: z.string().trim().max(400),
      notes: z.string().trim().max(400),
    }),
  )
  .handler(async ({ data }) => {
    const { userId, sql } = await requireAdminActor();
    const rows = await sql<JobokaFoundingApplicationRow[]>`
      update joboka.founding_applications
      set status = ${data.status}, benefits_granted = ${data.benefitsGranted}, reviewer_notes = ${data.notes}
      where id = ${data.id}
      returning *
    `;
    const app = rows[0];
    if (app && app.company_id && data.status === "approved") {
      await sql`
        update joboka.companies
        set is_founding_employer = true, verification_status = 'verified', verified = true
        where id = ${app.company_id}
      `;
    }
    await logAdminAction(
      sql,
      userId,
      `founding_${data.status}`,
      "founding_application",
      data.id,
      data.notes,
    );
    return { ok: true };
  });

export const adminUpdateFoundingConfigFn = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      isOpen: z.boolean(),
      maxSlots: z.number().int().min(1).max(5000),
      durationMonths: z.number().int().min(1).max(60),
      benefitsSummary: z.string().trim().min(5).max(800),
    }),
  )
  .handler(async ({ data }) => {
    const { userId, sql } = await requireAdminActor();
    await sql`
      update joboka.founding_programme_config
      set
        is_open = ${data.isOpen},
        max_slots = ${data.maxSlots},
        duration_months = ${data.durationMonths},
        benefits_summary = ${data.benefitsSummary},
        updated_at = now()
      where id = 'default'
    `;
    await logAdminAction(sql, userId, "founding_config_updated", "programme", "default", "");
    return { ok: true };
  });

export const adminUpdatePlanFn = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      id: z.string().min(1),
      name: z.string().trim().min(2).max(80),
      price: z.number().int().min(0).max(500_000),
      features: z.array(z.string().trim().max(120)).max(15),
      active: z.boolean(),
    }),
  )
  .handler(async ({ data }) => {
    const { userId, sql } = await requireAdminActor();
    await sql`
      update joboka.subscription_plans
      set
        name = ${data.name},
        price = ${data.price},
        features = ${data.features},
        active = ${data.active},
        updated_at = now()
      where id = ${data.id}
    `;
    await logAdminAction(
      sql,
      userId,
      "plan_updated",
      "subscription_plan",
      data.id,
      `${data.price}`,
    );
    return { ok: true };
  });
