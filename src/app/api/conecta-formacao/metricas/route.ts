import { fetchMetricasConectaFormacao } from "@/actions/_helpers/conectaFormacaoMetricas";
import { criarRotaMetrica } from "@/actions/_helpers/rotaMetricaPorPeriodo";

export const runtime = "nodejs";
export const revalidate = 0;

export const GET = criarRotaMetrica(
  (searchParams) => searchParams,
  fetchMetricasConectaFormacao,
  "Erro ao consultar métricas do Conecta Formação",
);
