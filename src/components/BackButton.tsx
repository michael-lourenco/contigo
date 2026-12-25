import React, { useEffect, useRef } from "react";
import { useNavigation } from "@/hooks/useNavigation";
import { Icon } from "./icons";

interface BackButtonProps {
  label?: string;
  /** Sem isto, leva ao Início. */
  onBack?: () => void;
}

/** Saída de cada tela, no canto. A tecla Esc faz o mesmo. */
export const BackButton: React.FC<BackButtonProps> = ({ label = "Voltar", onBack }) => {
  const navigation = useNavigation();
  const back = onBack ?? (() => navigation.navigateTo("/"));
  const latest = useRef(back);
  latest.current = back;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // Com uma janela aberta, Esc fecha a janela.
      if (e.key !== "Escape" || e.repeat || document.querySelector("dialog[open]")) return;
      // Sem isto, o mesmo Esc fecharia a janela que acabou de abrir.
      e.preventDefault();
      latest.current();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <button onClick={back} className="voltar">
      <Icon name="LuChevronLeft" />
      {label}
    </button>
  );
};
