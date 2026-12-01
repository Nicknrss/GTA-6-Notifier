GTA 6 NOTIFY 5.0.0 ALPHA.1 — CORREÇÕES DE MONITORAMENTO E ATUALIZAÇÃO

- O Desktop mantém o Windows acordado enquanto o monitoramento estiver ativado,
  permitindo que as verificações e notificações continuem mesmo com a tela apagada
  ou com o protetor de tela ativo. O monitoramento não consegue executar durante
  suspensão/hibernação real se o aplicativo for encerrado ou o sistema for suspenso
  por uma política externa; este ajuste evita a suspensão automática enquanto o app roda.
- O bloqueio de suspensão é liberado quando o monitoramento é desativado ou o app encerra.
- O verificador de atualizações agora consulta a lista de Releases e compara versões
  usando regras SemVer, incluindo versões Alpha/Preview, sem oferecer a própria versão
  instalada como atualização.
- Versão do pacote Desktop e package-lock sincronizadas em 5.0.0-alpha.1.

IMPORTANTE: o computador precisa permanecer ligado e conectado à internet. A tela pode
apagar e o Wallpaper Engine/protetor de tela pode continuar ativo; o Windows não deve
entrar em suspensão ou hibernação enquanto o monitoramento estiver habilitado.
