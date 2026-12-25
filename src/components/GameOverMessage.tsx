import React, { useEffect, useRef, useState } from "react";
import { Icon } from "./icons";
import { Ponto } from "./visual/Gemas";

/** Os botões esperam um instante, para um toque atrasado no tabuleiro não começar outra partida. */
const ARM_DELAY_MS = 600;

interface GameOverMessageProps {
  gameOver: boolean;
  points: number;
  onNew: () => void;
  onHome: () => void;
}

const GameOver: React.FC<Omit<GameOverMessageProps, "gameOver">> = ({ points, onNew, onHome }) => {
  const [armed, setArmed] = useState(false);
  const again = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => setArmed(true), ARM_DELAY_MS);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (armed && !document.querySelector("dialog[open]")) again.current?.focus({ preventScroll: true });
  }, [armed]);

  return (
    <div className="fim">
      <div role="status" className="contents">
        <div className="fim-titulo">Game Over!</div>
        <div className="fim-pontos" title="Pontos">
          <Ponto />
          {points}
        </div>
      </div>
      <div className="fim-acoes">
        <button ref={again} onClick={onNew} disabled={!armed} className="botao-luz">
          New
          <Icon name="PiPlayFill" />
        </button>
        <button onClick={onHome} disabled={!armed} className="botao-borda">
          <Icon name="PiHouseFill" />
          Início
        </button>
      </div>
    </div>
  );
};

export const GameOverMessage: React.FC<GameOverMessageProps> = ({ gameOver, ...props }) =>
  gameOver ? <GameOver {...props} /> : null;
