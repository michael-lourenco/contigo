import type { CSSProperties } from "react";
import { sorteio } from "./sorteio";

/** Contorno com alguns cantos cortados e um dos três tons, fixos por posição. */
export function estiloDaLaje(i: number): CSSProperties {
  // Inteiros: o seno varia nas últimas casas entre o servidor e o navegador.
  const c = [0, 1, 2, 3].map((k) => (sorteio(i * 4.7 + k * 3.1) < 0.42 ? Math.round(16 + sorteio(i + k) * 9) : 0));
  const s = sorteio(i * 2.3 + 5);
  return {
    "--tom": `var(--laje${s < 0.33 ? "-clara" : s < 0.68 ? "" : "-escura"})`,
    "--corte": `polygon(${c[0]}% 0, ${100 - c[1]}% 0, 100% ${c[1]}%, 100% ${100 - c[2]}%, ${100 - c[2]}% 100%, ${c[3]}% 100%, 0 ${100 - c[3]}%, 0 ${c[0]}%)`,
  } as CSSProperties;
}
