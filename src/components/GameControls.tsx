import React from "react";
import { Icon } from "./icons";
import {
  Round,
} from "@/services/firebase/FirebaseService";
import RoundsHistory from "@/components/RoundsHistory"

interface GameControlsProps {
  gameOver: boolean;
  startNewGame: () => void;
  handleSkipClick: () => void;
  skipDisabled: boolean;
  muted: boolean;
  toggleMute: () => void;
  rounds: Round[];
}

export const GameControls: React.FC<GameControlsProps> = ({
  gameOver,
  startNewGame,
  handleSkipClick,
  skipDisabled,
  muted,
  toggleMute,
  rounds,
}) => (
  <div className="acoes">
    {/* No fim, New fica na faixa do resultado. */}
    {!gameOver && (
      <>
        <button onClick={startNewGame} className="botao-luz">
          New
          <Icon name="PiPlayFill" />
        </button>
        <button
          onClick={handleSkipClick}
          disabled={skipDisabled}
          className="botao-borda"
        >
          <Icon name="PiFastForwardFill" />
          Skip
        </button>
      </>
    )}
    <button
      onClick={toggleMute}
      className="botao-borda"
      aria-label="Som"
      aria-pressed={!muted}
    >
      <Icon name={muted ? "PiSpeakerSimpleXFill" : "PiSpeakerSimpleHighFill"} />
    </button>
    <RoundsHistory roundsData={rounds} />
  </div>
);
