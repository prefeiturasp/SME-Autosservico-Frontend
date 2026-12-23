"use client";

import type { Dispatch, SetStateAction } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PERIODOS } from "@/lib/conectaFormacao";
import type {
  ConectaFormacaoFiltros,
  ConectaFormacaoPeriodo,
} from "@/types/conectaFormacao";
import type { DreOption } from "@/types/dreOption";
import DreSelect from "./DreSelect";
import FiltrarPorSwitcher from "./FiltrarPorSwitcher";
import IntervaloDeDatasInput from "./IntervaloDeDatasInput";

type Props = {
  readonly value: ConectaFormacaoFiltros;
  readonly onChange: Dispatch<SetStateAction<ConectaFormacaoFiltros>>;
  // DREs do próprio Conecta Formação, vindas do contrato.
  readonly dres?: ReadonlyArray<DreOption>;
  readonly className?: string;
};

const LABEL_CLASSNAME = "text-xs font-bold text-[#6B7280]";
const ROTULOS = {
  periodo: "Período predefinido",
  intervalo: "Data personalizada",
};

export default function ConectaFormacaoFiltrosBar({
  value,
  onChange,
  dres,
  className,
}: Props) {
  return (
    <div className={className}>
      <div className="flex flex-wrap items-start gap-6">
        <div className="flex flex-col gap-2">
          <span className={LABEL_CLASSNAME}>Filtrar por</span>
          <div className="flex items-center gap-3">
            <FiltrarPorSwitcher
              name="conecta-formacao-filtrar-por"
              value={value.modo}
              labels={ROTULOS}
              onChange={(modo) => onChange((prev) => ({ ...prev, modo }))}
            />
            {value.modo === "periodo" && (
              <Select
                value={value.periodo}
                onValueChange={(periodo) =>
                  onChange((prev) => ({
                    ...prev,
                    periodo: periodo as ConectaFormacaoPeriodo,
                  }))
                }
              >
                <SelectTrigger
                  className="h-9 w-[160px]"
                  aria-label="Período predefinido"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PERIODOS.map((periodo) => (
                    <SelectItem key={periodo.value} value={periodo.value}>
                      {periodo.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
        </div>

        {value.modo === "intervalo" && (
          <IntervaloDeDatasInput
            dataInicio={value.dataInicio}
            dataFim={value.dataFim}
            onChangeDataInicio={(dataInicio) =>
              onChange((prev) => ({ ...prev, dataInicio }))
            }
            onChangeDataFim={(dataFim) =>
              onChange((prev) => ({ ...prev, dataFim }))
            }
          />
        )}

        <div className="flex flex-col gap-2">
          <span className={LABEL_CLASSNAME}>DRE</span>
          <DreSelect
            value={value.dre}
            options={dres}
            onChange={(dre) => onChange((prev) => ({ ...prev, dre }))}
          />
        </div>
      </div>
    </div>
  );
}
