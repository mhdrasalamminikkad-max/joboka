import { createFileRoute } from "@tanstack/react-router";
import { ensureJobokaSchema, getDb } from "@/lib/db.server";
import {
  diagnoseClerkEnv,
  resolveClerkPublishableKey,
  resolveClerkSecretKey,
} from "@/lib/clerk-env.server";

export const Route = createFileRoute("/api/health")({
  server: {
    handlers: {
      GET: async () => {
        const clerk = diagnoseClerkEnv();
        const clerkConfigured = Boolean(resolveClerkPublishableKey() && resolveClerkSecretKey());
        const databaseUrlSet = Boolean(
          process.env["DATABASE_URL"]?.trim() || process.env["LOVABLE_DB_MIGRATION_URL"]?.trim(),
        );
        try {
          await ensureJobokaSchema();
          const sql = getDb();
          const rows = await sql<{ now: string }[]>`select now()::text as now`;
          return Response.json({
            ok: true,
            database: "connected",
            databaseUrlSet,
            clerkConfigured,
            ...clerk,
            serverTime: rows[0]?.now ?? new Date().toISOString(),
          });
        } catch (err) {
          console.error("[HEALTH ERROR]", err);
          const code =
            err && typeof err === "object" && "code" in err ? String(err.code) : "UNKNOWN";
          return Response.json(
            {
              ok: false,
              database: "unavailable",
              databaseErrorCode: code,
              databaseUrlSet,
              clerkConfigured,
              ...clerk,
            },
            { status: 503 },
          );
        }
      },
    },
  },
});
