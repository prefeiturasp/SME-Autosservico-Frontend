"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { useConectaFormacaoMetricas } from "@/hooks/_helpers/conectaFormacaoMetricasQuery";
import { formatarPercentual, percentual } from "@/lib/conectaFormacao";
import { cn } from "@/lib/utils";
import type {
  ConectaFormacaoFiltros,
  ConectaFormacaoIndicador,
  ConectaFormacaoMetricasResponse,
  ConectaFormacaoSituacao,
} from "@/types/conectaFormacao";
import BarraDeProporcao from "./BarraDeProporcao";
import MetricasCardShell from "./MetricasCardShell";
import MetricasErrorState from "./MetricasErrorState";
import MetricasMessage from "./MetricasMessage";

type Props = {
  readonly systemName?: string;
  readonly filtros: ConectaFormacaoFiltros;
  readonly indicador: ConectaFormacaoIndicador;
  readonly className?: string;
};

const TEXTOS: Record<
  ConectaFormacaoIndicador,
  {
    titulo: string;
    total: string;
    coluna: string;
    proporcao: string;
    vazio: string;
    erro: string;
  }
> = {
  inscricoes: {
    titulo: "Distribuição das inscrições por situação atual",
    total: "Total de inscrições",
    coluna: "Situação da inscrição",
    proporcao: "Proporção sobre o total de inscrições",
    vazio: "Nenhuma inscrição registrada no período.",
    erro: "Não foi possível carregar a situação das inscrições.",
  },
  propostas: {
    titulo: "Distribuição das propostas por situação atual",
    total: "Total de propostas",
    coluna: "Situação da proposta",
    proporcao: "Proporção sobre o total de propostas",
    vazio: "Nenhuma proposta registrada no período.",
    erro: "Não foi possível carregar a situação das propostas.",
  },
};

const SELETORES: Record<
  ConectaFormacaoIndicador,
  (dados: ConectaFormacaoMetricasResponse) => {
    total: number;
    situacoes: ConectaFormacaoSituacao[];
  }
> = {
  inscricoes: ({ inscricoes }) => ({
    total: inscricoes.periodo,
    situacoes: inscricoes.porSituacao,
  }),
  propostas: ({ propostas }) => ({
    total: propostas.periodo,
    situacoes: propostas.porSituacao,
  }),
};

const numero = new Intl.NumberFormat("pt-BR");
const CAIXA = "rounded-md border border-[#D8D8D8] p-2";
const SKELETON_KEYS = ["skeleton-1", "skeleton-2", "skeleton-3"];

type ConcentracaoProps = {
  readonly situacao: ConectaFormacaoSituacao;
  readonly total: number;
  readonly legenda: string;
  readonly texto: string;
  readonly cor: string;
};

function Concentracao({
  situacao,
  total,
  legenda,
  texto,
  cor,
}: ConcentracaoProps) {
  const parte = percentual(situacao.quantidade, total);
  return (
    <div className={CAIXA}>
      <div className={cn("text-xl font-medium", texto)}>
        {situacao.descricao}: {numero.format(situacao.quantidade)}
      </div>
      <div className="text-sm text-[#6B7280]">{legenda}</div>
      <div className="mt-3 flex items-center gap-3">
        <BarraDeProporcao percentual={parte} rotulo={legenda} cor={cor} />
        <strong className="text-sm text-[#1E3A8A]">
          {formatarPercentual(parte)}
        </strong>
      </div>
    </div>
  );
}

export default function ConectaFormacaoSituacoesCard({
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

  const renderContent = () => {
    if (!systemName) {
      return <MetricasMessage>Selecione um projeto</MetricasMessage>;
    }

    if (isLoading || isFetching) {
      return (
        <div className="space-y-3">
          {SKELETON_KEYS.map((key) => (
            <Skeleton key={key} className="h-5 w-full" />
          ))}
        </div>
      );
    }

    if (isError || !data) {
      return (
        <MetricasErrorState message={textos.erro} onRetry={() => refetch()} />
      );
    }

    const { total, situacoes } = data;
    const totalBox = (
      <div className={CAIXA}>
        <div className="text-xl font-medium text-[#1E3A8A]">
          {numero.format(total)}
        </div>
        <div className="text-sm text-[#6B7280]">{textos.total}</div>
      </div>
    );

    // Sem registros no período não há concentração para destacar.
    if (total === 0 || situacoes.length === 0) {
      return (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-4">{totalBox}</div>
          <MetricasMessage>{textos.vazio}</MetricasMessage>
        </div>
      );
    }

    const [maior] = situacoes;
    const menor = situacoes.at(-1) ?? maior;

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-4">
          {totalBox}
          <Concentracao
            situacao={maior}
            total={total}
            legenda="Maior concentração atual"
            texto="text-[#075A3E]"
            cor="bg-[#075A3E]"
          />
          <Concentracao
            situacao={menor}
            total={total}
            legenda="Menor concentração atual"
            texto="text-[#92600A]"
            cor="bg-[#92600A]"
          />
        </div>
        <div className="rounded-md border border-[#D8D8D8] px-3">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#D8D8D8] text-[#111827]">
                <th scope="col" className="pt-3 pb-2">
                  <span className="sr-only">Posição</span>
                </th>
                <th
                  scope="col"
                  className="pt-3 pb-2 pr-6 text-left font-medium whitespace-nowrap"
                >
                  {textos.coluna}
                </th>
                <th scope="col" className="w-full pt-3 pb-2 text-left font-medium">
                  {textos.proporcao}
                </th>
                <th scope="col" className="pt-3 pb-2 pl-6 text-right font-medium">
                  Qtd.
                </th>
                <th
                  scope="col"
                  className="pt-3 pb-2 pl-4 text-right font-medium whitespace-nowrap"
                >
                  % total
                </th>
              </tr>
            </thead>
            <tbody>
              {situacoes.map((situacao, indice) => {
                const parte = percentual(situacao.quantidade, total);
                return (
                  <tr
                    key={situacao.descricao}
                    className={cn(
                      "border-b border-[#D8D8D8] text-xs last:border-b-0",
                      situacao.quantidade === 0
                        ? "text-[#9CA3AF]"
                        : "text-[#111827]",
                    )}
                  >
                    <td className="py-3 pr-3 text-[#6B7280]">{indice + 1}</td>
                    <td className="py-3 pr-6 whitespace-nowrap">
                      {situacao.descricao}
                    </td>
                    <td className="py-3">
                      <BarraDeProporcao
                        percentual={parte}
                        rotulo={situacao.descricao}
                      />
                    </td>
                    <td className="py-3 pl-6 text-right font-bold">
                      {numero.format(situacao.quantidade)}
                    </td>
                    <td className="py-3 pl-4 text-right">
                      {formatarPercentual(parte)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  return (
    <MetricasCardShell title={textos.titulo} className={className}>
      {renderContent()}
    </MetricasCardShell>
  );
}
