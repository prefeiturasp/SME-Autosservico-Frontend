import { vi } from "vitest";
import type { LimpezaMetricasResponse } from "@/types/limpezaMetricas";

// Contrato já convertido pela rota /api/limpeza/metricas, para os testes dos
// hooks simularem o fetch. Sete linhas por lista para cobrir o "Ver mais".
const PRESTADORES = [
  "Prestador 1",
  "Prestador 2",
  "Prestador 3",
  "Prestador 4",
  "Prestador 5",
  "Prestador 6",
  "Prestador 7",
];

export const LIMPEZA_METRICAS_FIXTURE: LimpezaMetricasResponse = {
  fechamentos: {
    total: 620,
    automaticoAtendido: 410,
    automaticoNaoAtendido: 55,
    fiscalAtendido: 130,
    fiscalNaoAtendido: 25,
  },
  ocorrenciasPorPrestador: [42, 32, 28, 25, 19, 14, 9].map((value, i) => ({
    label: PRESTADORES[i],
    value,
  })),
  valoresPagosPorPrestador: [4350, 3350, 3000, 2890, 1000, 820.5, 540].map(
    (value, i) => ({ label: PRESTADORES[i], value }),
  ),
  contratos: [
    "até 03/2027",
    "até 11/2026",
    "até 07/2027",
    "até 02/2028",
    "até 07/2027",
    "até 09/2026",
    "Sem vigência",
  ].map((vigencia, i) => ({
    termoContrato: `TC ${String(i + 1).padStart(3, "0")}/2025`,
    prestador: PRESTADORES[i],
    vigencia,
  })),
};

export function mockFetchLimpeza(
  dados: LimpezaMetricasResponse = LIMPEZA_METRICAS_FIXTURE,
) {
  return vi
    .spyOn(globalThis, "fetch")
    .mockImplementation(async () => new Response(JSON.stringify(dados)));
}
