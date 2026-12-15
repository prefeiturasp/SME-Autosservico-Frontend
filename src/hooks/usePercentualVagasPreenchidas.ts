import type { ProgressStatsResponse } from "@/types/metricas";
import { useSiglaMetricasQuery } from "./_helpers/siglaMetricas";

type Options = {
  systemName: string;
};

export function usePercentualVagasPreenchidas({ systemName }: Options) {
  return useSiglaMetricasQuery(
    systemName,
    (data): ProgressStatsResponse => data.percentualVagasPreenchidas,
  );
}
