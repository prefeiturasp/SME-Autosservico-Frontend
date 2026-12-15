import { fetchMetricasLimpeza } from "@/actions/_helpers/limpezaMetricas";
import { criarRotaMetrica } from "@/actions/_helpers/rotaMetricaPorPeriodo";

export const runtime = "nodejs";
export const revalidate = 0;

export const GET = criarRotaMetrica(
  () => undefined,
  fetchMetricasLimpeza,
  "Erro ao consultar métricas do Limpeza",
);
