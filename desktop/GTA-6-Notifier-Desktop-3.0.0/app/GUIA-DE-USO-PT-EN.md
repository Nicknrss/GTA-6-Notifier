# GTA 6 Notifier 3.0.0 — Guia de instalação e utilização

Este guia reúne as instruções da extensão para navegador e do aplicativo Desktop para Windows. A primeira parte está em português; a segunda, em inglês.

---

# PARTE 1 — PORTUGUÊS (BRASIL)

## 1. O que é o GTA 6 Notifier?

O GTA 6 Notifier acompanha novidades de projetos relacionados ao Grand Theft Auto VI. Ele monitora Releases públicos de repositórios GitHub e informações do PortWatch VI, reúne eventos no histórico e pode enviar alertas pelo próprio sistema e pelo Discord.

A extensão funciona dentro do navegador. O Desktop é um aplicativo independente para Windows.

## 2. Instalação da extensão (Chrome e Microsoft Edge)

1. Baixe o arquivo ZIP **GTA 6 Notifier Extension 3.0.0** na página de Releases do GitHub.
2. Extraia o ZIP para uma pasta permanente no computador. Não selecione o arquivo ZIP diretamente.
3. Abra a página de extensões do navegador:
   - Chrome: `chrome://extensions`
   - Microsoft Edge: `edge://extensions`
4. Ative o **Modo do desenvolvedor**.
5. Clique em **Carregar sem compactação** (Load unpacked).
6. Selecione a pasta extraída que contém o arquivo `manifest.json`.
7. O ícone do GTA 6 Notifier deverá aparecer na barra de extensões. Se necessário, fixe-o na barra do navegador.

### Atualizar a extensão

1. Baixe o ZIP da versão mais recente na página de Releases.
2. Extraia os arquivos da nova versão para uma pasta.
3. Na página de extensões, atualize a instalação carregada sem compactação para apontar para a pasta da nova versão. Se preferir manter a mesma pasta, substitua os arquivos dela pelos novos e clique em **Recarregar** na página de extensões.
4. Abra novamente o GTA 6 Notifier e confirme a versão.

O botão **Update** dentro do painel verifica se existe uma versão nova e abre o Release correspondente no GitHub. A atualização da extensão é manual; baixar o ZIP, substituir/recarregar os arquivos faz parte do processo.

> Dica: não remova a extensão sem necessidade. Ao atualizar, prefira substituir os arquivos da pasta existente e usar **Recarregar**, para reduzir o risco de perder as configurações locais.

## 3. Primeira abertura e descoberta dos repositórios

1. Clique no ícone da extensão.
2. Abra o painel completo usando **Dashboard**.
3. Acesse a aba **Repositories** para acompanhar os projetos e repositórios identificados.
4. Na primeira utilização, aguarde a consulta ao catálogo PortWatch VI. A lista é dinâmica: o aplicativo reúne os repositórios-base e os projetos do PortWatch que possuem um endereço GitHub identificável.

### Importante: como carregar a lista completa (até aproximadamente 65 repositórios)

- No painel, use o botão **Refresh / Atualizar** repetidamente para solicitar novas verificações e avançar o monitoramento dos repositórios.
- Depois de cada clique, aguarde a verificação terminar antes de clicar novamente. O painel pode levar alguns segundos para refletir os dados.
- Você também pode simplesmente deixar o navegador aberto e aguardar as verificações automáticas, respeitando o intervalo configurado.
- O total é dinâmico. A referência de aproximadamente **65** depende dos projetos que estiverem publicados no catálogo PortWatch e tiverem um repositório GitHub identificável; portanto, não é um número fixo garantido.
- O botão Refresh não é apenas um botão visual para redesenhar a página: ele solicita uma verificação manual das fontes. Após a verificação, os dados do painel são atualizados.

Se a contagem ainda estiver abaixo do esperado, aguarde alguns instantes e continue usando **Refresh / Atualizar**, ou deixe o navegador aberto para o ciclo automático. Não é necessário reinstalar a extensão só porque a lista ainda está sendo preenchida.

