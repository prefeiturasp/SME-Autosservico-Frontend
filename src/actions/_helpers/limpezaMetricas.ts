import "server-only";
import { bffGet } from "@/lib/bff.server";
import type { LimpezaMetricasResponse } from "@/types/limpezaMetricas";

// Contrato do BFF (espelha o serializer do Backend). Com o cache frio vem o
// mesmo formato com atualizado_em e os blocos null; obterMetricas barra esse
// caso, então quem recebe o contrato sempre tem os blocos preenchidos.
type Contrato = {
  atualizado_em: string | null;
  fechamentos: {
    total: number;
    automatico_atendido: number;
    automatico_nao_atendido: number;
    fiscal_atendido: number;
    fiscal_nao_atendido: number;
  };
  ocorrencias_por_prestador: { prestador: string; ocorrencias: number }[];
  valores_pagos_no_mes: {
    ano: number | null;
    mes: number | null;
    por_prestador: { prestador: string; valor: string }[];
  };
  contratos: { termo: string; prestador: string; vigencia: string | null }[];
};

const CAMINHO_METRICAS = "/api/v1/limpeza/metricas/";

/**
 * Busca o contrato no BFF. Com o cache frio, o BFF devolve o fallback
 * (atualizado_em null) e calcula em background: aqui isso vira erro, a rota
 * responde 500 e o retry do TanStack Query pergunta de novo.
 */
async function obterMetricas(): Promise<Contrato> {
  const contrato = await bffGet<Contrato>(CAMINHO_METRICAS);
  if (contrato.atualizado_em === null) {
    throw new Error("Métricas do Limpeza ainda indisponíveis");
  }
  return contrato;
}

/** Fim da vigência no formato do card ("2027-03-31" vira "até 03/2027"). */
function formatarVigencia(vigencia: string | null): string {
  if (!vigencia) return "Sem vigência";
  const [ano, mes] = vigencia.split("-");
  return `até ${mes}/${ano}`;
}

/** Os cards da aba Métricas do Limpeza. */
export async function fetchMetricasLimpeza(): Promise<LimpezaMetricasResponse> {
  const {
    fechamentos,
    ocorrencias_por_prestador: ocorrencias,
    valores_pagos_no_mes: valoresPagos,
    contratos,
  } = await obterMetricas();
  return {
    fechamentos: {
      total: fechamentos.total,
      automaticoAtendido: fechamentos.automatico_atendido,
      automaticoNaoAtendido: fechamentos.automatico_nao_atendido,
      fiscalAtendido: fechamentos.fiscal_atendido,
      fiscalNaoAtendido: fechamentos.fiscal_nao_atendido,
    },
    ocorrenciasPorPrestador: ocorrencias.map((linha) => ({
      label: linha.prestador,
      value: linha.ocorrencias,
    })),
    // O valor vem como texto com duas casas para não perder centavos no JSON.
    valoresPagosPorPrestador: valoresPagos.por_prestador.map((linha) => ({
      label: linha.prestador,
      value: Number(linha.valor),
    })),
    contratos: contratos.map((contrato) => ({
      termoContrato: contrato.termo,
      prestador: contrato.prestador,
      vigencia: formatarVigencia(contrato.vigencia),
    })),
  };
}
