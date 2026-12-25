---
name: validar-jogo
description: Confere tipos, gera o build e joga partidas completas no desktop, no celular e em iframe. Use depois de qualquer mudança em src/ e antes de entregar.
---
# Validar o jogo

Na raiz do projeto, com o `npm run dev` deste projeto parado:

```bash
npx tsc --noEmit && npm run build && node .claude/skills/validar-jogo/scripts/partida.mjs
```

Leva cerca de 2 minutos. O script joga a versão de produção e confere tabuleiro, dados, pontos, vidas, pulo, reinício, fim por vidas e fim por tempo. Ele calcula as contas por conta própria, sem usar o código do jogo.

- Só uma tela: acrescente `desktop`, `celular` ou `iframe` ao último comando.
- `FALHOU` em uma regra significa que o jogo saiu do GDD. Corrija o jogo, não o teste, a menos que o Michael tenha autorizado a mudança da regra.
- Não cobre login, gravação no Firestore, ranking real, som nem os itens da seção "A CONFIRMAR" do GDD. Diga isso no relato.
- Porta e Playwright: ver a skill `rodar-e-capturar`.
