import "server-only";
import { bffGet } from "@/lib/bff.server";
import type {
  ConectaFormacaoBloco,
  ConectaFormacaoMetricasResponse,
} from "@/types/conectaFormacao";
import { DRE_OPTIONS } from "@/types/dreOption";

type Bloco = {
  periodo: number;
  periodo_anterior: number;
  historico: number;
  por_situacao: { situacao: number; descricao: string; quantidade: number }[];
};

// Contrato do BFF. Com o cache frio vem o mesmo formato com atualizado_em e
// os blocos null; obterMetricas barra esse caso.
type Contrato = {
  atualizado_em: string | null;
  dres: { codigo: string; abreviacao: string; nome: string }[] | null;
  usuarios: { acessaram_30_dias: number; cadastrados: number } | null;
  propostas: Bloco | null;
  inscricoes: Bloco | null;
};

type ContratoCompleto = {
  [Campo in keyof Contrato]: NonNullable<Contrato[Campo]>;
};

const CAMINHO_METRICAS = "/api/v1/conecta-formacao/metricas/";
const FILTROS = ["data_inicio", "data_fim", "dre"] as const;

/** Repassa ao BFF só os filtros conhecidos e preenchidos. */
export function filtrosDoBff(searchParams: URLSearchParams): URLSearchParams {
  const params = new URLSearchParams();
  for (const nome of FILTROS) {
    const valor = searchParams.get(nome);
    if (valor) params.set(nome, valor);
  }
  return params;
}

const CAMPOS = [
  "atualizado_em",
  "dres",
  "usuarios",
  "propostas",
  "inscricoes",
] as const;

const completo = (contrato: Contrato): contrato is ContratoCompleto =>
  CAMPOS.every((campo) => contrato[campo] !== null);

/**
 * Busca o contrato no BFF. Com o cache frio, o BFF devolve o fallback
 * (atualizado_em e blocos null) e calcula em background: aqui isso vira
 * erro, a rota responde 500 e o retry do TanStack Query pergunta de novo,
 * como no SIG-Escola. O fallback não pode virar zero "real" no card.
 */
async function obterMetricas(params: URLSearchParams): Promise<ContratoCompleto> {
  const query = params.toString();
  const contrato = await bffGet<Contrato>(
    query ? `${CAMINHO_METRICAS}?${query}` : CAMINHO_METRICAS,
  );
  if (!completo(contrato)) {
    throw new Error("Métricas do Conecta Formação ainda indisponíveis");
  }
  return contrato;
}

/**
 * O banco guarda o nome por extenso, em maiúsculas e sem acento. O filtro
 * usa o nome das outras telas (mesmo código EOL); DRE fora dessa lista fica
 * com o nome do banco encurtado, ou com a abreviação.
 */
const nomeDaDre = (codigo: string, nome: string, abreviacao: string) =>
  DRE_OPTIONS.find((dre) => dre.value === codigo)?.label ??
  (nome.replace(/^diretoria regional de educa[cç][aã]o\s+/i, "DRE ") ||
    abreviacao);

/** Situações da maior para a menor; o sort é estável e mantém o empate. */
const bloco = (dados: Bloco): ConectaFormacaoBloco => ({
  periodo: dados.periodo,
  periodoAnterior: dados.periodo_anterior,
  historico: dados.historico,
  porSituacao: dados.por_situacao
    .map(({ descricao, quantidade }) => ({ descricao, quantidade }))
    .sort((a, b) => b.quantidade - a.quantidade),
});

/** Os três cards, as duas distribuições e as DREs do filtro. */
export async function fetchMetricasConectaFormacao(
  searchParams: URLSearchParams,
): Promise<ConectaFormacaoMetricasResponse> {
  const contrato = await obterMetricas(filtrosDoBff(searchParams));
  return {
    dres: contrato.dres.map((dre) => ({
      value: dre.codigo,
      label: nomeDaDre(dre.codigo, dre.nome, dre.abreviacao),
    })),
    usuarios: {
      acessaram30Dias: contrato.usuarios.acessaram_30_dias,
      cadastrados: contrato.usuarios.cadastrados,
    },
    propostas: bloco(contrato.propostas),
    inscricoes: bloco(contrato.inscricoes),
  };
}
