// Com o cache do BFF frio, a métrica volta sem `atualizado_em` enquanto a
// task coleta os dados. A rota responde 202 e o hook segue tentando, com o
// skeleton na tela, em vez de mostrar zeros.
export const STATUS_EM_PREPARO = 202;

export class MetricaEmPreparoError extends Error {
    constructor() {
        super("Os dados ainda estão sendo preparados.");
        this.name = "MetricaEmPreparoError";
    }
}
