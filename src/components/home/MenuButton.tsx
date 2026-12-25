import React from "react";
import { Button } from "@/components/ui/button";

export interface MenuButtonProps {
  label: string;
  onClick: () => void;
}

export const MenuButton: React.FC<MenuButtonProps> = ({ label, onClick }) => (
  <Button
    className="botao-borda"
    variant="outline"
    onClick={onClick}
  >
    {label}
  </Button>
);
