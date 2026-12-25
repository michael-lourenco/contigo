---
name: preparar-itch
description: Prepara e confere o pacote do Conti Go para o itch.io, sem publicar. Use quando pedirem o ZIP, o pacote ou a versão do itch.io.
---
# Preparar para o itch.io

Esta skill nunca publica. O envio é do Michael.

1. Rode a skill `validar-jogo`.
2. **Gerar** o ZIP. O comando também confere a estrutura e recusa código de conta, Firebase ou chaves no pacote:

```bash
npm run package:itch
```

3. **Jogar** o ZIP num iframe, em subpasta e em outra origem, como no itch.io. Leva cerca de 1 minuto:

```bash
node .claude/skills/preparar-itch/scripts/jogar-pacote.mjs conti-go-html5.zip capturas/itch
```

4. Abra as capturas, corrija cada `FALHOU` e repita desde o passo 2.
5. Entregue o caminho do pacote, o tamanho e o resultado. O `npm run package:itch` troca a pasta `.next`: rode `npm run build` antes de voltar a testar o site.

Ainda fica sem teste a página real do itch.io, com celular de verdade.
