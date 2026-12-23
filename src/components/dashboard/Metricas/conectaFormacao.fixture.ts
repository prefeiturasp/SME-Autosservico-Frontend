import type {
  ConectaFormacaoFiltros,
  ConectaFormacaoMetricasResponse,
} from "@/types/conectaFormacao";

export const FILTROS_BASE: ConectaFormacaoFiltros = {
  modo: "periodo",
  periodo: "mensal",
  dataInicio: "2026-05-01",
  dataFim: "2026-05-31",
  dre: "all",
};

// Números do protótipo.
export const METRICAS: ConectaFormacaoMetricasResponse = {
  dres: [{ value: "108200", label: "DRE Campo Limpo" }],
  usuarios: { acessaram30Dias: 11082, cadastrados: 99932 },
  propostas: {
    periodo: 35,
    periodoAnterior: 45,
    historico: 711,
    porSituacao: [
      { descricao: "Publicada", quantidade: 30 },
      { descricao: "Aprovada", quantidade: 5 },
      { descricao: "Recusada", quantidade: 0 },
    ],
  },
  inscricoes: {
    periodo: 17236,
    periodoAnterior: 20306,
    historico: 361467,
    porSituacao: [
      { descricao: "Confirmada", quantidade: 11410 },
      { descricao: "Enviada", quantidade: 5585 },
      { descricao: "Transferida", quantidade: 241 },
    ],
  },
};
