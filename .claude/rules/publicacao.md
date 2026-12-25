# Publicação

- Nunca publique no itch.io, na Vercel ou em outro lugar sem autorização do Michael para aquela publicação.
- `git push` na `main` também publica: `.github/workflows/static.yml` envia o repositório inteiro ao GitHub Pages. Trabalhe em branch.
- O itch.io recebe um ZIP estático: `index.html` na raiz, caminhos relativos e nomes com maiúsculas exatas. Limites: 1.000 arquivos, 500 MB no total, 200 MB por arquivo e 240 caracteres por caminho ([documentação](https://itch.io/docs/creators/html5), vista em 24/12/2026).
- A versão do itch.io sai desta pasta (decisão do Michael, 24/12/2026).
- A versão do itch.io não tem login nem ranking: o progresso fica no aparelho (decisão do Michael, 24/12/2026). Gere com `npm run package:itch`; a skill `preparar-itch` confere.
- Nenhuma chave de `.env` pode entrar no pacote. O que fala com servidor precisa de um arquivo `.local.ts(x)` ao lado para a versão do itch.io.
