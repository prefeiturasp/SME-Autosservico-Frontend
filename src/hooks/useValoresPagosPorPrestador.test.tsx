import React from "react";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useValoresPagosPorPrestador } from "./useValoresPagosPorPrestador";
import {
  LIMPEZA_METRICAS_FIXTURE,
  mockFetchLimpeza,
} from "./_helpers/limpezaMetricas.fixture";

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
  mockFetchLimpeza();
});

describe("useValoresPagosPorPrestador", () => {
  it("não dispara fetch quando systemName é vazio", async () => {
    const wrapper = createWrapper();
    const { result } = renderHook(() => useValoresPagosPorPrestador({ systemName: "" }), {
      wrapper,
    });

    await waitFor(() => expect(result.current.isFetching).toBe(false));
    expect(result.current.data).toBeUndefined();
  });

  it("retorna os valores pagos por prestador vindos do BFF", async () => {
    const wrapper = createWrapper();
    const { result } = renderHook(
      () => useValoresPagosPorPrestador({ systemName: "Limpeza" }),
      { wrapper },
    );

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data).toEqual(
      LIMPEZA_METRICAS_FIXTURE.valoresPagosPorPrestador,
    );
  });
});
