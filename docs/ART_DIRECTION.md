# Guia visual do Conti Go

**Estado: versão A aprovada pelo Michael em 24/12/2026 e aplicada em todas as telas.** Tema em `src/app/globals.css`, peças em `src/app/pecas.css`, desenhos em `src/components/visual/`. `docs/previas/partida.html` guarda a prévia, com a versão B que não foi escolhida.

## 1. Direção
- **Objetivo:** parecer da mesma família do Formas do Caos, sem copiar logo, personagens nem elementos que só fazem sentido lá.
- **Referência:** `~/devTestes/viral-game`, somente leitura. Bases: `src/style.css`, `src/ui/*.css`, `docs/estudo/noite-acesa.md`.
- **Resumo:** o jogo acontece à noite, sobre lajes de pedra. Só brilha o que importa: os dados, a casa marcada e a ação principal.

| No Formas do Caos | No Conti Go |
|---|---|
| Piso de placas irregulares com emendas escuras | Fundo de todas as telas e casas do tabuleiro |
| O herói ilumina o chão em volta | Os dados iluminam o chão; a casa marcada acende |
| Pedra talhada de oito lados | Os três dados, o jogar e os atalhos do Início |
| Barra de vida vermelha em segmentos | As três vidas, com coração e número |
| Relógio grande e linha dos marcos | Tempo grande e trilho com um losango por minuto |
| JOGAR ciano, única peça cheia da tela | Botão New; os outros têm só borda |
| Fagulhas em fuso, sem círculos | Acerto (ciano) e erro (vermelho) |
| Faixa escura com título grande no resultado | "Game Over!" com os pontos, New e Início |

## 2. Ponto de partida
Como o jogo era antes desta mudança:
- Fundo quase branco (`--background: #f8fafc`) e caixas com borda tracejada fina em quase tudo.
- Arial no corpo; a fonte Geist é carregada, mas não é usada.
- Verde (`--chart-2`) para ação, roxo (`--chart-4`) para casa marcada e operadores, vermelho para erro.
- Acerto e erro só mudam o placar e o som; a casa errada não dá resposta visual.
- Fim de jogo é uma linha de texto.
- Há um tema `.dark` em `globals.css` que nada ativa.
- Várias telas usam cores fixas do Tailwind em vez do tema.

## 3. Paleta
| Papel | Token | Valor | Onde usa |
|---|---|---|---|
| Fundo | `--noite` | `#02040a` | Atrás de tudo |
| Laje | `--laje-clara`, `--laje`, `--laje-escura` | `#173a4b`, `#12303f`, `#0e2733` | Casas e placas do chão |
| Emenda | `--emenda` | `#06121a` | Vão entre lajes |
| Quina | `--quina` | `#3d7486` | Borda acesa da laje |
| Texto | `--texto`, `--apoio` | `#f4f1ea`, `#b9c6d6` | Principal e apoio |
| Luz | `--luz`, `--tinta` | `#3dfff2`, `#03201e` | Ação principal e casa marcada; texto sobre a luz |
| Ganho | `--ouro` | `#ffc94a` | Pontos, moedas e operadores |
| Perigo | `--perigo` | `#ff4a5c` | Vidas, erro e fim do tempo. Nunca em enfeite |
| Colocação | `--prata`, `--bronze` | `#c9d3e0`, `#e0935a` | Segundo e terceiro do ranking; o primeiro usa `--ouro` |
| Tempos | `--tempo-toque`, `--tempo-entra`, `--tempo-acende` | `0.12s`, `0.32s`, `0.42s` | Toque, entrada de peças e casa que acende |

Os tons `-alta`, `-baixa`, `-alto` e `-baixo` de cada cor servem só para luz e sombra da mesma peça.

## 4. Tipografia
- **Unbounded 700:** tempo, dados, pontos, vidas, botões e títulos.
- **Nunito 700 e 800:** números do tabuleiro e textos. O "180" em Unbounded não cabe na casa no celular.
- Arquivos locais (licença OFL), sem dependência nova. Placar com algarismos de largura fixa.
- Mínimo: 14 px.

## 5. Formas, bordas e brilho
- Cantos retos ou cortados, nunca arredondados.
- A luz vem do alto, à esquerda: quina clara em cima, sombra embaixo.
- Brilho só nos dados, nas pedras do Início, em New e na casa marcada.
- Navegação dentro do cenário, sem barra fixa: pedras no Início, saída com seta no canto de cima à esquerda, ação principal em ciano.
- Casa marcada tem visto; casa errada tem X.

## 6. Fundo e partículas
- Placas desenhadas uma vez em canvas e refeitas só quando a janela muda de tamanho.
- Fagulhas finas, por menos de 0,4 s, sem tapar número.
- Fundo sem movimento durante a partida.

## 7. Movimento
| Momento | Animação | Duração | Com movimento reduzido |
|---|---|---|---|
| Passar o mouse | A laje acende | imediato | Igual |
| Clicar | A peça afunda | 0,12 s | Sem deslocar |
| Jogada certa | A casa acende, solta fagulhas e o ponto cresce | 0,42 s | A casa muda de cor e ganha o visto |
| Jogada errada | Casa vermelha com X, tremor curto do tabuleiro e da barra de vidas | 0,3 s | A casa muda de cor e ganha o X |
| Novos dados | As pedras caem em sequência | 0,32 s | Aparecem no lugar |
| Últimos 30 s | Tempo rosado e trilho pulsando | 1 s | Só a cor |
| Fim de jogo | A faixa entra com o título | 0,38 s | Aparece no lugar |

Nenhuma animação atrasa a rodada.

## 8. Som
Os três sons são feitos no próprio jogo (`src/lib/sons.ts`), na linha do Formas do Caos, sem baixar arquivo. Início: arpejo que sobe. Acerto: três notas que sobem. Erro: queda grave.

## 9. Fazer e evitar
| Fazer | Evitar |
|---|---|
| Uma peça cheia e brilhante por tela | Vários botões brilhando juntos |
| Linha fina embaixo de ações secundárias | Caixa com borda em volta de tudo |
| Vermelho só para vida e erro | Vermelho em enfeite ou em Logout com destaque |
| Número sempre no ponto mais claro da peça | Efeito por cima do número |
