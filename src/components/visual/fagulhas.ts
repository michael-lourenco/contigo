interface Fagulha { x: number; y: number; angulo: number; vel: number; comp: number; larg: number; cor: string; idade: number; dura: number }

let tela: HTMLCanvasElement | null = null;
let vivas: Fagulha[] = [];
let anterior = 0;

function ajustar() {
  if (!tela) return;
  const d = Math.min(devicePixelRatio || 1, 2);
  tela.width = innerWidth * d;
  tela.height = innerHeight * d;
  tela.getContext("2d")?.setTransform(d, 0, 0, d, 0, 0);
}

function quadro(agora: number) {
  const g = tela?.getContext("2d");
  if (!g) return;
  const dt = Math.min(Math.max((agora - anterior) / 1000, 0.001), 0.05);
  anterior = agora;
  g.clearRect(0, 0, innerWidth, innerHeight);
  g.globalCompositeOperation = "lighter";
  vivas = vivas.filter((f) => (f.idade += dt) < f.dura);
  for (const f of vivas) {
    const resto = 1 - f.idade / f.dura;
    const longe = f.vel ? f.vel * f.idade * (1 + resto) + 14 : 0;
    const c = Math.cos(f.angulo), s = Math.sin(f.angulo);
    const x = f.x + c * longe, y = f.y + s * longe, comp = f.comp * resto;
    g.fillStyle = f.cor;
    for (const [larg, forca] of [[f.larg * 2.6, 0.28], [f.larg, 0.9]]) {
      g.globalAlpha = resto * forca;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + c * comp * 0.35 - s * larg, y + s * comp * 0.35 + c * larg);
      g.lineTo(x + c * comp, y + s * comp);
      g.lineTo(x + c * comp * 0.35 + s * larg, y + s * comp * 0.35 - c * larg);
      g.fill();
    }
  }
  if (vivas.length) requestAnimationFrame(quadro);
  else {
    anterior = 0;
    removeEventListener("resize", ajustar);
    tela?.remove();
    tela = null;
  }
}

/** Solta riscos finos a partir do meio de um elemento, na cor de um token do tema. */
export function soltarFagulhas(alvo: Element, token: string) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const r = alvo.getBoundingClientRect();
  const x = r.x + r.width / 2, y = r.y + r.height / 2;
  const estilo = getComputedStyle(document.documentElement);
  const cor = estilo.getPropertyValue(token).trim(), clara = estilo.getPropertyValue("--texto").trim();
  for (let i = 0; i < 14; i++) {
    vivas.push({ x, y, angulo: (i / 14) * Math.PI * 2 + Math.random() * 0.4, vel: r.width * (2.2 + Math.random() * 2.6), comp: r.width * (0.3 + Math.random() * 0.4), larg: 1.5, cor, idade: 0, dura: 0.36 });
  }
  for (let i = 0; i < 4; i++) {
    vivas.push({ x, y, angulo: (i * Math.PI) / 2, vel: 0, comp: r.width * 0.95, larg: r.width * 0.05, cor: clara, idade: 0, dura: 0.16 });
  }
  if (!tela) {
    tela = document.createElement("canvas");
    tela.setAttribute("aria-hidden", "true");
    tela.className = "pointer-events-none fixed inset-0 z-40 h-full w-full";
    document.body.append(tela);
    addEventListener("resize", ajustar);
    ajustar();
    anterior = performance.now();
    requestAnimationFrame(quadro);
  }
}