## 4. Entendendo as abas

- **Overview / Visão geral:** resumo das fontes monitoradas, Releases detectados, histórico, saúde das fontes e eventos recentes.
- **History / Histórico:** lista de eventos identificados. É possível consultar os links dos Releases e reenviar manualmente um evento ao Discord, quando configurado.
- **Repositories / Repositórios:** lista de repositórios monitorados e projetos identificados.
- **Progress chart / Gráfico de progresso:** evolução dos dados e ranking PortWatch disponíveis.
- **Settings / Configurações:** idioma, monitoramento, intervalo de verificação, notificações e Discord.
- **Diagnostics / Diagnóstico:** informações para ajudar a identificar fontes ou canais com falha.

O monitoramento programado da extensão exige que o navegador permaneça aberto. Se o navegador for totalmente encerrado, as verificações agendadas ficam suspensas até ele ser aberto novamente.

## 5. Configurações, notificações e Discord

1. Abra **Settings / Configurações**.
2. Ative ou pause **Monitoring enabled / Monitoramento ativado**.
3. Escolha o intervalo disponível: 1, 2, 5 ou 15 minutos.
4. Ative as notificações do sistema e escolha quais tipos de evento devem gerar alertas.
5. Para usar o Discord, cole a URL do Webhook no campo correspondente, habilite o envio e selecione os tipos de alerta desejados.
6. Use **Test Discord** e **Test system notification** para testar os canais.
7. Clique em **Save preferences / Salvar preferências** quando aplicável.

A URL do Webhook é privada. Não a compartilhe em capturas de tela, mensagens públicas ou arquivos enviados a terceiros.

No histórico, o botão de reenvio do Discord permite reenviar manualmente um evento já detectado. O aplicativo solicita confirmação e evita reenviar novamente um evento que já foi reenviado manualmente.

## 6. Alterar o idioma

A extensão oferece: **Português (Brasil), English, Deutsch, Français, Español e Italiano**.

- No popup, abra o seletor **Language / Idioma**; ou
- No painel completo, vá até **Settings / Configurações** e escolha o idioma.

A mudança é salva localmente e a interface é recarregada para aplicar o idioma selecionado.

## 7. Instalação do Desktop (Windows)

1. Baixe o instalador **GTA 6 Notifier Desktop 3.0.0 — Setup.exe** na página de Releases.
2. Execute o arquivo `.exe` baixado.
3. Siga as etapas apresentadas pelo instalador do Windows.
4. Ao terminar, abra o GTA 6 Notifier pelo menu Iniciar ou pelo atalho criado pelo instalador.

Use somente o instalador disponibilizado na página oficial de Releases do projeto.

## 8. Utilização do Desktop

O painel Desktop possui as mesmas áreas principais da extensão: Overview, History, Repositories, Progress chart, Settings e Diagnostics.

- **Refresh / Atualizar:** solicita uma verificação manual das fontes.
- **Update:** verifica a existência de uma versão mais recente. Se houver atualização, o aplicativo informa qual instalador encontrou e pede confirmação antes de baixar e iniciar a instalação.
- **Settings / Configurações:** permite escolher o idioma, ativar/desativar o monitoramento, ajustar o intervalo e configurar notificações e Discord.
- **History / Histórico:** permite consultar eventos e, quando disponível, reenviá-los manualmente ao Discord.

O Desktop realiza verificações em segundo plano enquanto o aplicativo está em execução. Fechar a janela pelo botão X normalmente a oculta na bandeja do Windows; para encerrar completamente, use o menu do ícone do GTA 6 Notifier na bandeja e selecione **Encerrar**.

## 9. Atualizar o Desktop

O Desktop verifica atualizações ao iniciar e periodicamente, a cada 6 horas. Também é possível clicar em **Update** para verificar manualmente.

