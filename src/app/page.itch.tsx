"use client";

import { useEffect } from "react";
import { useSave } from "@/lib/save";
import { useScreen } from "@/hooks/useScreen";
import { Icon } from "@/components/icons";
import Home from "./page";
import Gameplay from "./gameplay/page";
import HowToPlay from "./how_to_play/page";
import Player from "./player/page";

const screens: Record<string, React.ComponentType> = {
  "/": Home,
  "/gameplay": Gameplay,
  "/how_to_play": HowToPlay,
  "/player": Player,
};

/** Versão do itch.io: todas as telas numa página só, sem servidor. */
export default function App() {
  const screen = useScreen();
  const save = useSave();
  const Screen = screens[screen] ?? Home;

  // As chaves importam: em navegadores novos scrollTo devolve uma Promise, e o React a chamaria como limpeza.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [screen]);

  return (
    <>
      {save && !save.persistent && (
        <p className="aviso" role="status">
          <Icon name="LuAlertTriangle" />
          O progresso não será salvo neste navegador.
        </p>
      )}
      <Screen />
    </>
  );
}
