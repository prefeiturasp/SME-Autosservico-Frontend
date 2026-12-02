vi.mock("server-only", () => ({}));
vi.mock("@/lib/auth", () => ({ auth: vi.fn() }));
vi.mock("@/actions/_helpers/siglaMetricas", () => ({
  fetchMetricasSigla: vi.fn(),
}));

import { auth } from "@/lib/auth";
import { fetchMetricasSigla } from "@/actions/_helpers/siglaMetricas";

import { GET } from "./metricas/route";

const mockedAuth = vi.mocked(auth);
const sessao = { user: { id: "1" } } as never;
const req = { url: "http://localhost/api/sigla/metricas" } as Request;

beforeEach(() => {
  vi.clearAllMocks();
});

describe("GET /api/sigla/metricas", () => {
  it("retorna 401 quando não autenticado", async () => {
    mockedAuth.mockResolvedValueOnce(null as never);

    const res = await GET(req);

    expect(res.status).toBe(401);
    expect(fetchMetricasSigla).not.toHaveBeenCalled();
  });

  it("retorna 200 com o corpo do helper", async () => {
    mockedAuth.mockResolvedValueOnce(sessao);
    vi.mocked(fetchMetricasSigla).mockResolvedValueOnce({ ok: true } as never);

    const res = await GET(req);

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
  });

  it("retorna 500 quando o helper lança (cache frio)", async () => {
    mockedAuth.mockResolvedValueOnce(sessao);
    vi.mocked(fetchMetricasSigla).mockRejectedValueOnce(
      new Error("Métricas do SIGLA ainda indisponíveis"),
    );

    const res = await GET(req);

    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({
      error: "Métricas do SIGLA ainda indisponíveis",
    });
  });
});
