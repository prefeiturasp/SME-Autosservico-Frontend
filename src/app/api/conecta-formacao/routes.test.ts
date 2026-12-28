import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/auth", () => ({ auth: vi.fn() }));
vi.mock("@/actions/_helpers/conectaFormacaoMetricas", () => ({
  fetchMetricasConectaFormacao: vi.fn(),
}));

import { auth } from "@/lib/auth";
import { fetchMetricasConectaFormacao } from "@/actions/_helpers/conectaFormacaoMetricas";

import { GET } from "./metricas/route";

const mockedAuth = vi.mocked(auth);
const mockedFetcher = vi.mocked(fetchMetricasConectaFormacao);
const sessao = { user: { id: "1" } } as never;

const req = () =>
  ({
    url: "http://localhost/api/conecta-formacao/metricas?dre=108100",
  }) as unknown as Request;

beforeEach(() => {
  vi.clearAllMocks();
});

describe("GET /api/conecta-formacao/metricas", () => {
  it("retorna 401 quando não autenticado", async () => {
    mockedAuth.mockResolvedValueOnce(null as never);
    const res = await GET(req());
    expect(res.status).toBe(401);
    expect(mockedFetcher).not.toHaveBeenCalled();
  });

  it("retorna 200 com o corpo do helper e repassa os filtros", async () => {
    mockedAuth.mockResolvedValueOnce(sessao);
    mockedFetcher.mockResolvedValueOnce({ ok: true } as never);
    const res = await GET(req());
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(mockedFetcher.mock.calls[0][0].get("dre")).toBe("108100");
  });

  it("retorna 500 quando o helper lança (cache frio)", async () => {
    mockedAuth.mockResolvedValueOnce(sessao);
    mockedFetcher.mockRejectedValueOnce(
      new Error("Métricas do Conecta Formação ainda indisponíveis"),
    );
    const res = await GET(req());
    expect(res.status).toBe(500);
    expect((await res.json()).error).toBe(
      "Métricas do Conecta Formação ainda indisponíveis",
    );
  });
});
