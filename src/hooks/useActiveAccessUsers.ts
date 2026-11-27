import { useQuery } from "@tanstack/react-query";
import type { ActiveAccessUsersResponse } from "@/types/metricas";
import {
  buscarMetrica,
  useRetentativaEmPreparo,
} from "./_helpers/metricaEmPreparoQuery";

type Options = {
  systemName: string;
};

// Sistemas já integrados ao banco; os demais seguem em mock.
const ROTAS_REAIS: Record<string, string> = {
  SigPAE: "/api/sigpae/usuarios/acesso-ativo",
  SGP: "/api/sgp/usuarios/acesso-ativo",
  "Serap Estudantes": "/api/serap/usuarios/acesso-ativo",
  SigEscola: "/api/sigescola/usuarios/acesso-ativo",
  GIPE: "/api/gipe/usuarios/acesso-ativo",
};

const MOCK_RESPONSE: ActiveAccessUsersResponse = {
  activeCount: 8398,
  trend: "above",
  trendLabel: "453 novos nos últimos 30 dias",
};

export function useActiveAccessUsers({ systemName }: Options) {
  const retentativa = useRetentativaEmPreparo();
  return useQuery<ActiveAccessUsersResponse>({
    queryKey: ["active-access-users", systemName],
    enabled: !!systemName,
    refetchOnWindowFocus: false,
    ...retentativa,
    queryFn: async () => {
      const rota = ROTAS_REAIS[systemName];
      if (!rota) {
        return MOCK_RESPONSE;
      }
      return buscarMetrica<ActiveAccessUsersResponse>(
        rota,
        "Falha ao buscar usuários com acesso ativo",
      );
    },
  });
}
