# GTA 6 Notifier Desktop 1.8.0 — Nicknrss

- Pesquisa local de repositórios monitorados por nome ou owner/repo.
- Pesquisa do ranking PortWatch por nome/identificador do projeto.
- Gráfico alinhado ao ranking PortWatch: um ponto por participante do snapshot, em vez do histórico curto do líder (que podia mostrar apenas 91 → 90).
- Monitoramento GitHub permanece baseado nos feeds Atom públicos.

Validação realizada: sintaxe JavaScript e estrutura dos manifests. A execução real depende da instalação das dependências e de teste no Windows.


## Carregamento inicial rápido (paridade com a extensão 1.8.0)

- Ao iniciar o Desktop, descobre os projetos do PortWatch e consulta todos os repositórios GitHub identificados em paralelo, com limite de 6 consultas simultâneas.
- A primeira leitura estabelece a linha de base dos releases existentes, sem notificações retroativas.
- Após a varredura inicial, o monitor volta à rotação normal de um repositório por minuto.
- O monitoramento permanece no processo de serviço do Electron, independente de a janela principal estar em primeiro plano.
