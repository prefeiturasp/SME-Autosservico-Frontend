import type { MetricTrend } from "@/types/metric";
import type {
  ConectaFormacaoFiltros,
  ConectaFormacaoPeriodo,
} from "@/types/conectaFormacao";

type OpcaoDePeriodo = {
  value: ConectaFormacaoPeriodo;
  label: string;
  meses: number;
  anterior: string;
};

// Períodos predefinidos: meses cheios terminando no mês corrente.
export const PERIODOS: ReadonlyArray<OpcaoDePeriodo> = [
  { value: "mensal", label: "Mensal", meses: 1, anterior: "mês anterior" },
  {
    value: "trimestral",
    label: "Trimestral",
    meses: 3,
    anterior: "trimestre anterior",
  },
  {
    value: "semestral",
    label: "Semestral",
    meses: 6,
    anterior: "semestre anterior",
  },
  { value: "anual", label: "Anual", meses: 12, anterior: "ano anterior" },
];

const opcao = (periodo: ConectaFormacaoPeriodo) =>
  PERIODOS.find((item) => item.value === periodo) ?? PERIODOS[0];

// Date.UTC normaliza mês negativo ou acima de 11 (vira o ano sozinho).
const primeiroDia = (ano: number, mes: number) =>
  new Date(Date.UTC(ano, mes, 1)).toISOString().slice(0, 10);

/**
 * Janela [inicio, fim) do período predefinido, com o fim exclusivo que o
 * contrato pede. Mensal devolve null: sem datas o Backend resolve o mês
 * corrente, que é a combinação que o BFF mantém aquecida.
 */
export function janelaDoPeriodo(
  periodo: ConectaFormacaoPeriodo,
  hoje: Date,
): { inicio: string; fim: string } | null {
  const { meses } = opcao(periodo);
  if (meses === 1) return null;
  const ano = hoje.getFullYear();
  const mes = hoje.getMonth();
  return {
    inicio: primeiroDia(ano, mes - meses + 1),
    fim: primeiroDia(ano, mes + 1),
  };
}

/** O contrato usa data final exclusiva: a tela envia o dia seguinte. */
export function diaSeguinte(data: string): string {
  const dia = new Date(`${data}T00:00:00Z`);
  dia.setUTCDate(dia.getUTCDate() + 1);
  return dia.toISOString().slice(0, 10);
}

/** Nome do período de comparação, para os textos dos cards. */
export function referenciaDoPeriodo({
  modo,
  periodo,
}: Pick<ConectaFormacaoFiltros, "modo" | "periodo">): string {
  return modo === "intervalo" ? "período anterior" : opcao(periodo).anterior;
}

export function percentual(parte: number, total: number): number {
  return total > 0 ? (parte / total) * 100 : 0;
}

const formatoPercentual = new Intl.NumberFormat("pt-BR", {
  maximumFractionDigits: 2,
});

export const formatarPercentual = (valor: number) =>
  `${formatoPercentual.format(valor)}%`;

/** Selo de variação do período contra o período anterior. */
export function variacao(
  atual: number,
  anterior: number,
  referencia: string,
): { trend: MetricTrend; trendLabel: string } {
  if (atual === anterior) {
    return { trend: "on-average", trendLabel: `Igual ao ${referencia}` };
  }
  // Sem base não há percentual: só informa que o período anterior foi zero.
  if (anterior === 0) {
    return { trend: "above", trendLabel: `Sem registros no ${referencia}` };
  }
  const acima = atual > anterior;
  const diferenca = formatarPercentual(
    (Math.abs(atual - anterior) / anterior) * 100,
  );
  return {
    trend: acima ? "above" : "below",
    trendLabel: `${diferenca} ${acima ? "acima" : "abaixo"} em relação ao ${referencia}`,
  };
}
