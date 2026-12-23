import React from "react";
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ConectaFormacaoFiltros } from "@/types/conectaFormacao";

type Opcoes = { systemName: string; filtros: ConectaFormacaoFiltros };

const mockUseDres = vi.fn<(opcoes: Opcoes) => { value: string; label: string }[]>(
  () => [{ value: "108200", label: "DRE Campo Limpo" }],
);

vi.mock("@/hooks/_helpers/conectaFormacaoMetricasQuery", () => ({
  useConectaFormacaoDres: (opcoes: Opcoes) => mockUseDres(opcoes),
}));

vi.mock("./ConectaFormacaoFiltrosBar", () => ({
  __esModule: true,
  default: ({
    value,
    onChange,
    dres,
  }: {
    value: ConectaFormacaoFiltros;
    onChange: (
      updater: (prev: ConectaFormacaoFiltros) => ConectaFormacaoFiltros,
    ) => void;
    dres?: { label: string }[];
  }) => (
    <button
      type="button"
      data-testid="filtros-bar"
      onClick={() => onChange((prev) => ({ ...prev, dre: "108200" }))}
    >
      {value.modo} {value.periodo} {value.dataInicio} {value.dataFim}{" "}
      {value.dre} {dres?.[0]?.label}
    </button>
  ),
}));

vi.mock("./ConectaFormacaoTotalCard", () => ({
  __esModule: true,
  default: ({
    systemName,
    indicador,
    filtros,
  }: {
    systemName?: string;
    indicador: string;
    filtros: ConectaFormacaoFiltros;
  }) => (
    <div data-testid="total-card">
      {systemName} {indicador} {filtros.dre}
    </div>
  ),
}));

vi.mock("./ConectaFormacaoSituacoesCard", () => ({
  __esModule: true,
  default: ({
    systemName,
    indicador,
    filtros,
  }: {
    systemName?: string;
    indicador: string;
    filtros: ConectaFormacaoFiltros;
  }) => (
    <div data-testid="situacoes-card">
      {systemName} {indicador} {filtros.dre}
    </div>
  ),
}));

import ConectaFormacaoSection from "./ConectaFormacaoSection";

afterEach(() => {
  vi.useRealTimers();
});

describe("<ConectaFormacaoSection />", () => {
  it("abre no mês corrente, com os três totais e as duas distribuições", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 11, 23, 22, 30));

    render(<ConectaFormacaoSection systemName="Conecta Formação" />);

    expect(screen.getByTestId("filtros-bar")).toHaveTextContent(
      "periodo mensal 2026-12-01 2026-12-23 all DRE Campo Limpo",
    );
    expect(
      screen.getAllByTestId("total-card").map((card) => card.textContent),
    ).toEqual([
      "Conecta Formação usuarios all",
      "Conecta Formação propostas all",
      "Conecta Formação inscricoes all",
    ]);
    expect(
      screen.getByRole("button", { name: "Situação das inscrições" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Situação das propostas" }),
    ).toBeInTheDocument();
    expect(
      screen.getAllByTestId("situacoes-card").map((card) => card.textContent),
    ).toEqual([
      "Conecta Formação inscricoes all",
      "Conecta Formação propostas all",
    ]);
    expect(mockUseDres).toHaveBeenLastCalledWith(
      expect.objectContaining({ systemName: "Conecta Formação" }),
    );
  });

  it("repassa o filtro alterado para todos os cards", async () => {
    render(<ConectaFormacaoSection systemName="Conecta Formação" />);

    await userEvent.click(screen.getByTestId("filtros-bar"));

    for (const card of [
      ...screen.getAllByTestId("total-card"),
      ...screen.getAllByTestId("situacoes-card"),
    ]) {
      expect(card).toHaveTextContent("108200");
    }
  });
});
