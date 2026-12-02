vi.mock("server-only", () => ({}));
vi.mock("@/lib/bff.server", () => ({ bffGet: vi.fn() }));

import { bffGet } from "@/lib/bff.server";
import { fetchMetricasSigla } from "./siglaMetricas";

const mockBffGet = vi.mocked(bffGet);

// Recorte do contrato de homologação (27/11/2026).
const CONTRATO = {
  atualizado_em: "2026-11-27T13:05:41.120394+00:00",
  convocacao: { criadas: 49, em_andamento: 24, finalizadas: 2 },
  candidatos: {
    habilitados: 13177,
    convocados: 786,
    reconvocados: 53,
    realizaram_escolha: 126,
    nao_realizaram_escolha: 39,
    pendentes_escolha: 568,
    autorizacoes_publicadas: 998,
    nao_convocados: 12391,
  },
  vagas: { importadas: 4924, disponiveis: 4926, preenchidas: 104, remanescentes: 4820 },
  escolhas: {
    realizadas: 126,
    nao_realizadas: 39,
    alteradas_acao_judicial: 0,
    percentual_vagas_preenchidas: 2.5,
  },
  gestao: {
    convocacoes_por_concurso: [{ label: "PROF ENS FUND II", value: 4 }],
    convocacoes_por_cargo: [{ label: "PROF ENS FUND II", value: 4 }],
    convocacoes_por_ano: [{ label: "2026", value: 786 }],
    escolhas_por_dre: [
      { label: "Butantã", value: 31 },
      { label: "Penha", value: 12 },
    ],
  },
  relatorios: {
    gerados_por_tipo: [
      { tipo: "LAUDA_VAGAS", label: "Laudas de Vagas", value: 52 },
      { tipo: "ATA_ESCOLHA", label: "Atas de Escolha", value: 0 },
    ],
    total_gerados: 310,
  },
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe("fetchMetricasSigla", () => {
  it("chama o endpoint de métricas do SIGLA no BFF", async () => {
    mockBffGet.mockResolvedValueOnce(CONTRATO);

    await fetchMetricasSigla();

    expect(mockBffGet).toHaveBeenCalledWith("/api/v1/sigla/metricas/");
  });

  it("converte os blocos de status para os cards", async () => {
    mockBffGet.mockResolvedValueOnce(CONTRATO);

    const r = await fetchMetricasSigla();

    expect(r.convocacaoStatusGeral.items).toEqual([
      { label: "Criadas", value: 49, variant: "neutral" },
      { label: "Em andamento", value: 24, variant: "warning" },
      { label: "Finalizadas", value: 2, variant: "success" },
    ]);
    expect(r.candidatosStatusGeral.items).toHaveLength(8);
    expect(r.candidatosStatusGeral.items[6]).toEqual({
      label: "Candidatos autorizados",
      value: 998,
      variant: "neutral",
    });
    expect(r.candidatosStatusGeral.items[7]).toEqual({
      label: "Candidatos não convocados",
      value: 12391,
      variant: "normal",
    });
    expect(r.fluxoDeVagas.items.map((item) => item.value)).toEqual([
      4924, 4926, 104, 4820,
    ]);
    expect(r.escolhasStatusGeral.items.map((item) => item.value)).toEqual([
      126, 39, 0,
    ]);
    expect(r.percentualVagasPreenchidas).toEqual({
      items: [],
      progressPercentage: 2.5,
    });
  });

  it("converte as tabelas de gestão", async () => {
    mockBffGet.mockResolvedValueOnce(CONTRATO);

    const r = await fetchMetricasSigla();

    expect(r.convocacoesPorConcurso).toEqual([
      { label: "PROF ENS FUND II", value: 4 },
    ]);
    expect(r.convocacoesPorCargo).toEqual([
      { label: "PROF ENS FUND II", value: 4 },
    ]);
    expect(r.convocacoesPorAno).toEqual([{ label: "2026", value: 786 }]);
    expect(r.escolhasPorDre).toEqual([
      { label: "Butantã", value: 31 },
      { label: "Penha", value: 12 },
    ]);
  });

  it("relatórios trazem os tipos e só o total gerado", async () => {
    mockBffGet.mockResolvedValueOnce(CONTRATO);

    const r = await fetchMetricasSigla();

    expect(r.relatoriosGerados.items).toEqual([
      { label: "Laudas de Vagas", value: 52, variant: "neutral" },
      { label: "Atas de Escolha", value: 0, variant: "neutral" },
    ]);
    expect(r.relatoriosTotais.items).toEqual([
      { label: "Total de relatórios gerados", value: 310, variant: "neutral" },
    ]);
  });

  it("lança erro com o cache frio no BFF (atualizado_em nulo)", async () => {
    mockBffGet.mockResolvedValueOnce({
      atualizado_em: null,
      convocacao: null,
      candidatos: null,
      vagas: null,
      escolhas: null,
      gestao: null,
      relatorios: null,
    });

    await expect(fetchMetricasSigla()).rejects.toThrow(
      "Métricas do SIGLA ainda indisponíveis",
    );
  });

  it("lança erro quando algum bloco veio nulo", async () => {
    mockBffGet.mockResolvedValueOnce({ ...CONTRATO, gestao: null });

    await expect(fetchMetricasSigla()).rejects.toThrow(
      "Métricas do SIGLA ainda indisponíveis",
    );
  });
});
