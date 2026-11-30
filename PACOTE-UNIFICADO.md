# GTA 6 Notifier 3.0.0 — pacote unificado

- `extension/chromium`: extensão para Chrome, Edge, Brave e outros navegadores Chromium.
- `extension/firefox`: extensão para Firefox.
- `desktop/GTA-6-Notifier-Desktop-3.0.0/app`: código-fonte do aplicativo Electron para Windows.
- `scripts`: monitor central e importador histórico.
- `data`: JSONs centrais consumidos pelos clientes.
- `cloudflare/push-worker`: Worker opcional de Push/dispatch.
- `pwa`: painel web/mobile.

Para carregar a extensão, selecione a pasta do navegador que contém `manifest.json`. Para gerar o Desktop, use Node.js 20+ e execute `npm ci` e `npm run dist` na pasta `desktop/GTA-6-Notifier-Desktop-3.0.0/app`, em Windows.
