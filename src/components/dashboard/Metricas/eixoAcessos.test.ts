import type { PontoSerieAcessos } from "@/types/sgpControleAcessos";
import { calcularTicksAcessos, formatarTickAcessos } from "./eixoAcessos";

const ponto = (
    total: number,
    limite: number | null = null,
): PontoSerieAcessos => ({
    label: "00:00",
    total,
    emFilaMax: 0,
    filaAtiva: false,
    limite,
});

describe("calcularTicksAcessos", () => {
    it("divide a visão por hora de 2k em 2k", () => {
        expect(calcularTicksAcessos([ponto(1200), ponto(7300, 7500)])).toEqual([
            0, 2000, 4000, 6000, 8000,
        ]);
    });

    it("usa o limite da fila quando ele passa do total", () => {
        expect(calcularTicksAcessos([ponto(3000, 9500)])).toEqual([
            0, 2000, 4000, 6000, 8000, 10000,
        ]);
    });

    it("série zerada não quebra o domínio", () => {
        expect(calcularTicksAcessos([])).toEqual([0, 1]);
        expect(calcularTicksAcessos([ponto(0)])).toEqual([0, 1]);
    });

    it("aumenta o passo para volumes maiores", () => {
        expect(calcularTicksAcessos([ponto(2_300_000)])).toEqual([
            0, 500_000, 1_000_000, 1_500_000, 2_000_000, 2_500_000,
        ]);
    });

    it("volumes pequenos usam passo inteiro", () => {
        expect(calcularTicksAcessos([ponto(3)])).toEqual([0, 1, 2, 3]);
    });
});

describe("formatarTickAcessos", () => {
    it.each([
        [0, "0"],
        [500, "500"],
        [2000, "2k"],
        [10000, "10k"],
        [1500, "1.500"],
        [1_500_000, "1,5M"],
        [2_000_000, "2M"],
    ])("%d -> %s", (valor, esperado) => {
        expect(formatarTickAcessos(valor)).toBe(esperado);
    });
});
