import { useQuery } from "@tanstack/react-query";
import { gipeRetryDelay } from "./gipeMetricas";
import type { SiglaMetricasResponse } from "@/types/siglaMetricas";

const ROTA = "/api/sigla/metricas";

const TENTATIVAS = 6;

export function useSiglaMetricasQuery<T>(
  systemName: string,
  select: (data: SiglaMetricasResponse) => T,
) {
  return useQuery<SiglaMetricasResponse, Error, T>({
    queryKey: ["sigla-metricas", systemName],
    enabled: !!systemName,
    refetchOnWindowFocus: false,
    retry: TENTATIVAS,
    retryDelay: gipeRetryDelay,
    select,
    queryFn: async () => {
      const res = await fetch(ROTA);
      if (!res.ok) {
        throw new Error("Falha ao buscar métricas do SIGLA");
      }
      return res.json();
    },
  });
}
