import type { PontoSerieAcessos } from "@/types/sgpControleAcessos";

const MAXIMO_DE_INTERVALOS = 5;
const MULTIPLICADORES_DO_PASSO = [1, 2, 5, 10];

const numberFormatter = new Intl.NumberFormat("pt-BR");
const milhoesFormatter = new Intl.NumberFormat("pt-BR", {
    maximumFractionDigits: 1,
});

/** Passo "redondo" (1, 2 ou 5 × 10ⁿ) que divide o máximo em até 5 intervalos. */
function calcularPasso(maximo: number): number {
    const passoMinimo = maximo / MAXIMO_DE_INTERVALOS;
    const ordem = 10 ** Math.floor(Math.log10(passoMinimo));
    const multiplicador =
        MULTIPLICADORES_DO_PASSO.find((m) => m * ordem >= passoMinimo) ?? 10;
    return Math.max(1, multiplicador * ordem);
}

/**
 * Ticks do eixo Y em intervalos redondos (ex.: 0, 2k, 4k, 6k, 8k), com o
 * topo acima do maior valor entre os acessos e o limite da fila.
 */
export function calcularTicksAcessos(
    pontos: ReadonlyArray<PontoSerieAcessos>,
): number[] {
    const maximo = Math.max(
        0,
        ...pontos.map((ponto) => Math.max(ponto.total, ponto.limite ?? 0)),
    );
    if (maximo === 0) return [0, 1];

    const passo = calcularPasso(maximo);
    const intervalos = Math.ceil(maximo / passo);
    return Array.from({ length: intervalos + 1 }, (_, i) => i * passo);
}

/**
 * Rótulo curto do eixo: 2000 -> "2k", 2000000 -> "2M". Só a visão com
 * milhões pode ter decimal (1500000 -> "1,5M").
 */
export function formatarTickAcessos(valor: number): string {
    if (valor >= 1_000_000) {
        return `${milhoesFormatter.format(valor / 1_000_000)}M`;
    }
    if (valor >= 1000 && valor % 1000 === 0) {
        return `${valor / 1000}k`;
    }
    return numberFormatter.format(valor);
}
