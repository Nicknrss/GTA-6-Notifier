# GTA 6 Notifier 3.0.0 — Correção de histórico e saúde das fontes

## Correções
- A Dashboard agora combina o histórico central com `eventHistory` já salvo no navegador pela extensão 2.0.2.
- Releases locais antigos são deduplicados por URL e somados ao catálogo central, evitando que a tela mostre apenas os 76 Releases do servidor quando o navegador já tinha coletado mais.
- Repositórios locais e descobertos anteriormente também são combinados com a lista central.
- Quando `repositoryStatus` ainda não foi preenchido pelo primeiro workflow central, GitHub aparece como **Sem dados/Aguardando primeira execução**, em vez de falso erro `0/40`.
- A saúde local antiga continua disponível como fallback quando o servidor ainda não publicou estados.

## Exportação para migração definitiva ao servidor
A pasta ZIP `GTA-6-Notifier-Extension-2.0.2.zip` contém o código da extensão, mas não contém o banco `storage.local` do perfil do navegador. Os 168 Releases/170 eventos exibidos na instalação antiga ficam no perfil do navegador e não são incluídos no ZIP.

Depois de atualizar a extensão **no mesmo perfil e mantendo a mesma identidade/ID da extensão**, abra a Dashboard > Diagnóstico > **Exportar dados locais (migração)**. Será baixado um JSON com o histórico, os repositórios e o estado local. Envie esse JSON para que ele seja incorporado aos arquivos centrais `data/github-releases.json` e `data/history.json` e publicado no GitHub.

Não desinstale a extensão antiga nem limpe os dados do navegador antes de exportar. Se a nova extensão for instalada com um ID diferente, o navegador poderá não associar o armazenamento antigo automaticamente.

## Verificação
Esta correção foi validada por inspeção de código, parse de JSON e verificação de sintaxe JavaScript. A disponibilidade real dos feeds e o estado do workflow GitHub Actions dependem da execução no repositório do usuário.
