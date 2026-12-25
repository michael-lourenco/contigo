# Conti Go

Jogo de matemática para navegador: três dados, um tabuleiro 8x8 e 5 minutos para marcar números. Um jogador, com login e ranking opcionais.

Fale com o Michael em português do Brasil. Só faça commit quando ele pedir.

## Documentos
- `docs/GDD.md`: regras do jogo. É a fonte da verdade.
- `docs/ART_DIRECTION.md`: guia visual.
- `HOW_TO_PLAY.md`, `HISTORY.md` e `docs-step-by-step/`: material antigo, só para contexto.

## Stack
Next.js 14 (App Router), React 18, TypeScript, Tailwind 3, shadcn/ui, NextAuth e Firebase.

## Comandos
| Para | Comando |
|---|---|
| Rodar | `npm run dev` (porta 3000) |
| Conferir tipos | `npx tsc --noEmit` |
| Gerar build | `npm run build` |
| Rodar o build | `npm start` (porta 3030) |
| Validar o jogo | skill `validar-jogo` |
| Gerar o ZIP do itch.io | `npm run package:itch` (skill `preparar-itch`) |
| Gerar capa e capturas da página | `node scripts/assets-itch.mjs <pasta>` (depois do ZIP) |

Não há testes unitários. `npm run lint` não está configurado: abre um assistente em vez de conferir. `dev` e `build` usam a mesma pasta `.next`, então não rode os dois ao mesmo tempo.

## Mapa
- `src/app/`: rotas. `gameplay/page.tsx` mistura regras e tela da partida.
- `src/components/`: peças do jogo; `ui/` é o shadcn.
- `src/services/calculate/`: conferência da conta.
- `src/services/`: Firebase, login e ranking. Falam com dados reais.
- `src/app/globals.css` e `tailwind.config.ts`: tema. `src/app/pecas.css`: peças do jogo.
- `src/components/visual/`: chão, pedra, ícones e fagulhas. `src/lib/sons.ts`: sons.

## Duas versões
- **Site:** login, Firestore e ranking. É o build padrão.
- **itch.io** (`VERSAO=itch`): sem servidor, progresso no aparelho (`src/lib/save/`). Entra por `src/app/page.itch.tsx`, e um arquivo `X.local.ts(x)` toma o lugar do `X.ts(x)` ao lado. Mudou um, confira o outro.

## Cuidados
- `.env` e `.env.local` têm credenciais: não abra, não mostre e não versione.
- Não teste logado com conta real: o fim da partida grava no Firestore de produção.
