import {
    MetricaEmPreparoError,
    STATUS_EM_PREPARO,
} from "@/lib/metricaEmPreparo";
import { useQueryClient } from "@tanstack/react-query";

export const TENTATIVAS_EM_PREPARO = 24;
export const INTERVALO_EM_PREPARO_MS = 5_000;

const TENTATIVAS_PADRAO = 3;

export async function buscarMetrica<T>(
    rota: string,
    mensagemErro: string,
): Promise<T> {
    const res = await fetch(rota);
    if (res.status === STATUS_EM_PREPARO) {
        throw new MetricaEmPreparoError();
    }
    if (!res.ok) {
        throw new Error(mensagemErro);
    }
    return res.json();
}

type Retry =
    | boolean
    | number
    | ((falhas: number, erro: Error) => boolean)
    | undefined;

function retryPadrao(retry: Retry, falhas: number, erro: Error): boolean {
    if (typeof retry === "function") return retry(falhas, erro);
    if (typeof retry === "number") return falhas < retry;
    if (typeof retry === "boolean") return retry;
    return falhas < TENTATIVAS_PADRAO;
}

/**
 * Retry das métricas que podem estar em preparo: tenta a cada 5 s por até
 * 2 min, mantendo o skeleton; os demais erros seguem o padrão do
 * QueryClient.
 */
export function useRetentativaEmPreparo() {
    const padrao = useQueryClient().getDefaultOptions().queries?.retry as Retry;
    return {
        retry: (falhas: number, erro: Error) =>
            erro instanceof MetricaEmPreparoError
                ? falhas < TENTATIVAS_EM_PREPARO
                : retryPadrao(padrao, falhas, erro),
        retryDelay: (falhas: number, erro: Error) =>
            erro instanceof MetricaEmPreparoError
                ? INTERVALO_EM_PREPARO_MS
                : Math.min(1000 * 2 ** falhas, 30_000),
    };
}
