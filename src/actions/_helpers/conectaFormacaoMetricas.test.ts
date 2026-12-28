import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/bff.server", () => ({ bffGet: vi.fn() }));

import { bffGet } from "@/lib/bff.server";
import {
  fetchMetricasConectaFormacao,
  filtrosDoBff,
} from "./conectaFormacaoMetricas";

const mockBffGet = vi.mocked(bffGet);

const CONTRATO = {
  atualizado_em: "2026-12-08T10:00:00-03:00",
  filtros: {
    data_inicio: "2026-11-01",
    data_fim: "2026-12-01",
    periodo_anterior_inicio: "2026-10-01",
    dre: null,
  },
  dres: [
    {
      codigo: "108100",
      abreviacao: "DRE - BT",
      nome: "DIRETORIA REGIONAL DE EDUCACAO BUTANTA",
    },
    {
      codigo: "090506",
      abreviacao: "DRE - JT",
      nome: "DIRETORIA REGIONAL DE EDUCACAO JACANA/TREMEMBE",
    },
    { codigo: "999999", abreviacao: "DRE - XX", nome: "" },
  ],
  usuarios: { acessaram_30_dias: 11082, cadastrados: 99932 },
  propostas: {
    periodo: 35,
    periodo_anterior: 45,
    historico: 711,
    por_situacao: [
      { situacao: 1, descricao: "Publicada", quantidade: 9 },
      { situacao: 2, descricao: "Rascunho", quantidade: 3 },
      { situacao: 9, descricao: "Aprovada", quantidade: 23 },
      { situacao: 10, descricao: "Recusada", quantidade: 0 },
    ],
  },
  inscricoes: {
    periodo: 17236,
    periodo_anterior: 20306,
    historico: 361467,
    por_situacao: [
      { situacao: 1, descricao: "Confirmada", quantidade: 11410 },
      { situacao: 2, descricao: "Enviada", quantidade: 5826 },
    ],
  },
};

// Fallback do BFF com o cache frio: a task acabou de ser disparada.
const PENDENTE = {
  ...CONTRATO,
  atualizado_em: null,
  dres: null,
  usuarios: null,
  propostas: null,
  inscricoes: null,
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe("filtrosDoBff", () => {
  it("repassa só os filtros conhecidos e preenchidos", () => {
    const params = filtrosDoBff(
      new URLSearchParams(
        "data_inicio=2026-05-01&data_fim=2026-06-01&dre=&ue=019715",
      ),
    );
    expect(params.toString()).toBe("data_inicio=2026-05-01&data_fim=2026-06-01");
  });
});

describe("fetchMetricasConectaFormacao", () => {
  it("consulta o BFF sem query no cenário padrão", async () => {
    mockBffGet.mockResolvedValueOnce(CONTRATO);
    await fetchMetricasConectaFormacao(new URLSearchParams());
    expect(mockBffGet).toHaveBeenCalledWith("/api/v1/conecta-formacao/metricas/");
  });

  it("repassa os filtros ao BFF", async () => {
    mockBffGet.mockResolvedValueOnce(CONTRATO);
    await fetchMetricasConectaFormacao(new URLSearchParams("dre=108100"));
    expect(mockBffGet).toHaveBeenCalledWith(
      "/api/v1/conecta-formacao/metricas/?dre=108100",
    );
  });

  it("converte o contrato para o formato da tela", async () => {
    mockBffGet.mockResolvedValueOnce(CONTRATO);
    const dados = await fetchMetricasConectaFormacao(new URLSearchParams());

    expect(dados.usuarios).toEqual({
      acessaram30Dias: 11082,
      cadastrados: 99932,
    });
    expect(dados.inscricoes).toEqual({
      periodo: 17236,
      periodoAnterior: 20306,
      historico: 361467,
      porSituacao: [
        { descricao: "Confirmada", quantidade: 11410 },
        { descricao: "Enviada", quantidade: 5826 },
      ],
    });
  });

  it("ordena as situações da maior para a menor, mantendo as zeradas", async () => {
    mockBffGet.mockResolvedValueOnce(CONTRATO);
    const { propostas } = await fetchMetricasConectaFormacao(
      new URLSearchParams(),
    );
    expect(propostas.porSituacao.map((s) => s.descricao)).toEqual([
      "Aprovada",
      "Publicada",
      "Rascunho",
      "Recusada",
    ]);
  });

  it("usa o nome conhecido da DRE; fora da lista, o nome curto ou a abreviação", async () => {
    mockBffGet.mockResolvedValueOnce(CONTRATO);
    const { dres } = await fetchMetricasConectaFormacao(new URLSearchParams());
    expect(dres).toEqual([
      { value: "108100", label: "DRE Butantã" },
      { value: "090506", label: "DRE JACANA/TREMEMBE" },
      { value: "999999", label: "DRE - XX" },
    ]);
  });

  it("lança com o cache frio, para o card não mostrar zero", async () => {
    mockBffGet.mockResolvedValueOnce(PENDENTE);
    await expect(
      fetchMetricasConectaFormacao(new URLSearchParams()),
    ).rejects.toThrow("Métricas do Conecta Formação ainda indisponíveis");
  });

  it("lança quando um bloco vem nulo", async () => {
    mockBffGet.mockResolvedValueOnce({ ...CONTRATO, inscricoes: null });
    await expect(
      fetchMetricasConectaFormacao(new URLSearchParams()),
    ).rejects.toThrow("Métricas do Conecta Formação ainda indisponíveis");
  });
});
