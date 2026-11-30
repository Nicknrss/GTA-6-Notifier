## Versão 3.0.0 — preservação do histórico local e correção da saúde GitHub

A versão 3.0.0 combina os dados centrais com o histórico local já coletado pela extensão 2.0.2. Consulte `ATUALIZACAO-3.0.0.md` para exportar o armazenamento do navegador e migrar os dados históricos para o servidor.

<div align="center">

<img src="assets/GN-logo.png" alt="GTA 6 Notifier Logo" width="150">

# GTA 6 Notifier

#
## Stay updated. Never miss a GTA 6 community milestone.

[![Version](https://img.shields.io/badge/version-3.0.0-9b5cff?style=for-the-badge)](https://github.com/Nicknrss/GTA-6-Notifier)
[![Platform](https://img.shields.io/badge/platform-Chrome%20%7C%20Brave%20%7C%20Firefox-ec4899?style=for-the-badge)](https://github.com/Nicknrss/GTA-6-Notifier)
[![License](https://img.shields.io/badge/license-see%20repository-64748b?style=for-the-badge)](https://github.com/Nicknrss/GTA-6-Notifier)

**Created by [Nicknrss](https://github.com/Nicknrss)**

</div>

---

## VILauncher em destaque

O GTA 6 Notifier destaca o [VILauncher](https://github.com/dazacode/vilauncher), ferramenta independente da comunidade para instalar, atualizar e gerenciar projetos comunitários.

- [Baixar VILauncher portátil para Windows](https://github.com/dazacode/vilauncher/releases/latest/download/VILauncher.exe)
- [Instalador e downloads para outras plataformas](https://github.com/dazacode/vilauncher/releases/latest)
- [Repositório oficial](https://github.com/dazacode/vilauncher)

VILauncher permanece um projeto independente; não há afiliação ou endosso implícito.

# 🇺🇸 English

## 🚀 About the project

**GTA 6 Notifier** is a monitoring and notification project designed to keep the community informed about important GTA 6-related developments.

It continuously discovers relevant public GitHub repositories, monitors their Releases, and tracks PortWatch VI leaderboard and progress updates.

The project includes a browser extension, a monitoring dashboard, and a companion Progressive Web App (PWA).

## ✨ Features

| Feature | Description |
|---|---|
| 🎮 GitHub Releases | Detects new Releases from dynamically discovered and monitored repositories. |
| ⚡ Central Monitoring | Checks up to 10 public GitHub Atom feeds concurrently and publishes a shared history. |
| 🔄 Cross-device Sync | Keeps Desktop and browser extension history/counts aligned through central data. |
| 🏆 PortWatch VI | Tracks leaderboard changes, rankings and scores. |
| 📊 Dashboard | Displays monitoring information, history and statistics. |
| 🔔 Browser Notifications | Sends local notifications through the browser. |
| 💬 Discord | Supports optional Discord webhook notifications. |
| 📱 PWA | Includes an installable companion web application. |
| 🌍 Multilingual | Supports multiple interface languages. |

## 🖥️ How it works

```mermaid
flowchart TD
    A["GitHub Releases"] --> D["GTA 6 Notifier"]
    B["PortWatch VI"] --> D
    D --> E["Monitoring Dashboard"]
    D --> F["Browser Notifications"]
    D --> G["Discord Notifications"]
    H["GitHub Actions"] --> I["Central Monitoring Data"]
    I --> E
    I --> J["PWA"]
```

## 📦 Updates & Availability

GTA 6 Notifier is currently available in two formats:

| Platform | Availability | Status |
|---|---|---|
| 🌐 Browser Extension | Chrome, Brave and Firefox | ✅ Available |
| 🖥️ Desktop App | Windows (.exe) | ✅ Available |
| 📱 Mobile App / PWA | Android and iOS | 🚧 Planned |

### 🔄 What's coming next?

A mobile-friendly PWA is planned for a future update. It is not available yet.

Stay tuned for future announcements and improvements!

---

## 📦 Atualizações e Disponibilidade

Atualmente, o GTA 6 Notifier está disponível em dois formatos:

| Plataforma | Disponibilidade | Status |
|---|---|---|
| 🌐 Extensão para navegadores | Chrome, Brave e Firefox | ✅ Disponível |
| 🖥️ Aplicativo Desktop | Windows (.exe) | ✅ Disponível |
| 📱 Aplicativo Mobile / PWA | Android e iOS | 🚧 Planejado |

### 🔄 O que vem por aí?

Uma versão PWA adaptada para dispositivos móveis está planejada para uma atualização futura. Ela ainda não está disponível.

Fique atento às próximas novidades e melhorias!

## 🌐 Supported browsers

- Google Chrome
- Brave
- Chromium-based browsers
- Mozilla Firefox

The project includes separate extension builds for Chromium and Firefox.

## 📥 Installation

### Chrome / Brave

1. Download or clone this repository.
2. Extract the files.
3. Open `chrome://extensions` or `brave://extensions`.
4. Enable **Developer mode**.
5. Select **Load unpacked**.
6. Choose the `extension/chromium` folder.

### Firefox

1. Open `about:debugging`.
2. Select **This Firefox**.
3. Click **Load Temporary Add-on**.
4. Select the Firefox extension manifest from `extension/firefox`.

Temporary Firefox installation may need to be repeated after restarting the browser. Permanent distribution requires the appropriate Firefox signing process.

## 🔔 Notifications

The extension supports browser notifications and optional Discord alerts.

Notification categories include:

- New GitHub Releases.
- PortWatch VI leaderboard changes.
- PortWatch VI progress updates.

The browser must remain open for the extension's scheduled monitoring and local notifications.

## 📱 Progressive Web App

The repository also includes a companion PWA.

It provides an installable web interface and can read the central monitoring data published in the repository.

Background Web Push requires the optional external push service and VAPID configuration.

## ⚙️ Central monitoring

The repository includes a GitHub Actions workflow, a Cloudflare scheduler, and Python monitoring scripts. The central monitor checks up to 10 public GitHub Atom feeds concurrently, discovers repositories linked from PortWatch VI, and searches GitHub for additional GTA 6 PC-related projects. The server publishes the shared Release catalogue and history in `data/`.

Desktop and browser extensions use the central history as the primary source when it is available, so Release and event counts are consistent across devices. Local history is used as an offline fallback. The first sync establishes a silent baseline; later central Releases can trigger local notifications.

After publishing the repository, run **GTA 6 Notifier — One-time Release History Import** once in GitHub Actions to import older public Releases without retroactive notifications. The Cloudflare Worker is configured to dispatch central monitoring every five minutes; this cadence depends on its secrets and variables being configured.

## 🔒 Privacy

- User preferences and the Discord webhook remain stored locally on each device.
- Central Release catalogues and history are public repository data.
- Discord notifications require a webhook configured by the user.
- Never publish private tokens, webhook URLs or secret keys.

## ❤️ Credits

Developed and maintained by **[Nicknrss](https://github.com/Nicknrss)**.

If you find this project useful, consider starring the repository!

<div align="center">

**GTA 6 Notifier 3.0.0 · Made by Nicknrss**

[GitHub Repository](https://github.com/Nicknrss/GTA-6-Notifier) · [Developer Profile](https://github.com/Nicknrss)

</div>

---

# 🇧🇷 Português

## 🚀 Sobre o projeto

O **GTA 6 Notifier** é um projeto de monitoramento e notificações criado para manter a comunidade informada sobre novidades importantes relacionadas ao GTA 6.

Ele descobre continuamente repositórios públicos relevantes no GitHub, monitora seus Releases e acompanha atualizações de pontuação e ranking do PortWatch VI.

O projeto conta com uma extensão para navegadores, um painel de monitoramento e um aplicativo complementar em formato PWA.

## ✨ Funcionalidades

| Recurso | Descrição |
|---|---|
| 🎮 GitHub Releases | Detecta novos Releases de repositórios descobertos e monitorados dinamicamente. |
| ⚡ Monitoramento central | Consulta até 10 feeds Atom do GitHub simultaneamente e publica um histórico compartilhado. |
| 🔄 Sincronização entre dispositivos | Mantém histórico e contagens alinhados no Desktop e nas extensões. |
| 🏆 PortWatch VI | Acompanha mudanças no ranking, posições e pontuações. |
| 📊 Painel | Apresenta informações, histórico e estatísticas do monitoramento. |
| 🔔 Notificações | Envia notificações locais pelo navegador. |
| 💬 Discord | Permite configurar notificações por webhook do Discord. |
| 📱 PWA | Inclui um aplicativo web complementar instalável. |
| 🌍 Multilíngue | Oferece suporte a vários idiomas na interface. |

## 🖥️ Como funciona

O monitor central consulta até 10 feeds Atom públicos do GitHub simultaneamente, descobre repositórios vinculados ao PortWatch VI e pesquisa o GitHub por novos projetos relacionados ao GTA 6 no PC. Os dados compartilhados são publicados nos arquivos JSON da pasta `data/`.

Desktop e extensões usam o histórico central como fonte principal quando disponível, mantendo as mesmas contagens entre dispositivos. O histórico local é usado como alternativa quando o servidor está offline. A primeira sincronização não envia notificações retroativas; Releases novos podem gerar notificações locais e pelo Discord.

Depois de publicar o repositório, execute uma vez o workflow **GTA 6 Notifier — One-time Release History Import** em GitHub Actions para importar Releases antigos sem notificações retroativas. O Cloudflare Worker dispara o monitor central a cada cinco minutos, desde que seus secrets e variáveis estejam configurados.

## 🌐 Navegadores compatíveis

- Google Chrome
- Brave
- Navegadores baseados em Chromium
- Mozilla Firefox

O projeto possui versões separadas da extensão para Chromium e Firefox.

## 📥 Instalação

### Chrome / Brave

1. Baixe ou clone este repositório.
2. Extraia os arquivos.
3. Acesse `chrome://extensions` ou `brave://extensions`.
4. Ative o **Modo do desenvolvedor**.
5. Clique em **Carregar sem compactação**.
6. Selecione a pasta `extension/chromium`.

### Firefox

1. Acesse `about:debugging`.
2. Selecione **Este Firefox**.
3. Clique em **Carregar extensão temporária**.
4. Selecione o manifesto da extensão na pasta `extension/firefox`.

A instalação temporária no Firefox pode precisar ser repetida após reiniciar o navegador. A distribuição permanente exige o processo de assinatura apropriado do Firefox.

## 🔔 Notificações

A extensão oferece notificações do navegador e alertas opcionais pelo Discord.

As categorias incluem:

- Novos Releases do GitHub.
- Alterações no ranking do PortWatch VI.
- Atualizações de progresso do PortWatch VI.

O navegador precisa permanecer aberto para que o monitoramento agendado e as notificações locais da extensão funcionem.

## 📱 Aplicativo PWA

O repositório também inclui uma PWA complementar.

Ela oferece uma interface web instalável e pode consultar os dados centrais de monitoramento publicados no repositório.

As notificações Web Push em segundo plano exigem um serviço externo opcional e a configuração de chaves VAPID.

## ⚙️ Monitoramento central

O projeto inclui um workflow do GitHub Actions e um script de monitoramento em Python.

Esses componentes coletam informações dos feeds públicos de Releases do GitHub e dos dados do tracker do PortWatch VI. Em seguida, atualizam os arquivos JSON da pasta `data/`.

A primeira execução estabelece uma linha de base. As alterações seguintes podem ser registradas no histórico central.

## 🔒 Privacidade

- Os dados locais de monitoramento da extensão ficam armazenados no navegador.
- As notificações pelo Discord exigem um webhook configurado pelo usuário.
- Os dados centrais publicados no repositório são públicos.
- Nunca publique tokens privados, URLs de webhook ou chaves secretas.

## ❤️ Créditos

Desenvolvido e mantido por **[Nicknrss](https://github.com/Nicknrss)**.

Se você gostou do projeto, considere deixar uma estrela no repositório!

<div align="center">

**GTA 6 Notifier 3.0.0 · Feito por Nicknrss**

[Repositório no GitHub](https://github.com/Nicknrss/GTA-6-Notifier) · [Perfil do desenvolvedor](https://github.com/Nicknrss)

</div>

**Observação:** usei o logo que já existe em `assets/GN-logo.png` e mantive as descrições técnicas compatíveis com a estrutura do projeto. O diagrama é renderizado pelo próprio GitHub via Mermaid.
