# GTA 6 Notifier — Monitoramento e histórico central 3.2.1

## O que mudou

- O monitor central consulta os feeds públicos Atom do GitHub em paralelo (até 10 repositórios simultaneamente), em vez de esperar cada repositório sequencialmente.
- Cada feed tem timeout de 18 segundos; uma fonte com erro não impede a coleta das demais.
- A lista central cresce automaticamente com repositórios explicitamente vinculados aos projetos `efforts` e `candidates` do PortWatch.
- O monitor também pesquisa o GitHub por projetos relacionados a GTA 6 para PC usando o `GITHUB_TOKEN` temporário do próprio GitHub Actions. Os resultados passam por filtros de relevância e os feeds são verificados antes de serem considerados fontes monitoradas.
- O catálogo `data/github-releases.json` mantém repositórios, Releases e estado de saúde por fonte.
- Desktop e extensões usam `data/history.json` como histórico principal quando o servidor está disponível. O histórico local é fallback offline. Assim, a contagem exibida não depende dos eventos que cada dispositivo acumulou localmente.
- Desktop e extensões consultam o histórico central em segundo plano e podem notificar Releases novos publicados no servidor. A primeira sincronização estabelece uma linha de base e não dispara notificações retroativas.
- O histórico importado é marcado como histórico e não gera notificações antigas.

## Frequência

- O Cloudflare Worker está configurado para disparar o workflow central a cada 5 minutos (`cloudflare/push-worker/wrangler.toml`).
- O cron do GitHub Actions a cada 15 minutos é apenas um mecanismo de contingência.
- Os aplicativos sincronizam o histórico central durante seus ciclos de monitoramento.

## Publicação obrigatória

1. Envie o conteúdo desta pasta para a raiz do repositório `Nicknrss/GTA-6-Notifier`, preservando `.github`, `cloudflare`, `data`, `desktop`, `extension`, `pwa` e `scripts`.
2. Confirme que o workflow `GTA 6 Notifier — Central Monitor` tem permissão de escrita em Contents.
3. No Cloudflare Worker, mantenha configurados `GITHUB_ACTIONS_TOKEN`, `PUSH_DISPATCH_SECRET` e a variável `PUSH_WORKER_URL` usada pelo workflow. O cron do Worker deve permanecer em `*/5 * * * *`.
4. Execute uma vez o workflow **GTA 6 Notifier — One-time Release History Import** em Actions. Ele importa os Releases históricos dos repositórios conhecidos e descobertos, sem notificações retroativas. Essa etapa é essencial para que a contagem central reflita o histórico completo, em vez de depender dos dados locais de cada PC.
5. Execute manualmente o workflow **GTA 6 Notifier — Central Monitor** uma vez e aguarde a conclusão.
6. Atualize Desktop e extensões nos dispositivos. Quando o endpoint central estiver acessível, todos passam a exibir o mesmo total de Releases e o mesmo histórico.

## Limites importantes

- A descoberta depende de projetos públicos e de metadados/descrições encontrados no PortWatch e no GitHub Search; não existe garantia de encontrar todo projeto relacionado.
- Feeds Atom públicos mostram uma janela limitada dos Releases mais recentes. O importador histórico usa a API REST apenas na etapa manual de importação.
- O GitHub Actions pode atrasar execuções; a frequência de cinco minutos depende do cron do Cloudflare Worker e das credenciais configuradas.
- Repositórios privados ou removidos não podem ser monitorados por feeds públicos.
