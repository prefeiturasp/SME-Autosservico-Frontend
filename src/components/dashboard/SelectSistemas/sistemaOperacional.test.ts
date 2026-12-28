import { getSistemaOperacional } from "./sistemaOperacional";

describe("getSistemaOperacional", () => {
    it("devolve a Intranet para o Portal de Talentos e Oportunidades", () => {
        expect(getSistemaOperacional("Portal de Talentos e Oportunidades")).toBe("Intranet");
    });

    it("devolve o próprio nome para sistemas sem hospedeiro", () => {
        expect(getSistemaOperacional("SGP")).toBe("SGP");
        expect(getSistemaOperacional("")).toBe("");
    });
});
