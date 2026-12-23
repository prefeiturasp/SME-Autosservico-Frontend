import type { DreOption } from "@/types/dreOption";
import type { SigEscolaFiltroModo } from "@/types/sigEscolaFiltros";

export type ConectaFormacaoPeriodo =
  | "mensal"
  | "trimestral"
  | "semestral"
  | "anual";

export type ConectaFormacaoFiltros = {
  modo: SigEscolaFiltroModo;
  periodo: ConectaFormacaoPeriodo;
  // Intervalo como a pessoa escolhe: as duas datas fazem parte dele.
  dataInicio: string;
  dataFim: string;
  dre: string;
};

export type ConectaFormacaoSituacao = {
  descricao: string;
  quantidade: number;
};

// Totais do período filtrado, do período anterior e de todo o histórico; a
// lista por situação é a do período, já da maior para a menor.
export type ConectaFormacaoBloco = {
  periodo: number;
  periodoAnterior: number;
  historico: number;
  porSituacao: ConectaFormacaoSituacao[];
};

export type ConectaFormacaoIndicador = "propostas" | "inscricoes";

export type ConectaFormacaoMetricasResponse = {
  dres: DreOption[];
  usuarios: { acessaram30Dias: number; cadastrados: number };
  propostas: ConectaFormacaoBloco;
  inscricoes: ConectaFormacaoBloco;
};
