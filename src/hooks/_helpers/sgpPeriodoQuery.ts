import { decodificarPeriodoSgp } from "@/lib/sgpPeriodo";
import { useQuery } from "@tanstack/react-query";
import {
    buscarMetrica,
    useRetentativaEmPreparo,
} from "./metricaEmPreparoQuery";

export type SgpPeriodoOptions = {
    systemName: string;
    periodo?: string;
};

export function useSgpPeriodoQuery<T>(
    queryKeyPrefix: string,
    rota: string,
    { systemName, periodo }: SgpPeriodoOptions,
) {
    const filtro = periodo ? decodificarPeriodoSgp(periodo) : undefined;
    const retentativa = useRetentativaEmPreparo();
    return useQuery<T>({
        queryKey: [queryKeyPrefix, systemName, periodo],
        enabled: !!systemName && !!filtro,
        refetchOnWindowFocus: false,
        ...retentativa,
        queryFn: () => {
            const params = new URLSearchParams({
                ano_letivo: String(filtro?.anoLetivo),
                bimestre: String(filtro?.bimestre),
                segmento: String(filtro?.segmento),
            });
            if (filtro?.semestre)
                params.set("semestre", String(filtro.semestre));
            return buscarMetrica<T>(
                `${rota}?${params}`,
                `Falha ao buscar métrica do SGP (${queryKeyPrefix})`,
            );
        },
    });
}
