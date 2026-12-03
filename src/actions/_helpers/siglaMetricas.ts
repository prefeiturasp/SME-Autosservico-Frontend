import "server-only";
import { bffGet } from "@/lib/bff.server";
import type { TableRow } from "@/types/metricas";
import type { SiglaMetricasResponse } from "@/types/siglaMetricas";

type ItemContagem = { label: string; value: number };

type Blocos = {
  convocacao: { criadas: number; em_andamento: number; finalizadas: number };
  candidatos: {
    habilitados: number;
    convocados: number;
    reconvocados: number;
    realizaram_escolha: number;
    nao_realizaram_escolha: number;
    pendentes_escolha: number;
    autorizacoes_publicadas: number;
    nao_convocados: number;
  };
  vagas: {
    importadas: number;
    disponiveis: number;
    preenchidas: number;
    remanescentes: number;
  };
  escolhas: {
    realizadas: number;
    nao_realizadas: number;
    alteradas_acao_judicial: number;
    percentual_vagas_preenchidas: number;
  };
  gestao: {
    convocacoes_por_concurso: ItemContagem[];
    convocacoes_por_cargo: ItemContagem[];
    convocacoes_por_ano: ItemContagem[];
    escolhas_por_dre: ItemContagem[];
  };
  relatorios: {
    gerados_por_tipo: (ItemContagem & { tipo: string })[];
    total_gerados: number;
  };
};

type Contrato = { atualizado_em: string | null } & {
  [K in keyof Blocos]: Blocos[K] | null;
};

const CAMINHO_METRICAS = "/api/v1/sigla/metricas/";

const BLOCOS: (keyof Blocos)[] = [
  "convocacao",
  "candidatos",
  "vagas",
  "escolhas",
  "gestao",
  "relatorios",
];

const contratoCompleto = (contrato: Contrato): contrato is Contrato & Blocos =>
  contrato.atualizado_em !== null &&
  BLOCOS.every((bloco) => contrato[bloco] !== null);

async function obterMetricas(): Promise<Blocos> {
  const contrato = await bffGet<Contrato>(CAMINHO_METRICAS);
  if (!contratoCompleto(contrato)) {
    throw new Error("Métricas do SIGLA ainda indisponíveis");
  }
  return contrato;
}

const linhas = (itens: ItemContagem[]): TableRow[] =>
  itens.map(({ label, value }) => ({ label, value }));

export async function fetchMetricasSigla(): Promise<SiglaMetricasResponse> {
  const { convocacao, candidatos, vagas, escolhas, gestao, relatorios } =
    await obterMetricas();
  return {
    convocacaoStatusGeral: {
      items: [
        { label: "Criadas", value: convocacao.criadas, variant: "neutral" },
        {
          label: "Em andamento",
          value: convocacao.em_andamento,
          variant: "warning",
        },
        {
          label: "Finalizadas",
          value: convocacao.finalizadas,
          variant: "success",
        },
      ],
    },
    candidatosStatusGeral: {
      items: [
        {
          label: "Candidatos habilitados",
          value: candidatos.habilitados,
          variant: "neutral",
        },
        {
          label: "Candidatos convocados",
          value: candidatos.convocados,
          variant: "neutral",
        },
        {
          label: "Candidatos reconvocados",
          value: candidatos.reconvocados,
          variant: "neutral",
        },
        {
          label: "Candidatos que realizaram escolha",
          value: candidatos.realizaram_escolha,
          variant: "success",
        },
        {
          label: "Candidatos que não realizaram escolha",
          value: candidatos.nao_realizaram_escolha,
          variant: "danger",
        },
        {
          label: "Pendentes de escolha",
          value: candidatos.pendentes_escolha,
          variant: "warning",
        },
        {
          label: "Candidatos autorizados",
          value: candidatos.autorizacoes_publicadas,
          variant: "neutral",
        },
        {
          label: "Candidatos não convocados",
          value: candidatos.nao_convocados,
          variant: "normal",
        },
      ],
    },
    fluxoDeVagas: {
      items: [
        { label: "Vagas importadas", value: vagas.importadas, variant: "neutral" },
        {
          label: "Vagas disponíveis",
          value: vagas.disponiveis,
          variant: "success",
        },
        {
          label: "Vagas preenchidas",
          value: vagas.preenchidas,
          variant: "success",
        },
        {
          label: "Vagas remanescentes",
          value: vagas.remanescentes,
          variant: "warning",
        },
      ],
    },
    escolhasStatusGeral: {
      items: [
        {
          label: "Escolhas realizadas",
          value: escolhas.realizadas,
          variant: "success",
        },
        {
          label: "Escolhas não realizadas",
          value: escolhas.nao_realizadas,
          variant: "danger",
        },
        {
          label: "Escolhas alteradas - ação judicial",
          value: escolhas.alteradas_acao_judicial,
          variant: "warning",
        },
      ],
    },
    percentualVagasPreenchidas: {
      items: [],
      progressPercentage: escolhas.percentual_vagas_preenchidas,
    },
    convocacoesPorConcurso: linhas(gestao.convocacoes_por_concurso),
    convocacoesPorCargo: linhas(gestao.convocacoes_por_cargo),
    convocacoesPorAno: linhas(gestao.convocacoes_por_ano),
    escolhasPorDre: linhas(gestao.escolhas_por_dre),
    relatoriosGerados: {
      items: relatorios.gerados_por_tipo.map(({ label, value }) => ({
        label,
        value,
        variant: "neutral",
      })),
    },
    relatoriosTotais: {
      items: [
        {
          label: "Total de relatórios gerados",
          value: relatorios.total_gerados,
          variant: "neutral",
        },
      ],
    },
  };
}
