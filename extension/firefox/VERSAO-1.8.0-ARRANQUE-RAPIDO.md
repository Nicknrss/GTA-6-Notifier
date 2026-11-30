# Ajuste de carregamento inicial — 1.8.0

- Na instalação e ao iniciar o navegador, a extensão faz uma varredura inicial de todos os repositórios identificados no PortWatch e da lista fixa.
- A varredura inicial usa até 6 consultas simultâneas para preencher os estados sem esperar um minuto entre cada repositório.
- Depois da varredura inicial, o monitor volta à rotação normal de um repositório por minuto.
- A primeira leitura cria a linha de base dos releases existentes e não deve gerar notificações retroativas.
