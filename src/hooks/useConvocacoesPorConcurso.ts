import type { TableRow } from "@/types/metricas";
import { useSiglaMetricasQuery } from "./_helpers/siglaMetricas";

type Options = {
  systemName: string;
};

export function useConvocacoesPorConcurso({ systemName }: Options) {
  return useSiglaMetricasQuery(
    systemName,
    (data): TableRow[] => data.convocacoesPorConcurso,
  );
}
