"use client";

import { useState } from "react";
import { useConectaFormacaoDres } from "@/hooks/_helpers/conectaFormacaoMetricasQuery";
import type { ConectaFormacaoFiltros } from "@/types/conectaFormacao";
import { ALL_DRES_VALUE } from "@/types/dreOption";
import ConectaFormacaoFiltrosBar from "./ConectaFormacaoFiltrosBar";
import ConectaFormacaoSituacoesCard from "./ConectaFormacaoSituacoesCard";
import ConectaFormacaoTotalCard from "./ConectaFormacaoTotalCard";
import MetricasCollapsibleSection from "./MetricasCollapsibleSection";

type Props = {
  readonly systemName?: string;
};

// Padrão do contrato: mês corrente, todas as DREs. A data personalizada já
// abre no mês corrente (sv-SE formata a data local como AAAA-MM-DD).
function filtrosIniciais(): ConectaFormacaoFiltros {
  const hoje = new Date().toLocaleDateString("sv-SE");
  return {
    modo: "periodo",
    periodo: "mensal",
    dataInicio: `${hoje.slice(0, 8)}01`,
    dataFim: hoje,
    dre: ALL_DRES_VALUE,
  };
}

export default function ConectaFormacaoSection({ systemName }: Props) {
  const [filtros, setFiltros] = useState(filtrosIniciais);
  // Mesma consulta dos cards (uma só requisição); daqui saem as DREs.
  const dres = useConectaFormacaoDres({ systemName: systemName ?? "", filtros });

  return (
    <div className="mb-8 space-y-4">
      <ConectaFormacaoFiltrosBar
        value={filtros}
        onChange={setFiltros}
        dres={dres}
      />
      <div className="grid grid-cols-3 gap-4">
        <ConectaFormacaoTotalCard
          systemName={systemName}
          filtros={filtros}
          indicador="usuarios"
        />
        <ConectaFormacaoTotalCard
          systemName={systemName}
          filtros={filtros}
          indicador="propostas"
        />
        <ConectaFormacaoTotalCard
          systemName={systemName}
          filtros={filtros}
          indicador="inscricoes"
        />
      </div>
      <MetricasCollapsibleSection title="Situação das inscrições">
        <ConectaFormacaoSituacoesCard
          systemName={systemName}
          filtros={filtros}
          indicador="inscricoes"
        />
      </MetricasCollapsibleSection>
      <MetricasCollapsibleSection title="Situação das propostas">
        <ConectaFormacaoSituacoesCard
          systemName={systemName}
          filtros={filtros}
          indicador="propostas"
        />
      </MetricasCollapsibleSection>
    </div>
  );
}
