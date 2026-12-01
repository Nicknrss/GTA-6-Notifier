# GTA 6 Notifier Desktop 3.0.0

Aplicativo Electron para Windows. Esta versão usa como base o HOTFIX mais recente enviado pelo mantenedor e integra o monitoramento central, a sincronização do histórico e o destaque do VILauncher.

## Requisitos
- Windows 10/11 x64 para gerar o instalador.
- Node.js 20 ou superior e npm.
- Conexão à internet para obter dependências e verificar atualizações.

## Desenvolvimento
Na pasta `app`, execute `npm ci` e depois `npm start`. O bootstrap verifica e prepara o binário oficial do Electron.

## Gerar instalador
Em Windows x64, execute `npm ci` e `npm run dist`. O instalador NSIS será gerado em `release/`.

## Recursos
- Monitoramento GitHub e PortWatch em segundo plano, com serviço separado da janela.
- Sincronização com os dados centrais publicados no GitHub.
- Histórico compartilhado, com fallback local offline.
- Notificações do Windows e integração opcional com Discord.
- Atualizador que consulta Releases do próprio GTA 6 Notifier.
- Cartão de destaque do VILauncher com links oficiais de download e Releases.

## Validação
A revisão desta entrega cobre sintaxe JavaScript, JSON, consistência de versão e integridade dos arquivos. O instalador NSIS, notificações reais do Windows e integração Discord precisam ser testados em um Windows com internet antes da publicação.
