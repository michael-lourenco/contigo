import React from "react";
import { Button } from "@/components/ui/button";

export interface GameplayMenuButtonProps {
  label: React.ReactNode;
  onClick: () => void;
}

export const GameplayMenuButton: React.FC<GameplayMenuButtonProps> = ({
  label,
  onClick,
}) => (
  <Button
    className="botao-borda"
    onClick={onClick}
  >
    {label}
  </Button>
);

export default GameplayMenuButton;
