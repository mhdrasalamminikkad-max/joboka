import { createFileRoute, Outlet } from "@tanstack/react-router";
import { ensureAuthenticatedRoute } from "@/lib/career-queries";

export const Route = createFileRoute("/_authenticated")({
  beforeLoad: async ({ context }) => await ensureAuthenticatedRoute(context.queryClient),
  component: () => <Outlet />,
});
