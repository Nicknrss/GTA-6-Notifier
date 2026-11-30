# GTA 6 Notifier 5.0.0 Preview 7

## Discord / Fluxer: categorias por webhook
- Cada webhook pode receber apenas as categorias selecionadas: NVIDIA, AMD, AMBAS, XBOX GERAL e OUTROS.
- Webhooks antigos sem configuração de categorias continuam recebendo todas as categorias, preservando o comportamento anterior.
- Um webhook com nenhuma categoria selecionada não recebe notificações de Releases.
- As preferências são independentes por webhook e por plataforma (Discord e Fluxer).

## Identificação visual das notificações
- NVIDIA: verde.
- AMD: vermelho.
- AMBAS: roxo.
- XBOX GERAL: verde-escuro.
- OUTROS: azul.
- Mensagens usam embeds com título identificado e cor lateral da categoria; o texto também recebe o rótulo da categoria.

## Compatibilidade
- O mapa central `repository-categories.json` é armazenado localmente quando o dashboard carrega os dados centrais, para que o background classifique notificações sem chamadas extras à API do GitHub.
- Reenvio manual respeita a mesma categoria e as regras de roteamento por webhook.
- Mantidos os limites de até cinco webhooks por plataforma.

## Observação
Discord e Fluxer não oferecem cor arbitrária para trechos individuais do texto da mensagem. A categoria é destacada por um embed colorido (barra lateral) e pelo rótulo no título/conteúdo.
