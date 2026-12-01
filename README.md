<div align="center">

<img src="assets/assets/GTA-6-Notify-GitHub-Banner.png" alt="GTA 6 Notify — Everything about GTA 6 PC, all in one place" width="100%">

# GTA 6 Notify

**Everything about GTA 6 PC, all in one place.**

A community monitoring project for GTA 6 PC development: GitHub Releases, PortWatch progress and leaderboard updates, history, desktop notifications, browser extension and PWA.

[Features](#features) · [Project structure](#project-structure) · [Installation](#installation) · [Privacy](#privacy)

</div>

---

## Features

- **GitHub Release monitoring** — tracks new releases from the repositories configured in the project.
- **PortWatch monitoring** — follows leaderboard, ranking, score and progress updates.
- **Central monitoring** — GitHub Actions and Python scripts collect public source data and publish structured JSON files.
- **Desktop application** — dashboard, history, monitoring status and desktop notifications.
- **Browser extensions** — separate Chromium and Firefox source folders.
- **Progressive Web App** — mobile-friendly web interface that consumes the central monitoring data.
- **Discord and Fluxer delivery** — optional webhook-based notifications, configured by each user.
- **Localization** — multilingual interface support.

## Project structure

| Path | Purpose |
|---|---|
| `.github/workflows/` | Scheduled and manual GitHub Actions workflows |
| `assets/` | Project logos and visual assets |
| `cloudflare/push-worker/` | Optional Web Push worker |
| `data/` | Central monitoring data and history |
| `desktop/` | Desktop application source |
| `extension/chromium/` | Chromium browser extension |
| `extension/firefox/` | Firefox browser extension |
| `pwa/` | Progressive Web App |
| `scripts/` | Monitoring and build scripts |
| `docs/` | Installation, release notes and maintainer documentation |

## Installation

### Browser extension — Chrome, Brave and Chromium-based browsers

1. Download this repository and extract it.
2. Open `chrome://extensions` (or `brave://extensions`).
3. Enable **Developer mode**.
4. Select **Load unpacked**.
5. Choose the `extension/chromium/` folder.

### Firefox

1. Open `about:debugging`.
2. Select **This Firefox**.
3. Choose **Load Temporary Add-on**.
4. Select the manifest inside `extension/firefox/`.

Temporary Firefox installations may need to be loaded again after restarting the browser. Public distribution requires the appropriate Mozilla signing process.

### Desktop

See [Desktop installation instructions](docs/INSTALACAO.md). Windows installer generation instructions are kept under `scripts/build/`.

### PWA

The PWA source is in `pwa/`. It can be deployed using the hosting configuration maintained by the project. Background Web Push requires the optional push service and VAPID configuration.

## Central monitoring

The repository includes GitHub Actions workflows and Python monitoring scripts. They collect public GitHub Release information and PortWatch data, then update the JSON files in `data/`.

The first run may establish a baseline. Later runs can record changes in the central history. Do not replace existing production data with empty sample files when updating the repository.

## Notifications

Notification delivery can include:

- New GitHub Releases from selected repositories.
- PortWatch leaderboard and ranking changes.
- PortWatch progress updates.

The browser extension requires the browser to remain running for scheduled local monitoring. Desktop notification behavior depends on the operating system's power and network state. A computer in true sleep or hibernation cannot run scheduled network checks.

## Privacy and security

- Never commit personal access tokens, webhook URLs, VAPID private keys or other secrets.
- Discord and Fluxer webhooks should be configured by each user and stored securely.
- Central JSON data published in this repository is public.
- Review GitHub Actions secrets and repository permissions before enabling workflows.

## Documentation

- [Installation guide](docs/INSTALACAO.md)
- [Release notes](docs/releases/)
- [Central history and ranking notes](docs/history/)
- [Maintainer and project-structure notes](docs/maintainers/)

## Credits

Created and maintained by [Nicknrss](https://github.com/Nicknrss).

This is an independent community project and is not affiliated with, endorsed by, sponsored by or approved by Rockstar Games or Take-Two Interactive. Grand Theft Auto and related marks belong to their respective owners.

<div align="center">

**GTA 6 Notify** · Built for the GTA 6 PC community.

</div>
