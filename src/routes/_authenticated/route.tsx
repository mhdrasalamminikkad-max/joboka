import { createFileRoute, Outlet } from "@tanstack/react-router";
import { requireClerkAuthFn } from "@/lib/career-fns";

export const Route = createFileRoute("/_authenticated")({
  beforeLoad: async () => await requireClerkAuthFn(),
  component: () => <Outlet />,
});
