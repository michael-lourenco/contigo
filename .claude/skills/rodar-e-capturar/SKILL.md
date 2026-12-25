---
name: rodar-e-capturar
description: Abre o Conti Go e captura todas as telas em desktop e celular. Use para ver como o jogo está, registrar o antes e depois de uma mudança visual ou quando pedirem prints.
---
# Rodar e capturar

Na raiz do projeto:

```bash
node .claude/skills/rodar-e-capturar/scripts/capturar.mjs capturas/<nome>
```

Use um nome por momento, como `antes` e `depois`. O script sobe o jogo na porta 3055, gera 22 imagens (11 telas em 1280 e 390 px), e encerra o servidor. Leva cerca de 2 minutos. Depois, abra as imagens e confira se nenhuma saiu vazia ou com erro.

- Ranking e jogador logado são fictícios. A rede externa fica bloqueada, então nada chega ao Firebase.
- Porta ocupada: `PORTA=3056`. Jogo já aberto: `URL_JOGO=http://localhost:3000`.
- O projeto não tem Playwright. O script usa o de `../_auditoria-tools` ou `../clinica`; para outro, `PLAYWRIGHT_DIR=/caminho/node_modules`.
- O script acha a partida pelos textos "New", "Skip", "Jogadas" e "Game Over!" e pelas classes `number-box` e `grid-cols-8`. Se a mudança visual trocar as classes, atualize `scripts/navegador.mjs`.
