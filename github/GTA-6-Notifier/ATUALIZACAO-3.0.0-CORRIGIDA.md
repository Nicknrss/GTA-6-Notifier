# GTA 6 Notifier 3.0.0 — build corrigida

Esta build incorpora as correções de histórico central e saúde das fontes, mantendo a implementação corrigida que estava identificada como 3.0.1, mas padronizada para a versão solicitada 3.0.0.

## Correções incluídas
- Desktop Electron, Chromium, Firefox e PWA usam o histórico central `data/history.json`, com fallback local.
- Eventos importados da instalação 2.0.2 são consolidados por URL canônica, preservando IDs de origem e evitando duplicatas na listagem.
- Os 170 registros brutos exportados foram preservados em `data/history-import-raw-170.json`; o histórico de produção e o catálogo de Releases usam registros consolidados.
- Eventos históricos são marcados `historical: true` e `notify: false`, para não disparar notificações retroativas.
- Saúde GitHub sem dados iniciais permanece como aguardando/sem dados, sem fabricar um erro `0/N`.
- Dados centrais e workflow de monitoramento/importação permanecem dentro do pacote do repositório.

## Dados importados
- Registros brutos preservados: 170
- URLs distintas no arquivo exportado: 91
- Releases GitHub canônicos no catálogo final: 90
- Eventos no histórico central final: 91

A importação não substitui credenciais, secrets ou variáveis do GitHub/Cloudflare. A publicação no repositório e o deploy do Worker precisam ser executados pelo proprietário do projeto.
