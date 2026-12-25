import React from "react";
import { Button } from "@/components/ui/button";

export interface PlayerMenuButtonProps {
  label: React.ReactNode;
  onClick: () => void;
}

export const PlayerMenuButton: React.FC<PlayerMenuButtonProps> = ({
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

export default PlayerMenuButton;