Quando uma versão nova é encontrada:
1. O aplicativo identifica o instalador Windows (`.exe` ou `.msi`) publicado no Release.
2. Confirme o download e a instalação quando a caixa de diálogo solicitar.
3. O aplicativo baixa o instalador e inicia o processo. A janela do aplicativo será fechada durante a atualização.
4. Aguarde o instalador terminar e abra o GTA 6 Notifier novamente.

Se não houver instalador Desktop reconhecível no Release, o aplicativo não deve baixar um arquivo aleatório. Nesse caso, confira se o Release oficial contém o instalador correto.

## 10. Solução de problemas

- **A lista de repositórios parece incompleta:** aguarde e use Refresh algumas vezes, ou deixe o navegador/Desktop aberto para as verificações automáticas.
- **Uma fonte aparece com erro:** abra **Diagnostics / Diagnóstico**, confira a conexão com a internet e tente novamente mais tarde. Uma fonte externa pode estar temporariamente indisponível.
- **Não recebo notificações:** confirme se o monitoramento e o tipo de alerta estão habilitados e se as notificações do navegador/Windows estão permitidas.
- **O Discord não recebe mensagens:** confira a URL do Webhook, se o envio está habilitado e se o teste do Discord funciona.
- **O painel não mostra a versão mais recente:** use o botão Update e siga o processo manual da extensão ou o processo de instalação do Desktop.

---

# PART 2 — ENGLISH

## 1. What is GTA 6 Notifier?

GTA 6 Notifier tracks updates from projects related to Grand Theft Auto VI. It monitors public GitHub repository Releases and PortWatch VI information, stores detected events in a history, and can send alerts through system notifications and Discord.

The Extension runs inside your browser. The Desktop is a standalone Windows application.

## 2. Install the browser extension (Chrome and Microsoft Edge)

1. Download **GTA 6 Notifier Extension 3.0.0** from the project's GitHub Releases page.
2. Extract the ZIP archive to a permanent folder on your computer. Do not select the ZIP file itself.
3. Open your browser's extensions page:
   - Chrome: `chrome://extensions`
   - Microsoft Edge: `edge://extensions`
4. Enable **Developer mode**.
5. Click **Load unpacked**.
6. Select the extracted folder containing `manifest.json`.
7. The GTA 6 Notifier icon should appear in the browser's extensions toolbar. Pin it if needed.

### Update the extension

1. Download the latest extension ZIP from GitHub Releases.
2. Extract the new version.
3. On the extensions page, load the new unpacked folder. Alternatively, replace the files in the existing folder and click **Reload** on the extension card.
4. Open GTA 6 Notifier again and confirm the version.

The **Update** button in the dashboard checks for a newer release and opens its GitHub page. Extension updates are manual: download the ZIP, replace/reload the files, and then reopen the dashboard.

> Tip: avoid removing the extension unless necessary. When updating, replacing the files in the existing folder and clicking **Reload** can help preserve local settings.

## 3. First launch and repository discovery

1. Click the browser extension icon.
2. Open the full **Dashboard**.
3. Select the **Repositories** tab to view identified projects and repositories.
4. On first use, allow the PortWatch VI catalog to be checked. The list is dynamic: the application combines its base repositories with PortWatch projects that expose an identifiable GitHub repository.

### Important: loading the full list (up to approximately 65 repositories)

- In the dashboard, click **Refresh** repeatedly to request new checks and advance repository monitoring.
- Wait for each check to finish before clicking again. It may take a few seconds for the dashboard to display updated information.
- You can also leave the browser open and wait for automatic checks, according to the configured interval.
- The total is dynamic. The approximately **65** reference depends on the projects currently listed in PortWatch that have an identifiable GitHub repository; it is not a fixed or guaranteed number.
- Refresh does more than redraw the page: it requests a manual source check. The dashboard then reloads the latest available data.

If the count is still lower than expected, wait briefly and continue clicking **Refresh**, or leave the browser open for automatic checks. You do not need to reinstall the extension just because the list is still being populated.

