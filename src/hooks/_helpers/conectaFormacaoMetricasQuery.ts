import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { diaSeguinte, janelaDoPeriodo } from "@/lib/conectaFormacao";
import type {
  ConectaFormacaoFiltros,
  ConectaFormacaoMetricasResponse,
} from "@/types/conectaFormacao";
import { ALL_DRES_VALUE, type DreOption } from "@/types/dreOption";
import { sigEscolaRetryDelay } from "./sigEscolaMetricasQuery";

export type ConectaFormacaoQueryOptions = {
  systemName: string;
  filtros: ConectaFormacaoFiltros;
  // Com o cache frio a rota responde 500 enquanto o BFF coleta no Backend;
  // as 6 retentativas (1, 2, 4, 8, 8 e 8 s) cobrem ~30 s.
  tentativas?: number;
};

const ROTA = "/api/conecta-formacao/metricas";

/**
 * Converte os filtros da tela na query string da rota. O contrato usa data
 * final exclusiva, então a data personalizada envia o dia seguinte ao fim
 * escolhido. "Todas as DREs" não vai.
 */
export function conectaFormacaoQueryString(
  filtros: ConectaFormacaoFiltros,
  hoje: Date = new Date(),
): string {
  const params = new URLSearchParams();
  const janela =
    filtros.modo === "intervalo"
      ? { inicio: filtros.dataInicio, fim: diaSeguinte(filtros.dataFim) }
      : janelaDoPeriodo(filtros.periodo, hoje);
  if (janela) {
    params.set("data_inicio", janela.inicio);
    params.set("data_fim", janela.fim);
  }
  if (filtros.dre !== ALL_DRES_VALUE) params.set("dre", filtros.dre);
  return params.toString();
}

/**
 * Na data personalizada, só consulta com as duas datas preenchidas e em
 * ordem (AAAA-MM-DD compara como texto); senão o Backend responderia 400.
 */
const filtrosCompletos = ({
  modo,
  dataInicio,
  dataFim,
}: ConectaFormacaoFiltros) =>
  modo !== "intervalo" || (!!dataInicio && !!dataFim && dataInicio <= dataFim);

/**
 * Consulta única das métricas do Conecta Formação. Os cards e a barra de
 * filtros usam a mesma chave, então o TanStack faz uma só requisição por
 * combinação de filtros e cada um recorta o seu pedaço com `select`.
 * `keepPreviousData` mantém a combinação anterior na tela enquanto a nova
 * carrega (os cards já mostram o loading por `isFetching`).
 */
export function useConectaFormacaoMetricas<T>(
  { systemName, filtros, tentativas = 6 }: ConectaFormacaoQueryOptions,
  select: (dados: ConectaFormacaoMetricasResponse) => T,
) {
  const completos = filtrosCompletos(filtros);
  const query = completos ? conectaFormacaoQueryString(filtros) : "";
  return useQuery<ConectaFormacaoMetricasResponse, Error, T>({
    queryKey: ["conecta-formacao-metricas", systemName, query],
    enabled: !!systemName && completos,
    refetchOnWindowFocus: false,
    placeholderData: keepPreviousData,
    retry: tentativas,
    retryDelay: sigEscolaRetryDelay,
    select,
    queryFn: async () => {
      const res = await fetch(query ? `${ROTA}?${query}` : ROTA);
      if (!res.ok) {
        throw new Error("Falha ao buscar métricas do Conecta Formação");
      }
      return res.json();
    },
  });
}

const selecionarDres = (dados: ConectaFormacaoMetricasResponse) => dados.dres;

/**
 * DREs do filtro, vindas do próprio contrato. Guarda as últimas carregadas:
 * se a combinação nova falhar, o filtro não esvazia (o `keepPreviousData`
 * só cobre enquanto carrega).
 */
export function useConectaFormacaoDres(
  options: ConectaFormacaoQueryOptions,
): ReadonlyArray<DreOption> | undefined {
  const { data } = useConectaFormacaoMetricas(options, selecionarDres);
  const ultimas = useRef<DreOption[] | undefined>(undefined);
  useEffect(() => {
    if (data) ultimas.current = data;
  }, [data]);
  return data ?? ultimas.current;
}
