import type {
    ProgressStatsResponse,
    StatsCardResponse,
    TableRow,
} from "@/types/metricas";

export type SiglaMetricasResponse = {
    convocacaoStatusGeral: StatsCardResponse;
    candidatosStatusGeral: StatsCardResponse;
    fluxoDeVagas: StatsCardResponse;
    escolhasStatusGeral: StatsCardResponse;
    percentualVagasPreenchidas: ProgressStatsResponse;
    convocacoesPorConcurso: TableRow[];
    convocacoesPorCargo: TableRow[];
    convocacoesPorAno: TableRow[];
    escolhasPorDre: TableRow[];
    relatoriosGerados: StatsCardResponse;
    relatoriosTotais: StatsCardResponse;
};
