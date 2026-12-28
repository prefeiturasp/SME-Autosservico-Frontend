"use client";

import MetricCard from "@/components/dashboard/MetricCard";
import {
  useConectaFormacaoMetricas,
} from "@/hooks/_helpers/conectaFormacaoMetricasQuery";
import {
  formatarPercentual,
  percentual,
  referenciaDoPeriodo,
  variacao,
} from "@/lib/conectaFormacao";
import type {
  ConectaFormacaoFiltros,
  ConectaFormacaoIndicador,
  ConectaFormacaoMetricasResponse,
} from "@/types/conectaFormacao";
import BarraDeProporcao from "./BarraDeProporcao";

type Indicador = "usuarios" | ConectaFormacaoIndicador;

type Props = {
  readonly systemName?: string;
  readonly filtros: ConectaFormacaoFiltros;
  readonly indicador: Indicador;
  readonly className?: string;
};

// `anterior` só existe onde há comparação com o período anterior.
type Resumo = { valor: number; anterior?: number; total: number };

const TEXTOS: Record<Indicador, { titulo: string; erro: string; total: string }> =
  {
    usuarios: {
      titulo: "Usuários que acessaram o sistema",
      erro: "Não foi possível carregar os usuários que acessaram o sistema.",
      total: "Total de cadastrados:",
    },
    propostas: {
      titulo: "Total de propostas",
      erro: "Não foi possível carregar o total de propostas.",
      total: "Total histórico:",
    },
    inscricoes: {
      titulo: "Total de inscrições",
      erro: "Não foi possível carregar o total de inscrições.",
      total: "Total histórico:",
    },
  };

const doBloco =
  (indicador: ConectaFormacaoIndicador) =>
  (dados: ConectaFormacaoMetricasResponse): Resumo => ({
    valor: dados[indicador].periodo,
    anterior: dados[indicador].periodoAnterior,
    total: dados[indicador].historico,
  });

// O sistema só guarda o último login: o card mostra os últimos 30 dias,
// sem período anterior, e não segue os filtros.
const SELETORES: Record<
  Indicador,
  (dados: ConectaFormacaoMetricasResponse) => Resumo
> = {
  usuarios: ({ usuarios }) => ({
    valor: usuarios.acessaram30Dias,
    total: usuarios.cadastrados,
  }),
  propostas: doBloco("propostas"),
  inscricoes: doBloco("inscricoes"),
};

const numero = new Intl.NumberFormat("pt-BR");
const capitalizar = (texto: string) =>
  texto.charAt(0).toUpperCase() + texto.slice(1);

export default function ConectaFormacaoTotalCard({
  systemName,
  filtros,
  indicador,
  className,
}: Props) {
  const { data, isLoading, isFetching, isError, refetch } =
    useConectaFormacaoMetricas(
      { systemName: systemName ?? "", filtros },
      SELETORES[indicador],
    );
  const textos = TEXTOS[indicador];
  const referencia = referenciaDoPeriodo(filtros);
  const selo =
    data?.anterior === undefined
      ? undefined
      : variacao(data.valor, data.anterior, referencia);
  const representatividade = data ? percentual(data.valor, data.total) : 0;

  return (
    <MetricCard
      title={textos.titulo}
      systemName={systemName}
      isLoading={isLoading || isFetching}
      isError={isError}
      onRetry={() => refetch()}
      errorMessage={textos.erro}
      value={data ? numero.format(data.valor) : undefined}
      trend={selo?.trend}
      trendLabel={selo?.trendLabel}
      comparison={indicador === "usuarios" ? "Nos últimos 30 dias" : undefined}
      footer={
        data && (
          <>
            {data.anterior !== undefined && (
              <p className="mt-3 text-xs text-[#6B7280]">
                {capitalizar(referencia)}:{" "}
                <strong className="text-[#111827]">
                  {numero.format(data.anterior)}
                </strong>
              </p>
            )}
            <div className="mt-4 space-y-2 border-t border-[#D8D8D8] pt-3 text-xs text-[#6B7280]">
              <div className="flex justify-between">
                <span>Representatividade no total</span>
                <strong className="text-[#111827]">
                  {formatarPercentual(representatividade)}
                </strong>
              </div>
              <BarraDeProporcao
                percentual={representatividade}
                rotulo="Representatividade no total"
              />
              <div className="flex justify-between">
                <span>{textos.total}</span>
                <strong className="text-[#111827]">
                  {numero.format(data.total)}
                </strong>
              </div>
            </div>
          </>
        )
      }
      className={className}
    />
  );
}
