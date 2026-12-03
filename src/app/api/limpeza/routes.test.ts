import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/auth", () => ({ auth: vi.fn() }));
vi.mock("@/actions/_helpers/limpezaMetricas", () => ({
  fetchMetricasLimpeza: vi.fn(),
}));

import { auth } from "@/lib/auth";
import { fetchMetricasLimpeza } from "@/actions/_helpers/limpezaMetricas";

import { GET } from "./metricas/route";

const mockedAuth = vi.mocked(auth);
const sessao = { user: { id: "1" } } as never;
const req = { url: "http://localhost/api/limpeza/metricas" } as Request;

beforeEach(() => {
  vi.clearAllMocks();
});

describe("GET /api/limpeza/metricas", () => {
  it("retorna 401 quando não autenticado", async () => {
    mockedAuth.mockResolvedValueOnce(null as never);

    const res = await GET(req);

    expect(res.status).toBe(401);
    expect(fetchMetricasLimpeza).not.toHaveBeenCalled();
  });

  it("retorna 200 com o corpo do helper", async () => {
    mockedAuth.mockResolvedValueOnce(sessao);
    vi.mocked(fetchMetricasLimpeza).mockResolvedValueOnce({ ok: true } as never);

    const res = await GET(req);

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
  });

  it("retorna 500 quando o helper lança (cache frio)", async () => {
    mockedAuth.mockResolvedValueOnce(sessao);
    vi.mocked(fetchMetricasLimpeza).mockRejectedValueOnce(
      new Error("Métricas do Limpeza ainda indisponíveis"),
    );

    const res = await GET(req);

    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({
      error: "Métricas do Limpeza ainda indisponíveis",
    });
  });
});
