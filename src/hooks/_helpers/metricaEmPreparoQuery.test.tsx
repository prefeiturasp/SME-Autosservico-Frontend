import React from "react";
import { renderHook } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MetricaEmPreparoError } from "@/lib/metricaEmPreparo";
import {
  INTERVALO_EM_PREPARO_MS,
  TENTATIVAS_EM_PREPARO,
  buscarMetrica,
  useRetentativaEmPreparo,
} from "./metricaEmPreparoQuery";

const wrapperCom = (retry?: unknown) => {
  const client = new QueryClient(
    retry === undefined
      ? undefined
      : { defaultOptions: { queries: { retry: retry as never } } },
  );
  const Wrapper = ({ children }: { readonly children: React.ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  Wrapper.displayName = "QueryClientTestWrapper";
  return Wrapper;
};

const retentativa = (retry?: unknown) =>
  renderHook(() => useRetentativaEmPreparo(), { wrapper: wrapperCom(retry) })
    .result.current;

beforeEach(() => {
  vi.restoreAllMocks();
});

describe("buscarMetrica", () => {
  it("devolve o JSON da rota", async () => {
    vi.spyOn(global, "fetch").mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ valor: 1 }),
    } as unknown as Response);

    expect(await buscarMetrica("/api/x", "falhou")).toEqual({ valor: 1 });
  });

  it("202 vira MetricaEmPreparoError", async () => {
    vi.spyOn(global, "fetch").mockResolvedValue({
      ok: true,
      status: 202,
    } as unknown as Response);

    await expect(buscarMetrica("/api/x", "falhou")).rejects.toBeInstanceOf(
      MetricaEmPreparoError,
    );
  });

  it("erro HTTP vira erro com a mensagem", async () => {
    vi.spyOn(global, "fetch").mockResolvedValue({
      ok: false,
      status: 500,
    } as unknown as Response);

    await expect(buscarMetrica("/api/x", "falhou")).rejects.toThrow("falhou");
  });
});

describe("useRetentativaEmPreparo", () => {
  const emPreparo = new MetricaEmPreparoError();
  const outro = new Error("x");

  it("em preparo tenta a cada 5 s até o limite", () => {
    const { retry, retryDelay } = retentativa(false);

    expect(retry(TENTATIVAS_EM_PREPARO - 1, emPreparo)).toBe(true);
    expect(retry(TENTATIVAS_EM_PREPARO, emPreparo)).toBe(false);
    expect(retryDelay(1, emPreparo)).toBe(INTERVALO_EM_PREPARO_MS);
  });

  it("os demais erros seguem o retry do QueryClient", () => {
    expect(retentativa(false).retry(0, outro)).toBe(false);
    expect(retentativa(true).retry(10, outro)).toBe(true);
    expect(retentativa(1).retry(1, outro)).toBe(false);
    expect(retentativa(() => true).retry(9, outro)).toBe(true);
  });

  it("sem retry configurado usa 3 tentativas e backoff", () => {
    const { retry, retryDelay } = retentativa();

    expect(retry(2, outro)).toBe(true);
    expect(retry(3, outro)).toBe(false);
    expect(retryDelay(1, outro)).toBe(2000);
    expect(retryDelay(10, outro)).toBe(30_000);
  });
});
