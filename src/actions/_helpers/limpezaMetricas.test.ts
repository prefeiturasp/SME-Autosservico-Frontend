import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/bff.server", () => ({ bffGet: vi.fn() }));

import { bffGet } from "@/lib/bff.server";
import { fetchMetricasLimpeza } from "./limpezaMetricas";

const mockBffGet = vi.mocked(bffGet);

// Contrato do BFF no formato do serializer do Backend.
const CONTRATO = {
  atualizado_em: "2026-12-03T12:00:00.000000+00:00",
  fechamentos: {
    total: 620,
    automatico_atendido: 410,
    automatico_nao_atendido: 55,
    fiscal_atendido: 130,
    fiscal_nao_atendido: 25,
  },
  ocorrencias_por_prestador: [
    { prestador: "Prestador 1", ocorrencias: 42 },
    { prestador: "Prestador 2", ocorrencias: 32 },
  ],
  valores_pagos_no_mes: {
    ano: 2026,
    mes: 10,
    por_prestador: [
      { prestador: "Prestador 1", valor: "4350.00" },
      { prestador: "Prestador 2", valor: "3350.75" },
    ],
  },
  contratos: [
    { termo: "TC 001/2025", prestador: "Prestador 1", vigencia: "2027-03-31" },
    { termo: "TC 002/2025", prestador: "Prestador 2", vigencia: null },
  ],
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe("fetchMetricasLimpeza", () => {
  it("converte o contrato do BFF para o formato dos cards", async () => {
    mockBffGet.mockResolvedValueOnce(CONTRATO);

    const r = await fetchMetricasLimpeza();

    expect(mockBffGet).toHaveBeenCalledWith("/api/v1/limpeza/metricas/");
    expect(r).toEqual({
      fechamentos: {
        total: 620,
        automaticoAtendido: 410,
        automaticoNaoAtendido: 55,
        fiscalAtendido: 130,
        fiscalNaoAtendido: 25,
      },
      ocorrenciasPorPrestador: [
        { label: "Prestador 1", value: 42 },
        { label: "Prestador 2", value: 32 },
      ],
      valoresPagosPorPrestador: [
        { label: "Prestador 1", value: 4350 },
        { label: "Prestador 2", value: 3350.75 },
      ],
      contratos: [
        {
          termoContrato: "TC 001/2025",
          prestador: "Prestador 1",
          vigencia: "até 03/2027",
        },
        {
          termoContrato: "TC 002/2025",
          prestador: "Prestador 2",
          vigencia: "Sem vigência",
        },
      ],
    });
  });

  it("devolve listas vazias quando ainda não há valores pagos no mês", async () => {
    mockBffGet.mockResolvedValueOnce({
      ...CONTRATO,
      valores_pagos_no_mes: { ano: null, mes: null, por_prestador: [] },
    });

    const r = await fetchMetricasLimpeza();

    expect(r.valoresPagosPorPrestador).toEqual([]);
  });

  it("lança quando o BFF ainda não tem as métricas (cache frio)", async () => {
    mockBffGet.mockResolvedValueOnce({
      atualizado_em: null,
      fechamentos: null,
      ocorrencias_por_prestador: null,
      valores_pagos_no_mes: null,
      contratos: null,
    });

    await expect(fetchMetricasLimpeza()).rejects.toThrow(
      "Métricas do Limpeza ainda indisponíveis",
    );
  });
});
