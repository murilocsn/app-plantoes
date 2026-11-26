import { QueryClient } from "@tanstack/react-query";
import { afterEach, describe, expect, it, vi } from "vitest";

const dashboardOverview = vi.fn(async (filters?: { month?: string }) => ({ month: filters?.month }));
vi.mock("./domain-api", () => ({
  domainApi: { bootstrap: vi.fn(), receivables: vi.fn(), dashboardOverview },
}));

const { dashboardMonthParam, dashboardOverviewKey, dashboardQueryOptions } = await import("./query-options");

afterEach(() => dashboardOverview.mockClear());

describe("opções de consulta do painel", () => {
  it("formata o mês como MM-AAAA com zero à esquerda", () => {
    expect(dashboardMonthParam(new Date(2026, 0, 31))).toBe("01-2026");
    expect(dashboardMonthParam(new Date(2026, 8, 1))).toBe("09-2026");
    expect(dashboardMonthParam(new Date(2026, 11, 31, 23, 59))).toBe("12-2026");
  });

  it("gera a mesma chave para o pré-carregamento e para a página no mesmo mês", () => {
    const prefetch = dashboardQueryOptions(dashboardMonthParam(new Date(2026, 10, 26, 8)));
    const page = dashboardQueryOptions(dashboardMonthParam(new Date(2026, 10, 1)));
    expect(prefetch.queryKey).toEqual(page.queryKey);
    expect(prefetch.queryKey).toEqual(["dashboard-overview", "11-2026"]);
  });

  it("reutiliza o cache pré-carregado e repassa o mês para a API", async () => {
    const client = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity, retry: false } } });
    await client.prefetchQuery(dashboardQueryOptions("11-2026"));
    await client.fetchQuery(dashboardQueryOptions("11-2026"));
    expect(dashboardOverview).toHaveBeenCalledTimes(1);
    expect(dashboardOverview).toHaveBeenCalledWith({ month: "11-2026" });
  });

  it("invalida todos os meses em cache pelo prefixo da chave", async () => {
    const client = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity, retry: false } } });
    await client.prefetchQuery(dashboardQueryOptions("10-2026"));
    await client.prefetchQuery(dashboardQueryOptions("11-2026"));
    await client.invalidateQueries({ queryKey: dashboardOverviewKey, refetchType: "none" });
    const states = client.getQueryCache().findAll({ queryKey: dashboardOverviewKey }).map((query) => query.state.isInvalidated);
    expect(states).toEqual([true, true]);
  });
});
