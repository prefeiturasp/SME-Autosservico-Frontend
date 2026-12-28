import React from "react";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ConectaFormacaoFiltros } from "@/types/conectaFormacao";
import {
  conectaFormacaoQueryString,
  useConectaFormacaoDres,
  useConectaFormacaoMetricas,
} from "./conectaFormacaoMetricasQuery";

const BASE: ConectaFormacaoFiltros = {
  modo: "periodo",
  periodo: "mensal",
  dataInicio: "2026-05-01",
  dataFim: "2026-05-31",
  dre: "all",
};

const HOJE = new Date(2026, 11, 23);
const DRES = [{ value: "108100", label: "DRE Butantã" }];
const DADOS = { dres: DRES, usuarios: { acessaram30Dias: 1, cadastrados: 2 } };

const ok = (dados: unknown) =>
  ({ ok: true, json: async () => dados }) as unknown as Response;
const falha = () => ({ ok: false }) as unknown as Response;

const criarWrapper = () => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity } },
  });
  const Wrapper = ({ children }: { readonly children: React.ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  return Wrapper;
};

beforeEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe("conectaFormacaoQueryString", () => {
  it.each([
    ["mensal não envia datas (mês corrente)", BASE, ""],
    [
      "trimestral envia os três meses até o corrente",
      { ...BASE, periodo: "trimestral" as const },
      "data_inicio=2026-10-01&data_fim=2027-01-01",
    ],
    [
      "data personalizada envia o dia seguinte como fim",
      { ...BASE, modo: "intervalo" as const },
      "data_inicio=2026-05-01&data_fim=2026-06-01",
    ],
    ["DRE", { ...BASE, dre: "108100" }, "dre=108100"],
  ])("%s", (_nome, filtros, esperado) => {
    expect(conectaFormacaoQueryString(filtros, HOJE)).toBe(esperado);
  });
});

describe("useConectaFormacaoMetricas", () => {
  it("faz uma só requisição para vários hooks com os mesmos filtros", async () => {
    const fetchSpy = vi.spyOn(global, "fetch").mockResolvedValue(ok(DADOS));
    const opcoes = {
      systemName: "Conecta Formação",
      filtros: { ...BASE, dre: "108100" },
    };

    const { result } = renderHook(
      () => ({
        usuarios: useConectaFormacaoMetricas(opcoes, (d) => d.usuarios),
        dres: useConectaFormacaoMetricas(opcoes, (d) => d.dres),
      }),
      { wrapper: criarWrapper() },
    );

    await waitFor(() => expect(result.current.dres.isSuccess).toBe(true));
    expect(result.current.usuarios.data).toEqual(DADOS.usuarios);
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(fetchSpy).toHaveBeenCalledWith(
      "/api/conecta-formacao/metricas?dre=108100",
    );
  });

  it("consulta a rota sem query no cenário padrão", async () => {
    const fetchSpy = vi.spyOn(global, "fetch").mockResolvedValue(ok(DADOS));
    const { result } = renderHook(
      () =>
        useConectaFormacaoMetricas(
          { systemName: "Conecta Formação", filtros: BASE },
          (d) => d.dres,
        ),
      { wrapper: criarWrapper() },
    );
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(fetchSpy).toHaveBeenCalledWith("/api/conecta-formacao/metricas");
  });

  it.each([
    ["sem sistema", "", BASE],
    [
      "data final vazia",
      "Conecta Formação",
      { ...BASE, modo: "intervalo" as const, dataFim: "" },
    ],
    [
      "datas invertidas",
      "Conecta Formação",
      { ...BASE, modo: "intervalo" as const, dataFim: "2026-04-30" },
    ],
  ])("não consulta com %s", (_nome, systemName, filtros) => {
    const fetchSpy = vi.spyOn(global, "fetch").mockResolvedValue(ok(DADOS));
    renderHook(
      () => useConectaFormacaoMetricas({ systemName, filtros }, (d) => d.dres),
      { wrapper: criarWrapper() },
    );
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("consulta quando o intervalo é de um dia só", async () => {
    const fetchSpy = vi.spyOn(global, "fetch").mockResolvedValue(ok(DADOS));
    const filtros = {
      ...BASE,
      modo: "intervalo" as const,
      dataFim: "2026-05-01",
    };
    const { result } = renderHook(
      () =>
        useConectaFormacaoMetricas(
          { systemName: "Conecta Formação", filtros },
          (d) => d.dres,
        ),
      { wrapper: criarWrapper() },
    );
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(fetchSpy).toHaveBeenCalledWith(
      "/api/conecta-formacao/metricas?data_inicio=2026-05-01&data_fim=2026-05-02",
    );
  });

  it("tenta de novo enquanto a rota falha (cache frio) e depois entrega", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const fetchSpy = vi
      .spyOn(global, "fetch")
      .mockResolvedValueOnce(falha())
      .mockResolvedValue(ok(DADOS));
    const { result } = renderHook(
      () =>
        useConectaFormacaoMetricas(
          { systemName: "Conecta Formação", filtros: BASE },
          (d) => d.dres,
        ),
      { wrapper: criarWrapper() },
    );
    await waitFor(() => expect(fetchSpy).toHaveBeenCalledTimes(1));
    await vi.advanceTimersByTimeAsync(1000);
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(fetchSpy).toHaveBeenCalledTimes(2);
  });
});

describe("useConectaFormacaoDres", () => {
  it("mantém as últimas DREs quando a combinação nova falha", async () => {
    const fetchSpy = vi.spyOn(global, "fetch").mockResolvedValueOnce(ok(DADOS));
    const { result, rerender } = renderHook(
      ({ dre }: { dre: string }) =>
        useConectaFormacaoDres({
          systemName: "Conecta Formação",
          filtros: { ...BASE, dre },
          tentativas: 0,
        }),
      { wrapper: criarWrapper(), initialProps: { dre: "all" } },
    );
    await waitFor(() => expect(result.current).toEqual(DRES));

    fetchSpy.mockResolvedValue(falha());
    rerender({ dre: "108100" });
    await waitFor(() => expect(fetchSpy).toHaveBeenCalledTimes(2));
    await waitFor(() => expect(result.current).toEqual(DRES));
  });
});
