import React from "react";
import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useFluxoDeVagas } from "./useFluxoDeVagas";
import {
  SIGLA_METRICAS_FIXTURE,
  mockFetchSigla,
} from "./_helpers/siglaMetricas.fixture";

const createWrapper = () => {
  const Wrapper = ({ children }: { readonly children: React.ReactNode }) => {
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false, gcTime: Infinity } },
    });
    return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  };
  Wrapper.displayName = "QueryClientTestWrapper";
  return Wrapper;
};

beforeEach(() => {
  vi.restoreAllMocks();
  mockFetchSigla();
});

describe("useFluxoDeVagas", () => {
  it("não dispara fetch quando systemName é vazio", async () => {
    const { result } = renderHook(() => useFluxoDeVagas({ systemName: "" }), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isFetching).toBe(false));
    expect(result.current.data).toBeUndefined();
  });

  it("retorna o fluxo de vagas vindo do BFF", async () => {
    const { result } = renderHook(() => useFluxoDeVagas({ systemName: "Sigla" }), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(SIGLA_METRICAS_FIXTURE.fluxoDeVagas);
  });
});
