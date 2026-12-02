import { vi } from "vitest";
import type { SiglaMetricasResponse } from "@/types/siglaMetricas";

// Contrato já convertido pela rota /api/sigla/metricas, para os testes dos
// hooks simularem o fetch.
export const SIGLA_METRICAS_FIXTURE: SiglaMetricasResponse = {
  convocacaoStatusGeral: {
    items: [
      { label: "Criadas", value: 49, variant: "neutral" },
      { label: "Em andamento", value: 24, variant: "warning" },
      { label: "Finalizadas", value: 2, variant: "success" },
    ],
  },
  candidatosStatusGeral: {
    items: [
      { label: "Candidatos habilitados", value: 13177, variant: "neutral" },
      { label: "Candidatos autorizados", value: 998, variant: "neutral" },
    ],
  },
  fluxoDeVagas: {
    items: [
      { label: "Vagas importadas", value: 4924, variant: "neutral" },
      { label: "Vagas preenchidas", value: 104, variant: "success" },
    ],
  },
  escolhasStatusGeral: {
    items: [{ label: "Escolhas realizadas", value: 126, variant: "success" }],
  },
  percentualVagasPreenchidas: { items: [], progressPercentage: 2.5 },
  convocacoesPorConcurso: [{ label: "PROF ENS FUND II", value: 4 }],
  convocacoesPorCargo: [{ label: "PROF ENS FUND II", value: 4 }],
  convocacoesPorAno: [{ label: "2026", value: 786 }],
  escolhasPorDre: [
    { label: "Butantã", value: 31 },
    { label: "Penha", value: 12 },
  ],
  relatoriosGerados: {
    items: [{ label: "Laudas de Vagas", value: 52, variant: "neutral" }],
  },
  relatoriosTotais: {
    items: [
      { label: "Total de relatórios gerados", value: 310, variant: "neutral" },
    ],
  },
};

export function mockFetchSigla(
  dados: SiglaMetricasResponse = SIGLA_METRICAS_FIXTURE,
) {
  return vi
    .spyOn(globalThis, "fetch")
    .mockImplementation(async () => new Response(JSON.stringify(dados)));
}
