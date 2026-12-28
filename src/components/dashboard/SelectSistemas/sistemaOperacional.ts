// Sistemas que aparecem separados no seletor, mas rodam dentro de outro:
// o Operacional (releases, banco, bugs, usuários com acesso) é o do sistema hospedeiro.
const SISTEMA_OPERACIONAL_POR_SISTEMA: Record<string, string> = {
    "Portal de Talentos e Oportunidades": "Intranet",
};

export function getSistemaOperacional(nome: string): string {
    return SISTEMA_OPERACIONAL_POR_SISTEMA[nome] ?? nome;
}
