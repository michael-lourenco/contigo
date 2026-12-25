---
paths:
  - "src/**/*.tsx"
  - "src/**/*.css"
  - "tailwind.config.ts"
---
# Visual

- Siga `docs/ART_DIRECTION.md`. Se a seção de que você precisa estiver vazia, não invente: pergunte.
- Cor, fonte, espaço, raio e tempo de animação vêm do tema (`globals.css` e `tailwind.config.ts`). Nada de valor solto no componente, como `text-green-500` ou `#fff`.
- Dados, tabuleiro, vidas, pontos e tempo ficam legíveis o tempo todo. Efeito não cobre número nem bloqueia clique.
- Contraste mínimo: 4,5:1 em texto e 3:1 em texto grande, ícone e borda de controle.
- Nenhuma informação só pela cor: acerto, erro e casa marcada têm também forma, ícone ou texto.
- Com `prefers-reduced-motion`, troque movimento por mudança simples de estado.
- Confira em 390 px e em 1280 px de largura.
