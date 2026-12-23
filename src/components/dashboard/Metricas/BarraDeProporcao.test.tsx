import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import BarraDeProporcao from "./BarraDeProporcao";

describe("<BarraDeProporcao />", () => {
  it("expõe o percentual como barra de progresso", () => {
    render(<BarraDeProporcao percentual={66.2} rotulo="Confirmada" />);
    const barra = screen.getByRole("progressbar", { name: "Confirmada" });
    expect(barra).toHaveAttribute("value", "66");
    expect(barra.nextElementSibling).toHaveStyle({ width: "66.2%" });
  });

  it.each([
    [-5, "0%"],
    [140, "100%"],
  ])("limita %s a %s", (percentual, largura) => {
    render(<BarraDeProporcao percentual={percentual} rotulo="Limite" />);
    expect(screen.getByRole("progressbar").nextElementSibling).toHaveStyle({
      width: largura,
    });
  });
});
