import React from "react";

import { render, screen, fireEvent } from "@testing-library/react";
import {
    beforeEach,
    describe,
    expect,
    it,
    vi,
    type Mock as ViMock,
} from "vitest";
import { AppSidebar } from "./app-sidebar";

// ✅ Mock do matchMedia diretamente no teste
Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: vi.fn().mockImplementation((query) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
    })),
});

// ✅ Mock do Next/Image

vi.mock("next/image", () => ({
    default: (props: Record<string, unknown>) => {
        // eslint-disable-next-line @next/next/no-img-element, @typescript-eslint/no-unused-vars
        const { priority, fetchPriority, fill, ...rest } = props || {};
        return (
            // eslint-disable-next-line @next/next/no-img-element
            <img alt={typeof rest.alt === "string" ? rest.alt : ""} {...rest} />
        );
    },
}));

// ✅ Mock do LogoDevops com width e height
vi.mock("@/assets/images/logo_devops.webp", () => ({
    default: {
        src: "/logo_devops.webp",
        width: 108,
        height: 80,
    },
}));

// 🔹 Mock do Zustand store
vi.mock("@/states/dashboard", () => {
    return {
        __esModule: true,
        default: vi.fn(),
    };
});

// 🔹 Mock dos ícones
vi.mock("@/assets/icons/SidebarAscom", () => ({
    default: () => <div>IconASCOM</div>,
}));
vi.mock("@/assets/icons/SidebarCodae", () => ({
    default: () => <div>IconCODAE</div>,
}));
vi.mock("@/assets/icons/SidebarCogep", () => ({
    default: () => <div>IconCOGEP</div>,
}));
vi.mock("@/assets/icons/SidebarCoped", () => ({
    default: () => <div>IconCOPED</div>,
}));
vi.mock("@/assets/icons/SidebarCoplan", () => ({
    default: () => <div>IconCOPLAN</div>,
}));
vi.mock("@/assets/icons/SidebarCotic", () => ({
    default: () => <div>IconCOTIC</div>,
}));
vi.mock("@/assets/icons/SidebarEmforpef", () => ({
    default: () => <div>IconEMFORPEF</div>,
}));
vi.mock("@/assets/icons/SidebarGipe", () => ({
    default: () => <div>IconGIPE</div>,
}));


// ✅ Mock do next/navigation (App Router)
const mockRouterPush = vi.fn();
let mockPathname = "/dashboard";
vi.mock("next/navigation", () => ({
    useRouter: () => ({ push: mockRouterPush }),
    usePathname: () => mockPathname,
}));

// ✅ Mock do NextAuth/useSession com perfis válidos
vi.mock("next-auth/react", () => {
    return {
        __esModule: true,
        useSession: vi.fn(() => ({
            data: {
                user: {
                    nome: "Usuário Teste",
                    cpf: "00000000000",
                    email: "teste@teste.com",
                    login: "123456",
                    situacaoUsuario: 1,
                    situacaoGrupo: 1,
                    visoes: ["UE"],
                    perfis_por_sistema: [
                        {
                            sistema: 1008,
                            perfis: ["COPED", "COPLAN"],
                        },
                    ],
                },
            },
            status: "authenticated",
        })),
    };
});


import useDashboardStore from "@/states/dashboard";
import { useSession } from "next-auth/react";
import { SidebarProvider } from "../../ui/sidebar";

const mockSetActiveItem = vi.fn();

