# GTA 6 Notifier 3.0.0 — pacote unificado corrigido

- `desktop/GTA-6-Notifier-Desktop-3.0.0/app`: aplicativo Electron para Windows.
- `extension/chromium`: extensão Chromium.
- `extension/firefox`: extensão Firefox.
- `pwa`: Progressive Web App.
- `data`: histórico central, catálogo GitHub, PortWatch e backup bruto de migração.
- `.github/workflows`: monitoramento e importação histórica.
- `cloudflare/push-worker`: Worker de Push.
- `scripts`: monitor e importador histórico.

O Desktop e as extensões compartilham o mesmo contrato de dados central. Para instalar a extensão, carregue a pasta correspondente que contém `manifest.json`. Para compilar o Desktop, use Node.js 20+ e execute `npm ci` e `npm run dist` na pasta `desktop/GTA-6-Notifier-Desktop-3.0.0/app`, em Windows.
