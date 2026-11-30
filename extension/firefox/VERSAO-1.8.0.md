# GTA 6 Notifier Extension 1.8.0 — Nicknrss

- Pesquisa dos projetos/repositórios exibidos na lista.
- Pesquisa de participantes no ranking PortWatch.
- Gráfico usa o mesmo snapshot do ranking PortWatch que o Desktop, com um ponto por participante; deixa de usar os dois pontos recentes do histórico do líder (91 → 90).
- Dados centrais do PortWatch têm prioridade; dados locais são fallback.

Validação realizada: sintaxe JavaScript e estrutura dos manifests. Teste final no Chrome/Brave/Firefox ainda é necessário.


### Atualização automática do painel
- O painel aberto atualiza os dados e redesenha as abas automaticamente a cada 60 segundos.
- Ao voltar para a aba do painel, os dados são atualizados imediatamente.
- A atualização visual não dispara uma segunda varredura; o monitor em segundo plano continua responsável pelas verificações agendadas.
