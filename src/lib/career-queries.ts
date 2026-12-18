import { queryOptions } from "@tanstack/react-query";
import {
  getCompanyDetailFn,
  getJobDetailFn,
  getProfileBundleFn,
  getSessionDataFn,
  getWorkspaceStateFn,
  listMarketplaceFn,
} from "@/lib/career-fns";
import type { JobokaCareerEntryRow, JobokaProfileRow } from "@/lib/db.server";

export type Profile = JobokaProfileRow;
export type CareerEntry = JobokaCareerEntryRow;

export const profileBundleQuery = () =>
  queryOptions({
    queryKey: ["profile-bundle"],
    queryFn: () => getProfileBundleFn(),
  });

export const sessionQuery = queryOptions({
  queryKey: ["session"],
  staleTime: 60_000,
  queryFn: () => getSessionDataFn(),
});

export const marketplaceQuery = () =>
  queryOptions({
    queryKey: ["marketplace"],
    staleTime: 30_000,
    queryFn: () => listMarketplaceFn(),
  });

export const workspaceQuery = () =>
  queryOptions({
    queryKey: ["workspace"],
    staleTime: 15_000,
    queryFn: () => getWorkspaceStateFn(),
  });

export const jobDetailQuery = (jobId: string) =>
  queryOptions({
    queryKey: ["job-detail", jobId],
    queryFn: () => getJobDetailFn({ data: { jobId } }),
  });

export const companyDetailQuery = (companyId: string) =>
  queryOptions({
    queryKey: ["company-detail", companyId],
    queryFn: () => getCompanyDetailFn({ data: { companyId } }),
  });
