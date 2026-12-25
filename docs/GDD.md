# GDD do Conti Go

Descreve o jogo como o código está hoje (conferido em 24/12/2026). É a fonte da verdade das regras. Dúvidas ficam em **A CONFIRMAR**; ideias novas, em **Ideias**.

## 1. Visão

Jogo de matemática para navegador, de um jogador, contra o relógio. A cada rodada saem três dados e o jogador procura, em um tabuleiro 8x8, um número que consiga formar com eles. Nasceu em 2019 como adaptação do jogo de mesa Conti 60 (`HISTORY.md`).

- **Público:** a partir de 8 anos, que já conheça as quatro operações.
- **Treina:** cálculo mental, estimativa e decisão sob pressão.

## 2. Regras

### Tabuleiro
- 64 casas em ordem sorteada a cada partida, sem número repetido.
- Números: 0 a 42, 44, 45, 48, 50, 54, 55, 60, 64, 66, 72, 75, 80, 90, 96, 100, 108, 120, 125, 144, 150 e 180.

### Rodada
1. Saem três dados, de 1 a 6.
2. O jogador escolhe uma casa ainda livre.
3. A casa está certa se seu valor sai de uma conta que usa os três dados, uma vez cada, em qualquer ordem, com `+`, `-`, `*` e `/`, com ou sem parênteses. O resultado precisa ser exato; valores intermediários podem ser fracionários.
4. O tabuleiro e o Skip travam por cerca de 1 segundo e saem novos dados. Só vale uma jogada por rodada.

O jogador não informa a conta que fez. Os sinais que piscam entre os dados são só ilustração: 5 expressões sorteadas, uma a cada 0,5 s, sem relação com a resposta.

### Resultado da jogada
| Ação | Situação | Efeito |
|---|---|---|
| Escolher casa | Certa | +1 ponto e a casa fica marcada |
| Escolher casa | Errada | -1 vida |
| Pular (Skip) | Nenhuma casa livre é possível | Nada muda, novos dados |
| Pular (Skip) | Existe casa possível | -1 vida |

### Partida
- Começa com 3 vidas, 0 ponto e 5 minutos. O relógio não para entre rodadas.
- Termina quando as vidas acabam, o tempo chega a zero ou as 64 casas são marcadas. As três situações mostram "Game Over!".
- Fora da partida, o tabuleiro e o Skip ficam travados.
- Não há tela de vitória, pausa, fases, níveis de dificuldade nem outros modos.
- "New" inicia ou reinicia a partida na hora, sem pedir confirmação.

## 3. Conta e progresso

- Dá para jogar sem login. Login com Google.
- Com login, ao fim da partida: moedas somam os pontos, total de partidas soma 1, o recorde sobe se foi superado e a partida entra no histórico (as 10 últimas), com pontos, erros cometidos e tempo jogado.
- Moedas e créditos aparecem na tela, mas não há onde gastar.
- Tudo fica no Firestore; uma cópia do usuário fica no `localStorage`, na chave `user`.
- A página inicial mostra um ranking vindo de uma API externa.

### Versão do itch.io
Mesmas regras, sem login nem ranking. Decisão do Michael em 24/12/2026: salvar no aparelho, como no Formas do Caos.
- Recorde, moedas, total de partidas, as 10 últimas partidas e a escolha do som ficam no `localStorage`, na chave `conti-go.save`. Só `src/lib/save/` lê e grava.
- Salva ao fim da partida. Sair no meio não salva.
- Se o navegador bloquear o armazenamento, o jogo funciona, o progresso vale até fechar e um aviso aparece no topo.
- Save ilegível volta ao começo. Se o formato mudar, `migrate` trata a versão antiga.
- No lugar do ranking, o Início mostra as cinco últimas partidas. No lugar do Logout, o Perfil tem "Apagar progresso", com confirmação.

## 4. Telas

| Tela | Rota | Conteúdo |
|---|---|---|
| Início | `/` | Recorde e moedas (abrem o Perfil) ou login; pedra grande de jogar; pedras Como Jogar, Perfil e Apoiar; ranking |
| Partida | `/gameplay` | Sair, recorde, vidas, pontos, tempo, dados, tabuleiro, New, Skip, som, Jogadas |
| Sair da partida | janela na partida | Aviso, Continuar (principal) e Sair |
| Jogadas | janela na partida | Lista das jogadas da partida; o botão aparece após a primeira jogada |
| Fim | faixa na partida | "Game Over!", pontos, New e Início |
| Como Jogar | `/how_to_play` | Voltar, imagem, regras e números possíveis, Jogar no fim |
| Perfil | `/player` | Voltar, avatar, recorde, moedas, total de partidas, créditos (só acima de zero), últimas partidas, Logout. Sem login, só o botão de entrar |

Não há menu fixo. Do Início se vai a todas as telas, e cada tela tem a sua saída no canto de cima, à esquerda. Nenhum destino fica a mais de dois toques.

Sair no meio da partida abre a janela de confirmação. O relógio continua correndo com ela aberta, e a partida abandonada não conta. Antes do New e depois do fim, sai direto. O voltar do navegador sai sem perguntar. `/teste` é uma página de teste, fora do jogo.

## 5. Controles e som

- Mouse ou toque. Os botões aceitam Tab e Enter. Esc volta ao Início, abre a confirmação de sair durante a partida ou fecha a janela aberta.
- Três sons, feitos no próprio jogo (`src/lib/sons.ts`): início, acerto e erro. Pular certo usa o som de acerto. O botão de som silencia; no site a escolha não é salva, no itch.io é.

## 6. A CONFIRMAR

Diferenças entre o que o jogo diz e o que faz, vistas no código:

1. Em "Jogadas", o tempo é o que restava no relógio no começo da rodada, e não o gasto nela, como diz `MATCH_ROUNDS_DATA.md`. Pulos não entram na lista.
2. Os textos misturam português e inglês (New, Skip, Game Over!, Best Score). É intencional?
3. Para que servem os créditos (estrela)?

## 7. Ideias

Nada aqui está aprovado. Vazio por enquanto.

## 8. Histórico

- **25/12/2026**, pedido pelo Michael (Início na opção B, com pedras): sai o menu de baixo. Os destinos passam para o Início, Sair, Voltar e a faixa do fim. Regras da partida iguais.
- **25/12/2026**, autorizado pelo Michael: o histórico grava os erros cometidos (vidas perdidas) e o tempo jogado, em vez das vidas e do tempo que restavam numa rodada anterior. No itch.io, partidas antigas mostram "-" nessas colunas; no site, as antigas ficam com os números antigos.
- **24/12/2026**, pedido pelo Michael: versão do itch.io com progresso salvo no aparelho.
- **24/12/2026**, autorizado pelo Michael: uma jogada por rodada, mesmo com cliques seguidos; tabuleiro e Skip travados fora da partida; marcar as 64 casas encerra a partida.
