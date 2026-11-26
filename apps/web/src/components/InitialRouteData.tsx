import { usePrefetchQuery } from "@tanstack/react-query";
import { useLocation } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import {
  bootstrapQueryOptions,
  dashboardMonthParam,
  dashboardQueryOptions,
  receivablesQueryOptions,
} from "../lib/query-options";

function DashboardInitialData() {
  usePrefetchQuery(dashboardQueryOptions(dashboardMonthParam(new Date())));
  usePrefetchQuery(receivablesQueryOptions);
  return null;
}

function ShiftsInitialData() {
  usePrefetchQuery(bootstrapQueryOptions);
  return null;
}

export function InitialRouteData() {
  const { loading, user } = useAuth();
  const { pathname } = useLocation();
  if (loading || !user) return null;
  if (pathname === "/") return <DashboardInitialData />;
  if (pathname === "/shifts") return <ShiftsInitialData />;
  return null;
}
