import { describe, it, expect } from "vitest";
import {
  diaSeguinte,
  formatarPercentual,
  janelaDoPeriodo,
  percentual,
  referenciaDoPeriodo,
  variacao,
} from "./conectaFormacao";

describe("janelaDoPeriodo", () => {
  const hoje = new Date(2026, 11, 23);

  it.each([
    ["trimestral", "2026-10-01", "2027-01-01"],
    ["semestral", "2026-07-01", "2027-01-01"],
    ["anual", "2026-01-01", "2027-01-01"],
  ] as const)("%s termina no fim do mês corrente", (periodo, inicio, fim) => {
    expect(janelaDoPeriodo(periodo, hoje)).toEqual({ inicio, fim });
  });

  it("atravessa a virada de ano", () => {
    expect(janelaDoPeriodo("trimestral", new Date(2027, 0, 5))).toEqual({
      inicio: "2026-11-01",
      fim: "2027-02-01",
    });
  });

  it("mensal não tem janela: o Backend resolve o mês corrente", () => {
    expect(janelaDoPeriodo("mensal", hoje)).toBeNull();
  });
});

describe("diaSeguinte", () => {
  it.each([
    ["2026-05-30", "2026-05-31"],
    ["2026-05-31", "2026-06-01"],
    ["2026-12-31", "2027-01-01"],
    ["2028-02-28", "2028-02-29"],
  ])("%s -> %s", (data, esperado) => {
    expect(diaSeguinte(data)).toBe(esperado);
  });
});

describe("referenciaDoPeriodo", () => {
  it.each([
    [{ modo: "periodo", periodo: "mensal" }, "mês anterior"],
    [{ modo: "periodo", periodo: "anual" }, "ano anterior"],
    [{ modo: "intervalo", periodo: "mensal" }, "período anterior"],
  ] as const)("%o -> %s", (filtros, esperado) => {
    expect(referenciaDoPeriodo(filtros)).toBe(esperado);
  });
});

describe("variacao", () => {
  it("abaixo do período anterior", () => {
    expect(variacao(11082, 11317, "mês anterior")).toEqual({
      trend: "below",
      trendLabel: "2,08% abaixo em relação ao mês anterior",
    });
  });

  it("acima do período anterior", () => {
    expect(variacao(30, 20, "período anterior")).toEqual({
      trend: "above",
      trendLabel: "50% acima em relação ao período anterior",
    });
  });

  it("igual ao período anterior, inclusive os dois zerados", () => {
    const igual = { trend: "on-average", trendLabel: "Igual ao mês anterior" };
    expect(variacao(7, 7, "mês anterior")).toEqual(igual);
    expect(variacao(0, 0, "mês anterior")).toEqual(igual);
  });

  it("sem base de comparação não inventa percentual", () => {
    expect(variacao(23, 0, "mês anterior")).toEqual({
      trend: "above",
      trendLabel: "Sem registros no mês anterior",
    });
  });
});

describe("percentual", () => {
  it("calcula a parte sobre o total e não divide por zero", () => {
    expect(percentual(35, 711)).toBeCloseTo(4.92, 2);
    expect(percentual(0, 0)).toBe(0);
  });

  it("formata com até duas casas", () => {
    expect(formatarPercentual(66.198)).toBe("66,2%");
    expect(formatarPercentual(4.9226)).toBe("4,92%");
    expect(formatarPercentual(0)).toBe("0%");
  });
});
