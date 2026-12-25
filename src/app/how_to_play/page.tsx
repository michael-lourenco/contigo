"use client";

import { useNavigation } from "@/hooks/useNavigation";
import { BackButton } from "@/components/BackButton";
import { Icon, type IconName } from "@/components/icons";
import { estiloDaLaje } from "@/components/visual/laje";

const steps: { icon: IconName; label: string; certo?: true; errado?: true }[] = [
  { icon: "LuPlay", label: "Início do Jogo" },
  { icon: "LuDices", label: "Receber Números" },
  { icon: "LuCalculator", label: "Realizar Cálculo" },
  { icon: "LuLayoutGrid", label: "Marcar Tabuleiro" },
  { icon: "LuSearch", label: "Verificar Resultado" },
  { icon: "LuCheck", label: "Resultado Correto", certo: true },
  { icon: "LuX", label: "Resultado Incorreto", errado: true },
  { icon: "PiFastForwardFill", label: "Pular Rodada" },
  { icon: "LuFlag", label: "Fim do Jogo" },
];

export default function HowToPlay() {
  const navigation = useNavigation();

  const possibleNumbers = [
    0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20,
    21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39,
    40, 41, 42, 44, 45, 48, 50, 54, 55, 60, 64, 66, 72, 75, 80, 90, 96, 100,
    108, 120, 125, 144, 150, 180,
  ];

  return (
    <div className="flex min-h-dvh flex-col">
      <main className="pagina texto flex-grow">
        <div className="topo">
          <BackButton />
        </div>
        <h1>Como Jogar</h1>
        <section>
          <h2>Fluxo da Sequência do Jogo</h2>
          <ol className="caminho !list-none !p-0">
            {steps.map((step) => (
              <li key={step.label} data-certo={step.certo} data-errado={step.errado}>
                <Icon name={step.icon} />
                {step.label}
              </li>
            ))}
          </ol>
        </section>

        <p>
          No <strong>CONTI GO</strong>, você joga contra o relógio (
          <Icon name="LuClock" />) em um tabuleiro (
          <Icon name="LuLayoutGrid" />) 8x8. A cada
          rodada, são sorteados 3 números (
          <Icon name="LuDices" />
          ). Você deve usar operações matemáticas (
          <Icon name="LuPlus" />,{" "}
          <Icon name="LuMinus" />,
          <Icon name="LuX" />,{" "}
          <Icon name="LuDivide" />) para obter um
          número que corresponda a uma casa no tabuleiro. O objetivo é marcar
          todas as casas antes que o tempo (
          <Icon name="LuClock" />) acabe ou antes de
          errar <Icon name="LuHeartCrack" /> três
          vezes. Com 3 vidas (
          <Icon name="LuHeart" className="!text-perigo" />
          ), você deve ser rápido e preciso para vencer!
        </p>

        <section>
          <h2>
            <Icon name="LuBookOpen" /> Sobre o Jogo
          </h2>
          <ul>
            <li>
              <Icon name="LuLayoutGrid" />
              <strong>Gênero:</strong> Jogo de Tabuleiro
            </li>
            <li>
              <Icon name="LuMonitor" />
              <strong>Plataforma:</strong> PC, Android
            </li>
            <li>
              <Icon name="LuUser" />
              <strong>Nº de Jogadores:</strong> 1
            </li>
            <li>
              <Icon name="LuUserCircle" />
              <strong>Idade:</strong> 8+
            </li>
          </ul>
        </section>

        <section>
          <h2>
            <Icon name="LuBoxes" /> Componentes do Jogo
          </h2>
          <ul className="pontos">
            <li>Tabuleiro 8x8 com 64 casas numeradas.</li>
            <li>64 números (veja a relação no final desta explicação).</li>
            <li>
              3 números (<Icon name="LuDices" />)
              sorteados a cada rodada.
            </li>
            <li>
              3 vidas (
              <Icon name="LuHeart" className="!text-perigo" />
              ).
            </li>
            <li>
              Um tempo (<Icon name="LuClock" />)
              principal de 5 minutos.
            </li>
          </ul>
        </section>

        <section>
          <h2>
            <Icon name="LuPlay" /> Regras do Jogo
          </h2>
          <ol>
            <li>
              São sorteados 3 numeros (
              <Icon name="LuDices" />
              ).
            </li>
            <li>
              O jogador faz operações (
              <Icon name="LuPlus" />,
              <Icon name="LuMinus" />,{" "}
              <Icon name="LuX" />,
              <Icon name="LuDivide" />) com os
              números sorteados para obter um valor.
            </li>
            <li>
              O valor obtido corresponde a uma casa numerada no tabuleiro.
            </li>
            <li>O jogador marca a casa correspondente no tabuleiro.</li>
            <li>
              O tempo (<Icon name="LuClock" />)
              principal continua correndo.
            </li>
          </ol>

          <h2 className="mt-7">
            <Icon name="LuTrophy" /> Como Ganhar ou Perder
          </h2>
          <p className="mb-2">O jogo pode terminar de três maneiras:</p>
          <ul className="pontos">
            <li>O jogador marca todas as casas do tabuleiro.</li>
            <li>
              O tempo (<Icon name="LuClock" />)
              principal se esgota.
            </li>
            <li>
              O jogador comete 3 erros (
              <Icon name="LuHeartCrack" />
              ).
            </li>
          </ul>
        </section>

        <section>
          <h2>
            <Icon name="LuDices" /> Números possíveis
          </h2>
          <div className="numeros">
            {possibleNumbers.map((number, i) => (
              <div key={number} className="casa" style={estiloDaLaje(i)}>
                <span>{number}</span>
              </div>
            ))}
          </div>
        </section>

        <button
          onClick={() => navigation.navigateTo("/gameplay")}
          className="botao-luz justify-self-center !px-10"
        >
          Jogar
          <Icon name="PiPlayFill" />
        </button>
      </main>
    </div>
  );
}
