import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { domainApi } from "../lib/domain-api";
import {
  bootstrapQueryOptions,
  dashboardOverviewKey,
  dashboardQueryOptions,
  receivablesQueryOptions,
} from "../lib/query-options";

const expensesKey = ["expenses"];

export function useExpenses() {
  return useQuery({
    queryKey: expensesKey,
    queryFn: domainApi.expenses,
    refetchOnMount: "always",
    refetchOnWindowFocus: "always",
  });
}

export function useBootstrap() {
  return useQuery(bootstrapQueryOptions);
}

export function useDashboardOverview(month: string) {
  return useQuery(dashboardQueryOptions(month));
}

export function useReceivables() {
  return useQuery(receivablesQueryOptions);
}

export function useRefreshBootstrap() {
  const queryClient = useQueryClient();

  return async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: bootstrapQueryOptions.queryKey }),
      queryClient.invalidateQueries({ queryKey: dashboardOverviewKey }),
      queryClient.invalidateQueries({ queryKey: receivablesQueryOptions.queryKey }),
      queryClient.invalidateQueries({ queryKey: expensesKey }),
    ]);
  };
}

export function useAppMutation<TInput>(
  action: (input: TInput) => Promise<unknown>,
  options?: {
    onSuccess?: () => void;
    onError?: (error: Error) => void;
  },
) {
  const refresh = useRefreshBootstrap();

  return useMutation({
    mutationFn: action,
    onSuccess: () => {
      void refresh();
      options?.onSuccess?.();
    },
    onError: (error) => {
      options?.onError?.(
        error instanceof Error ? error : new Error("Falha ao concluir a operacao."),
      );
    },
  });
}
