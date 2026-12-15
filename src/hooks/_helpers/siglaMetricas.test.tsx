import React from "react";
import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useSiglaMetricasQuery } from "./siglaMetricas";
import { mockFetchSigla } from "./siglaMetricas.fixture";
import type { SiglaMetricasResponse } from "@/types/siglaMetricas";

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

const convocacao = (data: SiglaMetricasResponse) => data.convocacaoStatusGeral;
const dres = (data: SiglaMetricasResponse) => data.escolhasPorDre;

beforeEach(() => {
  vi.restoreAllMocks();
});

describe("useSiglaMetricasQuery", () => {
  it("faz uma só requisição para os cards da aba", async () => {
    const fetchSpy = mockFetchSigla();
    const wrapper = createWrapper();

    const { result } = renderHook(
      () => ({
        convocacao: useSiglaMetricasQuery("Sigla", convocacao),
        dres: useSiglaMetricasQuery("Sigla", dres),
      }),
      { wrapper },
    );

    await waitFor(() => expect(result.current.dres.isSuccess).toBe(true));
    expect(result.current.convocacao.data?.items).toHaveLength(3);
    expect(result.current.dres.data?.[0]).toEqual({ label: "Butantã", value: 31 });
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(fetchSpy).toHaveBeenCalledWith("/api/sigla/metricas");
  });

  it("não entrega dado quando a rota falha (cache frio no BFF)", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation(
      async () => new Response("{}", { status: 500 }),
    );
    const { result } = renderHook(() => useSiglaMetricasQuery("Sigla", dres), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.failureCount).toBeGreaterThan(0));
    expect(result.current.data).toBeUndefined();
    expect(result.current.isSuccess).toBe(false);
  });
});
