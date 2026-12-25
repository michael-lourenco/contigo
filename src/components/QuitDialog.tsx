import React from "react";
import { Janela } from "./Janela";

interface QuitDialogProps {
  points: number;
  onStay: () => void;
  onQuit: () => void;
}

export const QuitDialog: React.FC<QuitDialogProps> = ({ points, onStay, onQuit }) => (
  <Janela label="Sair da partida?" onClose={onStay} className="janela-curta">
    <h2 className="text-xl">Sair da partida?</h2>
    <p className="my-5 text-lg">
      O relógio continua correndo. Se sair, esta partida não conta
      {points > 0 && ` e você perde ${points === 1 ? "1 ponto" : `${points} pontos`}`}.
    </p>
    <div className="flex flex-wrap gap-3">
      <button onClick={onStay} className="botao-luz flex-1 !justify-center">
        Continuar
      </button>
      <button onClick={onQuit} className="botao-borda flex-1">
        Sair
      </button>
    </div>
  </Janela>
);
