# GTA 6 Notifier 3.0.0 — versão definitiva

## Bases utilizadas
- Desktop: código-fonte do pacote `GTA-6-Notifier-Desktop-2.0.2-HOTFIX` enviado pelo mantenedor, preservando seus recursos mais recentes.
- Extensão: código-fonte do pacote `GTA-6-Notifier-Extension-2.0.2-HOTFIX` enviado pelo mantenedor, distribuído separadamente para Chromium e Firefox.
- Monitor central: descoberta de repositórios via PortWatch e GitHub Search no servidor, consulta paralela dos feeds Atom e importação histórica via GitHub Actions.

## VILauncher em destaque
- Cartão destacado na página inicial do Desktop, extensões e PWA.
- Download portátil oficial do Windows: `https://github.com/dazacode/vilauncher/releases/latest/download/VILauncher.exe`.
- Página oficial de Releases para instalador Windows, macOS e Linux: `https://github.com/dazacode/vilauncher/releases/latest`.
- Repositório `dazacode/vilauncher` incluído na lista central e no importador histórico.
- O projeto é creditado e identificado como independente; não há alegação de parceria ou endosso.

## Histórico e consistência
- O histórico central é a fonte principal quando disponível; o histórico local é fallback offline.
- Releases do catálogo central ausentes do histórico são acrescentados com deduplicação por URL canônica.
- Contagens usam o mesmo conjunto central entre dispositivos.
- O botão de limpar histórico fica desabilitado quando o histórico compartilhado está acessível.
- Eventos históricos e `notify:false` não disparam notificações retroativas.

## Correções da revisão
- A allowlist HTTPS do Desktop explicita `api.github.com`, usado pelo atualizador existente.
- Leitura dos JSONs centrais no Desktop usa a ponte HTTPS segura do Electron, em vez de `fetch` direto no contexto `file://`.
- Os links do VILauncher apontam diretamente para os destinos oficiais e não executam código remoto.

## Publicação
1. Envie o conteúdo de `GTA-6-Notifier-main/` para a raiz do repositório.
2. Confira GitHub Actions com permissão de escrita em Contents.
3. Execute `GTA 6 Notifier — One-time Release History Import`.
4. Execute `GTA 6 Notifier — Central Monitor`.
5. Atualize o Worker Cloudflare se o cron de 5 minutos for utilizado.

Este ZIP contém código-fonte. Não contém instalador Desktop `.exe` compilado. O build deve ser gerado em Windows com `npm ci` e `npm run dist` na pasta Desktop.
