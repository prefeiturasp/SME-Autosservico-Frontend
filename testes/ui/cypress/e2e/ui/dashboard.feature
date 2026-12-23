# language: pt
Funcionalidade: Dashboard

  Contexto:
    Dado que eu acesso o sistema
    Quando eu informo o RF do tipo "rf_valido" e a senha do tipo "senha_valida"
    E clico no botão de acessar
    Então o resultado esperado para o cenário "Login válido padrão" deve ser exibido

  Esquema do Cenário: Validar card de lançamentos "<menu>" 
    Quando clico no item "<menu>" do sidebar
    Então o card de "Lançamentos" deve estar visível
    E deve exibir a versão e data de realização
    
    Exemplos:
      | menu   |
      | ASCOM  |
      | CODAE  |
      | COPED  |
      | COPLAN |
      | COSERV |
      | GIPE   |

  Esquema do Cenário: Validar disponibilidade do ambiente "<menu>" 
    Quando clico no item "<menu>" do sidebar
    Então o card de "Disponibilidade do ambiente" deve estar visível
    E o status do ambiente deve ser "Disponível"

    Exemplos:
      | menu   |
      | ASCOM  |
      | CODAE  |
      | COPED  |
      | COPLAN |
      | COSERV |
      | GIPE   |

  Esquema do Cenário: Validar saúde do servidor "<menu>" 
    Então o card de "Saúde do servidor" deve estar visível
    E deve exibir os serviços "Fila" e "API Service"

    Exemplos:
      | menu   |
      | ASCOM  |
      | CODAE  |
      | COPED  |
      | COPLAN |
      | COSERV |
      | GIPE   |

  Esquema do Cenário: Validar banco de dados "<menu>" 
    Então o card de "Banco de dados" deve estar visível
    E o banco deve estar com status "Disponível"

    Exemplos:
      | menu   |
      | ASCOM  |
      | CODAE  |
      | COPED  |
      | COPLAN |
      | COSERV |
      | GIPE   |

  Esquema do Cenário: Validar listagem de bugs "<menu>" 
    Então o card de "Bugs" deve estar visível
    E a tabela de bugs deve conter registros

    Exemplos:
      | menu   |
      | ASCOM  |
      | CODAE  |
      | COPED  |
      | COPLAN |
      | COSERV |
      | GIPE   |

  Esquema do Cenário: Validar card de usuários com acesso "<menu>" 
    Então o card de "Usuários com acesso" deve estar visível

    Exemplos:
      | menu   |
      | ASCOM  |
      | CODAE  |
      | COPED  |
      | COPLAN |
      | COSERV |
      | GIPE   |

  Esquema do Cenário: Validar colunas da tabela de bugs "<menu>" 
    Então o card de "Bugs" deve estar visível
    E a tabela de bugs deve exibir as colunas "Código", "Título", "Status" e "Classificação"
    
    Exemplos:
      | menu   |
      | ASCOM  |
      | CODAE  |
      | COPED  |
      | COPLAN |
      | COSERV |
      | GIPE   |

  Esquema do Cenário: Validar indicadores de contagem de bugs "<menu>" 
    Então o card de "Bugs" deve estar visível
    E devo visualizar os indicadores "Bugs do Ciclo", "Abertos", "Em andamento", "Resolvidos" e "Tempo médio de atendimento"
    
    Exemplos:
      | menu   |
      | ASCOM  |
      | CODAE  |
      | COPED  |
      | COPLAN |
      | COSERV |
      | GIPE   |