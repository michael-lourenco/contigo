---
name: aplicar-estilo
description: Passo a passo para levar uma tela ou componente do Conti Go ao novo visual sem mudar o jogo. Use quando pedirem para redesenhar, estilizar ou animar uma tela.
---
# Aplicar o estilo

Faça uma tela por vez.

1. **Pré-condição.** Em `docs/ART_DIRECTION.md`, as seções 3 a 7 precisam estar preenchidas e aprovadas pelo Michael. Se não estiverem, pare e avise.
2. **Branch.** Confirme que não está na `main`.
3. **Antes.** Tenha capturas do estado atual (skill `rodar-e-capturar`).
4. **Tema.** Se faltar um valor, crie o token em `globals.css` e `tailwind.config.ts` e registre no guia. Só depois use no componente.
5. **Tela.** Mude marcação e classes. Mantenha handlers, `disabled`, textos, estados e a ordem dos elementos interativos.
6. **Resposta.** Cubra passar o mouse, foco do teclado, clique, desabilitado, acerto e erro, e a versão com movimento reduzido.
7. **Conferir.** Rode `validar-jogo`, capture o depois e chame `guardiao-do-gameplay` e `diretor-de-arte`.
8. **Entregar.** Mostre antes e depois e diga o que não foi conferido.
