import { queryOptions } from "@tanstack/react-query";
import { domainApi } from "./domain-api";

export const dashboardOverviewKey = ["dashboard-overview"] as const;

export const bootstrapQueryOptions = queryOptions({
  queryKey: ["bootstrap"],
  queryFn: domainApi.bootstrap,
});

export const receivablesQueryOptions = queryOptions({
  queryKey: ["receivables"],
  queryFn: domainApi.receivables,
});

export function dashboardMonthParam(date: Date) {
  return `${String(date.getMonth() + 1).padStart(2, "0")}-${date.getFullYear()}`;
}

export function dashboardQueryOptions(month: string) {
  return queryOptions({
    queryKey: [...dashboardOverviewKey, month],
    queryFn: () => domainApi.dashboardOverview({ month }),
  });
}

