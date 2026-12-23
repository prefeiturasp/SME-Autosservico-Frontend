import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, within } from "@testing-library/react";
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

import ConectaFormacaoSituacoesCard from "./ConectaFormacaoSituacoesCard";

const renderizar = (indicador: "inscricoes" | "propostas" = "inscricoes") =>
  render(
    <ConectaFormacaoSituacoesCard
      systemName="Conecta Formação"
      filtros={FILTROS_BASE}
      indicador={indicador}
    />,
  );

beforeEach(() => {
  vi.clearAllMocks();
  dados = METRICAS;
  estado = { isLoading: false, isFetching: false, isError: false };
});

describe("<ConectaFormacaoSituacoesCard />", () => {
  it("sem systemName mostra placeholder", () => {
    render(
      <ConectaFormacaoSituacoesCard filtros={FILTROS_BASE} indicador="inscricoes" />,
    );
    expect(screen.getByText("Selecione um projeto")).toBeInTheDocument();
  });

  it("destaca o total, a maior e a menor concentração das inscrições", () => {
    renderizar();

    expect(
      screen.getByText("Distribuição das inscrições por situação atual"),
    ).toBeInTheDocument();
    expect(screen.getByText("17.236")).toBeInTheDocument();
    expect(screen.getByText("Total de inscrições")).toBeInTheDocument();
    expect(screen.getByText("Confirmada: 11.410")).toBeInTheDocument();
    expect(
      screen.getByRole("progressbar", { name: "Maior concentração atual" }),
    ).toHaveAttribute("aria-valuenow", "66");
    expect(screen.getByText("Transferida: 241")).toBeInTheDocument();
    expect(
      screen.getByRole("progressbar", { name: "Menor concentração atual" }),
    ).toHaveAttribute("aria-valuenow", "1");
  });

  it("lista as situações na ordem recebida, com quantidade e percentual", () => {
    renderizar();

    const linhas = screen.getAllByRole("row").slice(1);
    expect(linhas.map((linha) => linha.textContent)).toEqual([
      "1Confirmada11.41066,2%",
      "2Enviada5.58532,4%",
      "3Transferida2411,4%",
    ]);
    expect(
      within(linhas[0]).getByRole("progressbar", { name: "Confirmada" }),
    ).toBeInTheDocument();
  });

  it("usa os textos de propostas e esmaece a situação zerada", () => {
    renderizar("propostas");

    expect(
      screen.getByRole("columnheader", { name: "Situação da proposta" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("columnheader", {
        name: "Proporção sobre o total de propostas",
      }),
    ).toBeInTheDocument();
    expect(screen.getByText("Recusada: 0")).toBeInTheDocument();
    const zerada = screen.getAllByRole("row").at(-1);
    expect(zerada).toHaveTextContent("3Recusada00%");
    expect(zerada).toHaveClass("text-[#9CA3AF]");
  });

  it("sem registros no período mostra só o total e o aviso", () => {
    dados = {
      ...METRICAS,
      propostas: {
        ...METRICAS.propostas,
        periodo: 0,
        porSituacao: [{ descricao: "Publicada", quantidade: 0 }],
      },
    };
    renderizar("propostas");

    expect(screen.getByText("Total de propostas")).toBeInTheDocument();
    expect(
      screen.getByText("Nenhuma proposta registrada no período."),
    ).toBeInTheDocument();
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
  });

  it("mostra o carregamento enquanto busca", () => {
    estado = { isLoading: true, isFetching: true, isError: false };
    renderizar();
    expect(screen.getAllByTestId("skeleton")).toHaveLength(3);
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
  });

  it("mostra o erro e tenta de novo", async () => {
    dados = undefined;
    estado = { isLoading: false, isFetching: false, isError: true };
    renderizar();
    expect(
      screen.getByText("Não foi possível carregar a situação das inscrições."),
    ).toBeInTheDocument();
    await userEvent.click(
      screen.getByRole("button", { name: /Tentar novamente/ }),
    );
    expect(refetch).toHaveBeenCalledTimes(1);
  });
});
