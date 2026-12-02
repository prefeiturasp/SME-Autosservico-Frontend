import { fetchMetricasSigla } from "@/actions/_helpers/siglaMetricas";
import { criarRotaMetrica } from "@/actions/_helpers/rotaMetricaPorPeriodo";

export const runtime = "nodejs";
export const revalidate = 0;

export const GET = criarRotaMetrica(
  () => undefined,
  fetchMetricasSigla,
  "Erro ao consultar métricas do SIGLA",
);