describe("<AppSidebar />", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        mockPathname = "/dashboard";
        (useDashboardStore as unknown as ViMock).mockImplementation(
            (selector) => {
                return selector({
                    activeItem: null,
                    setActiveItem: mockSetActiveItem,
                });
            }
        );
    });

    const renderWithSidebarProvider = (ui: React.ReactNode) =>
        render(<SidebarProvider>{ui}</SidebarProvider>);

    it("deve renderizar apenas os itens permitidos (baseado nos perfis do sistema 1008)", () => {
        renderWithSidebarProvider(<AppSidebar />);
        expect(screen.getByText("COPED")).toBeInTheDocument();
        expect(screen.getByText("COPLAN")).toBeInTheDocument();
        expect(screen.getByText("Sair")).toBeInTheDocument();
    });

    it("não acrescenta margem vertical nos itens do menu", () => {
        renderWithSidebarProvider(<AppSidebar />);

        const itens = screen
            .getAllByRole("listitem")
            .filter((item) => item.dataset.sidebar === "menu-item");
        expect(itens.length).toBeGreaterThan(0);
        itens.forEach((item) => expect(item).not.toHaveClass("my-1"));
    });

    it("mostra Perfil e Sair lado a lado, na mesma linha", () => {
        renderWithSidebarProvider(<AppSidebar />);

        const acoes = screen.getByTestId("btn-perfil").parentElement;
        expect(screen.getByTestId("btn-logout").parentElement).toBe(acoes);
        expect(acoes).toHaveClass("flex-row");
    });

    it("mostra só as coordenadorias do perfil, sem liberar COPED e COPLAN", () => {
        vi.mocked(useSession).mockReturnValueOnce({
            data: {
                user: { perfis_por_sistema: [{ sistema: 1008, perfis: ["CODAE"] }] },
            },
            status: "authenticated",
        } as never);

        renderWithSidebarProvider(<AppSidebar />);

        expect(screen.getByText("CODAE")).toBeInTheDocument();
        expect(screen.queryByText("COPED")).not.toBeInTheDocument();
        expect(screen.queryByText("COPLAN")).not.toBeInTheDocument();
        expect(screen.queryByText("ASCOM")).not.toBeInTheDocument();
    });

    it("não mostra coordenadorias enquanto a sessão carrega", () => {
        vi.mocked(useSession).mockReturnValueOnce({
            data: null,
            status: "loading",
        } as never);

        renderWithSidebarProvider(<AppSidebar />);

        expect(screen.queryByText("COPED")).not.toBeInTheDocument();
        expect(mockSetActiveItem).not.toHaveBeenCalled();
        const acoes = screen.getByTestId("btn-perfil").parentElement;
        expect(screen.getByTestId("btn-logout").parentElement).toBe(acoes);
        expect(acoes).toHaveClass("flex-row");
    });

    it("deve chamar setActiveItem ao clicar em um item permitido", () => {
        renderWithSidebarProvider(<AppSidebar />);
        fireEvent.click(screen.getByText("COPED"));
        expect(mockSetActiveItem).toHaveBeenCalledWith(
            expect.objectContaining({
                title: "COPED",
                subTitle: "Coordenadoria Pedagógica",
                url: "#",
            })
        );
    });

    it("não navega ao clicar em um item quando já está no dashboard", () => {
        mockPathname = "/dashboard";
        renderWithSidebarProvider(<AppSidebar />);
        fireEvent.click(screen.getByText("COPED"));
        expect(mockRouterPush).not.toHaveBeenCalled();
    });

    it("navega para /dashboard ao clicar em um item fora do dashboard", () => {
        mockPathname = "/perfil";
        renderWithSidebarProvider(<AppSidebar />);
        fireEvent.click(screen.getByText("COPED"));
        expect(mockRouterPush).toHaveBeenCalledWith("/dashboard");
    });

    it("deve marcar o item como ativo quando activeItem.title corresponder", () => {
        (useDashboardStore as unknown as ViMock).mockImplementation(
            (selector) => {
                return selector({
                    activeItem: { title: "COPED" },
                    setActiveItem: mockSetActiveItem,
                });
            }
        );

        renderWithSidebarProvider(<AppSidebar />);
        const button = screen.getByTestId("sidebar-button-coped");
        expect(button).toHaveClass("bg-[#3B82F6]", "text-white");
    });

    it("renderiza corretamente quando a sidebar está fechada e abre ao clicar no ícone de hamburguer", () => {
        (useDashboardStore as unknown as ViMock).mockImplementation(
            (selector) => {
                return selector({
                    activeItem: { title: "COPED" },
                    setActiveItem: mockSetActiveItem,
                });
            }
        );

        renderWithSidebarProvider(<AppSidebar />);

        const closeButton = screen.getByTestId("icon-close").closest("button")!;
        fireEvent.click(closeButton);

        const openButton = screen.getByTestId("icon-open").closest("button")!;
        fireEvent.click(openButton);

        expect(screen.getByText("COPED")).toBeInTheDocument();
    });
});
