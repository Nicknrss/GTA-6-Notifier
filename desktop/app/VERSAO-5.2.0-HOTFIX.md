GTA 6 NOTIFY DESKTOP 5.2.0 HOTFIX
================================

Correções incluídas

1. Monitoramento em segundo plano e energia
- Mantém o Windows fora da suspensão automática enquanto o monitoramento estiver habilitado.
- Não impede o desligamento da tela, o protetor de tela ou o Wallpaper Engine.
- Ao retornar de um evento de suspensão/retomada do Windows, restaura o bloqueio de energia e dispara uma verificação imediata.
- Evita verificações agendadas simultâneas no processo principal.

2. Verificador de atualizações
- Comparação de versões com parsing SemVer estrito.
- Exclui a versão instalada e versões iguais/anteriores.
- Ignora pré-lançamentos ao procurar atualizações da versão estável.
- Só considera Releases publicados que contenham um instalador Desktop .exe/.msi válido.
- Evita sugerir a própria versão como atualização.

3. Versão e pacote
- package.json e package-lock.json sincronizados em 5.2.0.
- Manifestos internos atualizados para 5.2.0.
- Identificação visual do Desktop atualizada para 5.2.0 Hotfix.

Limitação importante
O aplicativo pode impedir a suspensão automática do Windows enquanto estiver monitorando, mas nenhum aplicativo consegue enviar alertas durante uma suspensão/hibernação real já iniciada, sem rede ou com o computador desligado. O bloqueio permite que a tela apague e que o protetor de tela/Wallpaper Engine seja executado.
