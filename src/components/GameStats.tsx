import React from "react";
import { Coracao, Ponto } from "./visual/Gemas";

interface GameStatsProps {
  errors: number;
  successes: number;
  generalTimer: number;
  formatTime: (time: number) => string;
  duration: number;
  maxLives: number;
  isPlaying: boolean;
}

export const GameStats: React.FC<GameStatsProps> = ({
  errors,
  successes,
  generalTimer,
  formatTime,
  duration,
  maxLives,
  isPlaying,
}) => {
  const passed = (duration - generalTimer) / duration;
  const minutes = Math.round(duration / 60);

  return (
    <div className="placar" data-fim-perto={(isPlaying && generalTimer <= 30) || undefined}>
      <div className="placar-contas">
        <div className="placar-conta" title="Vidas">
          <Coracao />
          <span>{errors}</span>
          <span key={errors} className="vidas" data-perdeu={errors < maxLives || undefined} aria-hidden="true">
            {Array.from({ length: maxLives }, (_, i) => (
              <i key={i} data-on={i < errors || undefined} />
            ))}
          </span>
        </div>
        <div className="placar-conta text-ouro" title="Pontos">
          <Ponto />
          <span key={successes} className={successes ? "subiu" : undefined}>{successes}</span>
        </div>
      </div>
      <div className="placar-tempo">{formatTime(generalTimer)}</div>
      <div className="trilho" aria-hidden="true">
        <b style={{ width: `${passed * 100}%` }} />
        {Array.from({ length: minutes }, (_, i) => (i + 1) / minutes).map((mark) => (
          <i key={mark} style={{ left: `${mark * 100}%` }} data-foi={passed >= mark || undefined} />
        ))}
      </div>
    </div>
  );
};
