import { createFileRoute } from "@tanstack/react-router";
import { ensureJobokaSchema, getDb } from "@/lib/db.server";
import { resolveClerkPublishableKey, resolveClerkSecretKey } from "@/lib/clerk-env.server";

export const Route = createFileRoute("/api/health")({
  server: {
    handlers: {
      GET: async () => {
        const clerkPublishableKeySet = Boolean(resolveClerkPublishableKey());
        const clerkSecretKeySet = Boolean(resolveClerkSecretKey());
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
            clerkConfigured: clerkPublishableKeySet && clerkSecretKeySet,
            clerkPublishableKeySet,
            clerkSecretKeySet,
            serverTime: rows[0]?.now ?? new Date().toISOString(),
          });
        } catch (err) {
          console.error("[HEALTH ERROR]", err);
          return Response.json(
            {
              ok: false,
              database: "unavailable",
              databaseUrlSet,
              clerkConfigured: clerkPublishableKeySet && clerkSecretKeySet,
              clerkPublishableKeySet,
              clerkSecretKeySet,
            },
            { status: 503 },
          );
        }
      },
    },
  },
});
