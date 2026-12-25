# Prompt: tirar o menu de baixo do Conti Go

O visual novo ficou muito bom. Agora tire a barra de baixo (Home, Jogar, Como Jogar, Perfil) do Conti Go. Ela faz o jogo parecer um site. Cada botão deve ir para o lugar onde o jogador precisa dele, como no Formas do Caos.

**Projeto:** `~/devTestes/contigo`, branch `visual-lajes`. Vale para as duas versões, site e itch.io. O Formas do Caos (`~/devTestes/viral-game`) é só referência: não altere nada lá.

## Como o Formas do Caos faz
- O menu é um saguão: Jogar é a peça principal e os outros destinos ficam em volta, mais discretos.
- Na partida só aparece o que serve para jogar. Sair fica separado e pede confirmação.
- No fim, os botões vêm junto do resultado: jogar de novo e voltar ao menu.
- Cada tela interna tem o seu próprio Voltar.

## Para onde vai cada botão
| Tela | Mudança |
|---|---|
| Início | Jogar continua a pedra grande. Embaixo, três pedras menores: Como Jogar, Perfil e Apoiar (opção B). Apoiar aparece uma vez só. Recorde e moedas no alto levam ao Perfil. |
| Partida | "Sair" no canto superior esquerdo. No lugar da faixa da conta, só o recorde. New, Skip, som e Jogadas ficam onde estão. |
| Sair no meio | Janela com "Continuar" (principal) e "Sair", avisando que o relógio continua e que os pontos da partida não contam. Antes de New ou depois do fim, sai direto. |
| Fim de jogo | New e Início na faixa do "Game Over!", com os pontos. New e Skip saem de baixo, para não repetir. |
| Como Jogar | "Voltar" no canto e "Jogar" no fim da página. |
| Perfil | "Voltar" no canto. |

## Regras
- Não mude as regras do jogo. O relógio não pausa. Se algo exigir mexer na lógica, pare e me pergunte.
- No site, o login continua no Início e no Perfil. Quem está sem login também vê a pedra do Perfil.
- Use só as peças e cores do tema atual, sem dependência nova.
- Aproveite o espaço da barra para aumentar o tabuleiro ou dar respiro à tela.
- Esc volta ou abre a janela de sair. O botão voltar do navegador continua funcionando.
- Todo destino se alcança em até dois toques a partir do Início, e nenhuma tela fica sem saída.
- Botões com pelo menos 44 px, uso por teclado e foco visível.

## Etapas
1. Aplique em todas as telas, nas duas versões.
2. Teste partida, saída no meio, fim, volta e salvamento em computador (1280 x 720), iframe do itch.io (960 x 640) e celular (390 x 844 e deitado).
3. Atualize o GDD, o guia visual e as capturas da página do itch.io.
4. Gere o ZIP novo na pasta `VERSOES ITCH IO` e mostre o antes e depois.

## Está pronto quando
- A barra não existe em nenhuma tela.
- Cada destino antigo continua acessível.
- As regras e os testes de partida passam como antes.
- O ZIP abre e roda sem erro no console.

Não faça commit e não publique no itch.io sem eu pedir.
