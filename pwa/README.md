# GTA 6 Notifier PWA 3.0.0

Painel web/mobile que consome os JSONs centrais publicados em `data/`: histórico, catálogo de Releases, progresso PortWatch e ranking. A lista de repositórios é carregada dinamicamente de `github-releases.json`, não fica limitada a uma lista fixa de oito projetos.

## VILauncher
A página inicial destaca o VILauncher, projeto independente da comunidade. O cartão oferece download portátil oficial para Windows, página de Releases para instalador e outras plataformas, e link do repositório.

## Sincronização
A PWA atualiza os dados centrais a cada 60 segundos enquanto está aberta. O monitor central do GitHub Actions é responsável por consultar os feeds e publicar os JSONs.

## Push
O Web Push depende do Worker Cloudflare, das chaves VAPID e da variável `PUSH_API_BASE` configurada após o deploy. Consulte `cloudflare/push-worker/README.md` e `ATUALIZACAO-3.0.0-DEFINITIVA.md`.
