import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ConectaFormacaoMetricasResponse } from "@/types/conectaFormacao";
import { FILTROS_BASE, METRICAS } from "./conectaFormacao.fixture";

vi.mock("@/components/ui/skeleton", () => ({
  Skeleton: (props: Readonly<React.HTMLAttributes<HTMLDivElement>>) => (
    <div data-testid="skeleton" {...props} />
  ),
}));

let dados: ConectaFormacaoMetricasResponse | undefined;
let estado = { isLoading: false, isFetching: false, isError: false };
const refetch = vi.fn();

vi.mock("@/hooks/_helpers/conectaFormacaoMetricasQuery", () => ({
  useConectaFormacaoMetricas: (
    _opcoes: unknown,
    select: (d: ConectaFormacaoMetricasResponse) => unknown,
  ) => ({ ...estado, refetch, data: dados ? select(dados) : undefined }),
}));

import ConectaFormacaoTotalCard from "./ConectaFormacaoTotalCard";

beforeEach(() => {
  vi.clearAllMocks();
  dados = METRICAS;
  estado = { isLoading: false, isFetching: false, isError: false };
});

describe("<ConectaFormacaoTotalCard />", () => {
  it("sem systemName mostra placeholder", () => {
    render(<ConectaFormacaoTotalCard filtros={FILTROS_BASE} indicador="propostas" />);
    expect(screen.getByText("Selecione um projeto")).toBeInTheDocument();
  });

  it("mostra o total de propostas com variação, período anterior e histórico", () => {
    render(
      <ConectaFormacaoTotalCard
        systemName="Conecta Formação"
        filtros={FILTROS_BASE}
        indicador="propostas"
      />,
    );

    expect(screen.getByText("Total de propostas")).toBeInTheDocument();
    expect(screen.getByText("35")).toBeInTheDocument();
    expect(
      screen.getByLabelText(
        "Tendência: 22,22% abaixo em relação ao mês anterior",
      ),
    ).toBeInTheDocument();
    expect(screen.getByText("Mês anterior:").parentElement).toHaveTextContent(
      "Mês anterior: 45",
    );
    expect(screen.getByText("4,92%")).toBeInTheDocument();
    expect(
      screen.getByRole("progressbar", { name: "Representatividade no total" }),
    ).toHaveAttribute("aria-valuenow", "5");
    expect(screen.getByText("Total histórico:")).toBeInTheDocument();
    expect(screen.getByText("711")).toBeInTheDocument();
  });

  it("usa o nome do período na comparação da data personalizada", () => {
    render(
      <ConectaFormacaoTotalCard
        systemName="Conecta Formação"
        filtros={{ ...FILTROS_BASE, modo: "intervalo" }}
        indicador="inscricoes"
      />,
    );

    expect(screen.getByText("17.236")).toBeInTheDocument();
    expect(
      screen.getByLabelText(
        "Tendência: 15,12% abaixo em relação ao período anterior",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Período anterior:").parentElement,
    ).toHaveTextContent("Período anterior: 20.306");
  });

  it("no card de usuários não compara com o período anterior", () => {
    render(
      <ConectaFormacaoTotalCard
        systemName="Conecta Formação"
        filtros={FILTROS_BASE}
        indicador="usuarios"
      />,
    );

    expect(
      screen.getByText("Usuários que acessaram o sistema"),
    ).toBeInTheDocument();
    expect(screen.getByText("11.082")).toBeInTheDocument();
    expect(screen.getByText("Nos últimos 30 dias")).toBeInTheDocument();
    expect(screen.queryByLabelText(/Tendência:/)).not.toBeInTheDocument();
    expect(screen.queryByText(/anterior:/)).not.toBeInTheDocument();
    expect(screen.getByText("11,09%")).toBeInTheDocument();
    expect(screen.getByText("Total de cadastrados:")).toBeInTheDocument();
    expect(screen.getByText("99.932")).toBeInTheDocument();
  });

  it("mostra o carregamento enquanto busca a nova combinação", () => {
    estado = { isLoading: false, isFetching: true, isError: false };
    render(
      <ConectaFormacaoTotalCard
        systemName="Conecta Formação"
        filtros={FILTROS_BASE}
        indicador="propostas"
      />,
    );
    expect(screen.getAllByTestId("skeleton").length).toBeGreaterThan(0);
    expect(screen.queryByText("Total histórico:")).not.toBeInTheDocument();
  });

  it("mostra o erro e tenta de novo", async () => {
    dados = undefined;
    estado = { isLoading: false, isFetching: false, isError: true };
    render(
      <ConectaFormacaoTotalCard
        systemName="Conecta Formação"
        filtros={FILTROS_BASE}
        indicador="inscricoes"
      />,
    );
    expect(
      screen.getByText("Não foi possível carregar o total de inscrições."),
    ).toBeInTheDocument();
    await userEvent.click(
      screen.getByRole("button", { name: /Tentar novamente/ }),
    );
    expect(refetch).toHaveBeenCalledTimes(1);
  });
});
