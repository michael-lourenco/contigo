"use client";
import { useEffect, useRef } from "react";
import { sorteio } from "./sorteio";

type Ponto = [number, number];

function pintar(canvas: HTMLCanvasElement) {
  const c = canvas.getContext("2d");
  if (!c) return;
  const largura = innerWidth, altura = innerHeight;
  const densidade = Math.min(devicePixelRatio || 1, 2);
  canvas.width = largura * densidade;
  canvas.height = altura * densidade;
  c.setTransform(densidade, 0, 0, densidade, 0, 0);

  const estilo = getComputedStyle(document.documentElement);
  const cor = (nome: string) => estilo.getPropertyValue(nome).trim();
  c.fillStyle = cor("--emenda");
  c.fillRect(0, 0, largura, altura);

  const estreito = largura < 900;
  const passo = estreito ? 170 : 250;
  const canto = (i: number, j: number): Ponto => [
    i * passo + (sorteio(i * 31.7 + j * 7.3) - 0.5) * passo * 0.42 - 40,
    j * passo + (sorteio(i * 5.1 + j * 29.9) - 0.5) * passo * 0.36 - 40,
  ];
  for (let j = 0; j * passo < altura + passo; j++) {
    for (let i = 0; i * passo < largura + passo; i++) {
      const cantos = [canto(i, j), canto(i + 1, j), canto(i + 1, j + 1), canto(i, j + 1)];
      const placa: Ponto[] = [];
      cantos.forEach((p, n) => {
        if (sorteio(i * 3.3 + j * 11.1 + n) >= 0.35) return placa.push(p);
        for (const v of [cantos[(n + 3) % 4], cantos[(n + 1) % 4]]) {
          placa.push([p[0] + (v[0] - p[0]) * 0.18, p[1] + (v[1] - p[1]) * 0.18]);
        }
      });
      const contorno = (desvio: number) => {
        c.beginPath();
        placa.forEach(([x, y], n) => (n ? c.lineTo(x + desvio, y + desvio) : c.moveTo(x + desvio, y + desvio)));
        c.closePath();
      };
      const tom = sorteio(i * 9 + j * 4);
      contorno(0);
      c.fillStyle = cor(tom < 0.3 ? "--laje" : "--laje-escura");
      c.fill();
      contorno(2);
      c.lineWidth = 1.5;
      c.strokeStyle = cor("--quina");
      c.stroke();
      contorno(0);
      c.lineWidth = 6;
      c.strokeStyle = cor("--emenda");
      c.stroke();
    }
  }

  // A luz sai de onde ficam os dados; o resto cai na noite.
  const x = estreito ? largura / 2 : largura * 0.27, y = altura * (estreito ? 0.22 : 0.56);
  const luz = c.createRadialGradient(x, y, 0, x, y, Math.max(largura, altura) * 0.62);
  luz.addColorStop(0, "rgba(61, 255, 242, 0.15)");
  luz.addColorStop(0.35, "rgba(10, 30, 42, 0.25)");
  luz.addColorStop(0.75, "rgba(2, 4, 10, 0.66)");
  luz.addColorStop(1, "rgba(2, 4, 10, 0.88)");
  c.fillStyle = luz;
  c.fillRect(0, 0, largura, altura);
}

/** Chão de lajes atrás de todas as telas. Só é pintado de novo quando a janela muda de tamanho. */
export function Chao() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let quadro = 0;
    const repintar = () => {
      cancelAnimationFrame(quadro);
      quadro = requestAnimationFrame(() => pintar(canvas));
    };
    pintar(canvas);
    addEventListener("resize", repintar);
    return () => {
      cancelAnimationFrame(quadro);
      removeEventListener("resize", repintar);
    };
  }, []);
  return <canvas ref={ref} aria-hidden="true" className="fixed inset-0 -z-10 h-full w-full" />;
}
