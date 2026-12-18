import { createFileRoute } from "@tanstack/react-router";
import { ensureJobokaSchema, getDb } from "@/lib/db.server";
import { resolveClerkPublishableKey, resolveClerkSecretKey } from "@/lib/clerk-env.server";

export const Route = createFileRoute("/api/health")({
  server: {
    handlers: {
      GET: async () => {
        try {
          await ensureJobokaSchema();
          const sql = getDb();
          const rows = await sql<{ now: string }[]>`select now()::text as now`;
          return Response.json({
            ok: true,
            database: "connected",
            clerkConfigured: Boolean(resolveClerkPublishableKey() && resolveClerkSecretKey()),
            serverTime: rows[0]?.now ?? new Date().toISOString(),
          });
        } catch (err) {
          console.error("[HEALTH ERROR]", err);
          return Response.json(
            {
              ok: false,
              database: "unavailable",
              clerkConfigured: Boolean(resolveClerkPublishableKey() && resolveClerkSecretKey()),
            },
            { status: 503 },
          );
        }
      },
    },
  },
});
