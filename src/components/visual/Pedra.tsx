import React from "react";
import { cn } from "@/lib/utils";

const lados = (raio: number, dx = 0, dy = 0) =>
  Array.from({ length: 8 }, (_, i) => {
    const a = -Math.PI / 2 + Math.PI / 8 + (i * Math.PI) / 4;
    return [50 + Math.cos(a) * raio + dx, 48 + Math.sin(a) * raio + dy];
  });
const pontos = (p: number[][]) => p.map((q) => q.map((n) => n.toFixed(1)).join()).join(" ");

const fora = lados(46);
const dentro = lados(35);
/** Oito facetas; a luz vem do alto, à esquerda. */
const facetas = fora.map((p, i) => {
  const n = (i + 1) % 8;
  const a = Math.atan2(p[1] + fora[n][1] - 96, p[0] + fora[n][0] - 100);
  const luz = (Math.cos(a + (Math.PI * 3) / 4) + 1) / 2;
  return { d: pontos([p, fora[n], dentro[n], dentro[i]]), luz: (luz * 100).toFixed(0) };
});

interface PedraProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
}

/** Pedra talhada de oito lados, com o conteúdo no poço. */
export function Pedra({ children, className, ...resto }: PedraProps) {
  return (
    <div className={cn("pedra", className)} {...resto}>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <polygon points={pontos(lados(47, 2, 6))} fill="var(--noite)" opacity="0.5" />
        <polygon points={pontos(lados(46, 0, 4))} fill="var(--emenda)" />
        {facetas.map((f) => (
          <polygon key={f.d} points={f.d} style={{ fill: `color-mix(in srgb, var(--pedra-clara) ${f.luz}%, var(--pedra-escura))` }} />
        ))}
        <polygon points={pontos(dentro)} fill="var(--emenda)" />
        <polygon points={pontos(lados(33, 0.6, 1.2))} fill="var(--pedra-poco)" />
      </svg>
      <span className="pedra-miolo">{children}</span>
    </div>
  );
}
