import React from "react";
import { describe, it, expect, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ConectaFormacaoFiltros } from "@/types/conectaFormacao";
import { FILTROS_BASE } from "./conectaFormacao.fixture";

vi.mock("@/components/ui/select", () => ({
  Select: ({
    children,
    value,
    onValueChange,
  }: Readonly<{
    children: React.ReactNode;
    value: string;
    onValueChange: (value: string) => void;
  }>) => (
    <select
      data-testid="select-native"
      value={value}
      onChange={(event) => onValueChange(event.target.value)}
    >
      {children}
    </select>
  ),
  SelectTrigger: () => null,
  SelectValue: () => null,
  SelectContent: ({ children }: Readonly<{ children: React.ReactNode }>) => (
    <>{children}</>
  ),
  SelectItem: ({
    value,
    children,
  }: Readonly<{ value: string; children: React.ReactNode }>) => (
    <option value={value}>{children}</option>
  ),
}));

import ConectaFormacaoFiltrosBar from "./ConectaFormacaoFiltrosBar";

const DRES = [{ value: "108200", label: "DRE Campo Limpo" }];

// Aplica o updater recebido pelo onChange sobre os filtros de partida.
const aplicar = (onChange: ReturnType<typeof vi.fn>, base: ConectaFormacaoFiltros) =>
  onChange.mock.calls.at(-1)?.[0](base);

const renderizar = (value: ConectaFormacaoFiltros = FILTROS_BASE) => {
  const onChange = vi.fn();
  render(
    <ConectaFormacaoFiltrosBar value={value} onChange={onChange} dres={DRES} />,
  );
  return onChange;
};

describe("<ConectaFormacaoFiltrosBar />", () => {
  it("no período predefinido mostra as opções de período e as DREs do contrato", () => {
    renderizar();

    expect(
      screen.getByRole("radio", { name: "Período predefinido" }),
    ).toBeChecked();
    expect(
      screen.getByRole("radio", { name: "Data personalizada" }),
    ).toBeInTheDocument();
    const [periodo, dre] = screen.getAllByTestId("select-native");
    expect(periodo).toHaveValue("mensal");
    expect(
      Array.from(periodo.querySelectorAll("option")).map((o) => o.textContent),
    ).toEqual(["Mensal", "Trimestral", "Semestral", "Anual"]);
    expect(
      Array.from(dre.querySelectorAll("option")).map((o) => o.textContent),
    ).toEqual(["Todas as DREs", "DRE Campo Limpo"]);
    expect(screen.queryByLabelText("Data inicial")).not.toBeInTheDocument();
  });

  it("troca o período e a DRE sem mexer no resto", async () => {
    const onChange = renderizar();
    const [periodo, dre] = screen.getAllByTestId("select-native");

    await userEvent.selectOptions(periodo, "trimestral");
    expect(aplicar(onChange, FILTROS_BASE)).toEqual({
      ...FILTROS_BASE,
      periodo: "trimestral",
    });

    await userEvent.selectOptions(dre, "108200");
    expect(aplicar(onChange, FILTROS_BASE)).toEqual({
      ...FILTROS_BASE,
      dre: "108200",
    });
  });

  it("muda para a data personalizada", async () => {
    const onChange = renderizar();
    await userEvent.click(
      screen.getByRole("radio", { name: "Data personalizada" }),
    );
    expect(aplicar(onChange, FILTROS_BASE)).toEqual({
      ...FILTROS_BASE,
      modo: "intervalo",
    });
  });

  it("na data personalizada troca o período pelas duas datas", () => {
    const intervalo = { ...FILTROS_BASE, modo: "intervalo" as const };
    const onChange = renderizar(intervalo);

    expect(screen.getAllByTestId("select-native")).toHaveLength(1);
    expect(screen.getByLabelText("Data inicial")).toHaveValue("2026-05-01");

    fireEvent.change(screen.getByLabelText("Data inicial"), {
      target: { value: "2026-04-01" },
    });
    expect(aplicar(onChange, intervalo).dataInicio).toBe("2026-04-01");

    fireEvent.change(screen.getByLabelText("Data final"), {
      target: { value: "2026-06-15" },
    });
    expect(aplicar(onChange, intervalo).dataFim).toBe("2026-06-15");
  });
});