## 4. Dashboard sections

- **Overview:** summary of monitored sources, detected Releases, history, source health, and recent events.
- **History:** detected events and their Release links. When Discord is configured, an event can be manually resent.
- **Repositories:** monitored repositories and identified projects.
- **Progress chart:** available PortWatch progress and ranking information.
- **Settings:** language, monitoring, check interval, notifications, and Discord.
- **Diagnostics:** information to help identify unavailable sources or notification channels.

Scheduled Extension monitoring requires the browser to remain open. If the browser is fully closed, scheduled checks pause until it is opened again.

## 5. Settings, notifications, and Discord

1. Open **Settings**.
2. Enable or pause **Monitoring enabled**.
3. Choose an available interval: 1, 2, 5, or 15 minutes.
4. Enable system notifications and select which event types should trigger alerts.
5. To use Discord, paste your Webhook URL, enable Discord delivery, and select the desired alert types.
6. Use **Test Discord** and **Test system notification** to test each channel.
7. Click **Save preferences** when applicable.

Your Webhook URL is private. Do not share it in screenshots, public messages, or files sent to other people.

In History, the Discord resend button lets you manually resend a previously detected event. The application asks for confirmation and prevents the same event from being manually resent again.

## 6. Change the language

The Extension supports **Português (Brasil), English, Deutsch, Français, Español, and Italiano**.

- In the popup, use the **Language / Idioma** selector; or
- In the full dashboard, open **Settings** and choose a language.

Your choice is saved locally and the interface reloads to apply it.

## 7. Install the Desktop app (Windows)

1. Download **GTA 6 Notifier Desktop 3.0.0 — Setup.exe** from GitHub Releases.
2. Run the downloaded `.exe` installer.
3. Follow the Windows installer steps.
4. When installation is complete, launch GTA 6 Notifier from the Start menu or the shortcut created by the installer.

Only use the installer published on the project's official Releases page.

## 8. Use the Desktop app

The Desktop dashboard has the same main areas as the Extension: Overview, History, Repositories, Progress chart, Settings, and Diagnostics.

- **Refresh:** requests a manual source check.
- **Update:** checks for a newer version. If an update is available, the app identifies the installer and asks for confirmation before downloading and starting installation.
- **Settings:** choose the language, enable or disable monitoring, adjust the interval, and configure notifications and Discord.
- **History:** review detected events and, when available, manually resend them to Discord.

The Desktop performs background checks while the application is running. Clicking the window's X button normally hides it in the Windows system tray. To fully exit, open the GTA 6 Notifier tray menu and select **Exit** (or **Encerrar**, depending on the interface language).

## 9. Update the Desktop app

The Desktop checks for updates when it starts and periodically every 6 hours. You can also click **Update** to check manually.

When a new version is found:
1. The app identifies the Windows installer (`.exe` or `.msi`) attached to the Release.
2. Confirm the download and installation when prompted.
3. The app downloads the installer and starts the installation process. The application will close during the update.
4. Wait for the installer to finish, then launch GTA 6 Notifier again.

If the Release does not contain a recognizable Desktop installer, the app should not download an unrelated file. Check that the official Release includes the correct installer.

## 10. Troubleshooting

- **The repository list looks incomplete:** wait and click Refresh a few times, or keep the browser/Desktop open for automatic checks.
- **A source reports an error:** open **Diagnostics**, check your internet connection, and try again later. An external source may be temporarily unavailable.
- **Notifications do not appear:** confirm that monitoring and the relevant alert type are enabled, and that browser/Windows notifications are allowed.
- **Discord receives no messages:** verify the Webhook URL, make sure Discord delivery is enabled, and run the Discord test.
- **The dashboard does not show the latest version:** use the Update button and follow the manual Extension update or Desktop installer process.

---

Project: Nicknrss / GTA-6-Notifier  
Release guide: GTA 6 Notifier 3.0.0
