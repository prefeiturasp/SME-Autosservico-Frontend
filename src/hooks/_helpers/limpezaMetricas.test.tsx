import React from "react";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useLimpezaMetricasQuery } from "./limpezaMetricas";
import { mockFetchLimpeza } from "./limpezaMetricas.fixture";
import type { LimpezaMetricasResponse } from "@/types/limpezaMetricas";

const createWrapper = () => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity } },
  });
  const Wrapper = ({ children }: { readonly children: React.ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  Wrapper.displayName = "QueryClientTestWrapper";
  return Wrapper;
};

const fechamentos = (data: LimpezaMetricasResponse) => data.fechamentos;
const contratos = (data: LimpezaMetricasResponse) => data.contratos;

beforeEach(() => {
  vi.restoreAllMocks();
});

describe("useLimpezaMetricasQuery", () => {
  it("faz uma só requisição para os cards da seção", async () => {
    const fetchSpy = mockFetchLimpeza();
    const wrapper = createWrapper();

    const { result } = renderHook(
      () => ({
        fechamentos: useLimpezaMetricasQuery("Limpeza", fechamentos),
        contratos: useLimpezaMetricasQuery("Limpeza", contratos),
      }),
      { wrapper },
    );

    await waitFor(() => expect(result.current.contratos.isSuccess).toBe(true));
    expect(result.current.fechamentos.data?.total).toBe(620);
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(fetchSpy).toHaveBeenCalledWith("/api/limpeza/metricas");
  });

  it("não entrega dado quando a rota falha (cache frio no BFF)", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation(
      async () => new Response("{}", { status: 500 }),
    );
    const { result } = renderHook(
      () => useLimpezaMetricasQuery("Limpeza", contratos),
      { wrapper: createWrapper() },
    );

    await waitFor(() => expect(result.current.failureCount).toBeGreaterThan(0));
    expect(result.current.data).toBeUndefined();
    expect(result.current.isSuccess).toBe(false);
  });
});
