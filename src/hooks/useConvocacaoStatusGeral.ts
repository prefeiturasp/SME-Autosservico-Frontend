import type { StatsCardResponse } from "@/types/metricas";
import { useSiglaMetricasQuery } from "./_helpers/siglaMetricas";

type Options = {
  systemName: string;
};

export function useConvocacaoStatusGeral({ systemName }: Options) {
  return useSiglaMetricasQuery(
    systemName,
    (data): StatsCardResponse => data.convocacaoStatusGeral,
  );
}
