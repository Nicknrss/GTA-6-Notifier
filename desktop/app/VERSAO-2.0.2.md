# GTA 6 Notifier Desktop 3.0.0 — versão oficial

## Destaques
- Monitoramento GitHub e PortWatch em segundo plano, com descoberta dinâmica de projetos.
- Painel com leitura dos dados centrais publicados no repositório (histórico, releases e ranking).
- Histórico local e central combinado com deduplicação.
- Reenvio manual de eventos do histórico ao Discord, com confirmação e proteção contra reenvio repetido.
- Atualizador do Desktop: consulta o release estável mais recente ao iniciar e a cada 6 horas; seleciona o instalador Desktop `.exe`/`.msi` pelo nome e pede confirmação antes de baixar e instalar.

## Publicação do atualizador
Para o atualizador funcionar após o lançamento, publique no GitHub Release estável um instalador Windows `.exe` ou `.msi` cujo nome identifique GTA 6 Notifier Desktop. O aplicativo compara o `tag_name` do release com a versão instalada.

## Instalação / desenvolvimento
- Requer Windows x64 para o instalador empacotado.
- Para executar a partir do código: Node.js 20 ou superior, `npm install` e `npm start`.
- Para gerar o instalador: `npm run dist`.

## Observação
Este pacote contém o código-fonte e os scripts de build. O instalador `.exe` final deve ser gerado em Windows com `npm run dist`; não é incluído neste ZIP de código-fonte.
