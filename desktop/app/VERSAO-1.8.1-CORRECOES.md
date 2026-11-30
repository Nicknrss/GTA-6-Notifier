GTA 6 Notifier Desktop 1.8.1 — correções

- Histórico central agora combina eventos de history.json, releases de github-releases.json e eventos locais, com deduplicação.
- Saúde e quantidade de fontes deixam de usar o total fixo de oito repositórios.
- Reenvio manual de eventos ao Discord com confirmação e proteção contra reenvio duplicado pelo mesmo evento.
- Atualizador verifica o release mais recente, baixa o instalador .exe/.msi e inicia a instalação sem abrir o navegador.
- Lista fixa de oito projetos removida do popup; a descoberta dinâmica passa a ser a referência.

Nota: o atualizador exige que o repositório publique um instalador Windows .exe ou .msi como asset do GitHub Release. Se não houver asset, o aplicativo informa isso e não abre o GitHub.


Atualização do updater: o Desktop verifica automaticamente ao iniciar e a cada 6 horas. Ao detectar versão nova, seleciona um instalador .exe/.msi identificado como GTA 6 Notifier Desktop, mostra o nome exato do arquivo e pede confirmação antes do download e instalação. Não abre a página do GitHub. Se não encontrar um instalador Desktop reconhecível, interrompe sem baixar um arquivo genérico.
