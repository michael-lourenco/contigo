// Gera capa, banner, fundo e capturas da página do itch.io a partir do próprio jogo (pasta out/, feita por package:itch).
// Uso: node scripts/assets-itch.mjs <pasta-de-saida>
import { mkdirSync, readFileSync } from "node:fs";
import { createServer } from "node:http";
import path from "node:path";
import { abrirContexto, alcancaveis, casas, jogar, lerDados } from "../.claude/skills/rodar-e-capturar/scripts/navegador.mjs";

const saida = path.resolve(process.argv[2] ?? "capturas/assets-itch");
mkdirSync(saida, { recursive: true });
const OUT = path.resolve(import.meta.dirname, "../out");
const TIPOS = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2" };
const servidor = createServer((req, res) => {
  const a = path.join(OUT, path.normalize(req.url.split("?")[0].slice(1) || "index.html"));
  try { res.writeHead(200, { "content-type": TIPOS[path.extname(a)] ?? "application/octet-stream" }).end(readFileSync(a)); }
  catch { res.end(); }
});
await new Promise((r) => servidor.listen(0, r));
const url = `http://localhost:${servidor.address().port}/`;
const foto = async (p, nome) => { await p.screenshot({ path: path.join(saida, nome) }); console.log(nome); };

async function abrir(opcoes) {
  const { navegador, contexto } = await abrirContexto(opcoes);
  const p = await contexto.newPage();
  await p.goto(url);
  await p.getByRole("button", { name: "Jogar", exact: true }).waitFor();
  await p.waitForTimeout(500);
  return { p, navegador };
}
async function irPara(p, nome) {
  const saida = p.getByRole("button", { name: /^(Voltar|Sair)$/ });
  if (await saida.count()) await saida.click();
  await p.getByRole("button", { name: nome, exact: true }).click();
}

/* ---------- Artes: as peças do jogo, montadas em outra composição ---------- */
const ARTES = {
  "capa-1260x1000.png": { w: 630, h: 500, css: `
    .arte { justify-items: center; align-content: start; padding-top: 28px; gap: 20px; }
    .nome { font-size: 86px; } .pedras { gap: 16px; } .pedras .pedra { width: 112px; font-size: 50px; } .sinal { font-size: 42px; }
    .lajes { grid-template-columns: repeat(5, 114px); gap: 6px; } .lajes .casa { height: 114px; font-size: 42px; }` },
  "banner-1920x480.png": { w: 960, h: 240, css: `
    .arte { grid-template: "nome lajes" auto "pedras lajes" auto / auto auto; align-content: center; justify-content: center; align-items: center; gap: 18px 56px; }
    .nome { grid-area: nome; font-size: 84px; } .pedras { grid-area: pedras; gap: 12px; justify-content: center; } .pedras .pedra { width: 84px; font-size: 37px; } .sinal { font-size: 30px; }
    .lajes { grid-area: lajes; grid-template-columns: repeat(4, 86px); gap: 5px; } .lajes .casa { height: 86px; font-size: 31px; }`, numeros: [[36, 75, 11, 48], [90, 120, 64, 7], [15, 28, 100, 42]] },
  "fundo-1920x1080.png": { w: 1920, h: 1080, dpr: 1, vazia: true },
};
for (const [nome, a] of Object.entries(ARTES)) {
  const { p, navegador } = await abrir({ viewport: { width: a.w, height: a.h }, deviceScaleFactor: a.dpr ?? 2, reducedMotion: "reduce" });
  await irPara(p, "Jogar");
  await p.locator(".number-box").first().waitFor();
  await p.evaluate(({ a }) => {
    const pedra = document.querySelector(".number-box").outerHTML;
    const cortes = [...document.querySelectorAll(".casa")].map((c) => c.getAttribute("style"));
    const visto = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 13l6 6L21 5" fill="none" stroke="currentColor" stroke-width="5"/></svg>';
    const numeros = a.numeros ?? [[36, 75, 120, 48, 90], [64, 7, 11, 28, 100]];
    for (const e of [...document.body.children]) if (e.tagName !== "CANVAS" && e.tagName !== "SCRIPT") e.style.display = "none";
    if (a.vazia) return;
    const arte = document.createElement("div");
    arte.className = "arte";
    const dado = (n) => pedra.replace(/(<span class="pedra-miolo">)[^<]*/, `$1${n}`);
    arte.innerHTML = `<div class="nome">Conti GO</div>
      <div class="pedras">${[5, 4, 6].map(dado).join('<b class="sinal">×</b>')}</div>
      <div class="lajes">${numeros.flat().map((n, i) => `<div class="casa ${n === 120 ? "authenticated" : ""}" style="${cortes[i * 3 + 1]}"><span>${n}</span>${n === 120 ? visto : ""}</div>`).join("")}</div>`;
    const estilo = document.createElement("style");
    estilo.textContent = `.arte { position: fixed; inset: 0; display: grid; overflow: hidden; }
      .nome { font: 700 90px/1 var(--fonte-titulo); white-space: nowrap; text-shadow: 0 5px 0 var(--noite), 0 0 40px var(--luz-fraca); }
      .pedras { display: flex; align-items: center; } .sinal { color: var(--ouro); font-family: var(--fonte-titulo); line-height: 1; }
      .lajes { display: grid; } .lajes .authenticated { box-shadow: 0 0 40px var(--luz); } ${a.css}`;
    document.head.append(estilo);
    document.body.append(arte);
  }, { a });
  await p.waitForTimeout(300);
  await foto(p, nome);
  await navegador.close();
}

/* ---------- Capturas: partidas de verdade ---------- */
/** Marca uma casa possível sorteada, para o tabuleiro não encher em fila. */
async function acertar(p) {
  const alvo = alcancaveis(await lerDados(p));
  const livres = await casas(p).evaluateAll((bs) => bs.map((b, i) => ({ i, v: Number(b.innerText), livre: !b.disabled })));
  const boas = livres.filter((c) => c.livre && alvo.has(c.v));
  if (!boas.length) return;
  await casas(p).nth(boas[Math.floor(Math.random() * boas.length)].i).click();
}
async function comecar(p, acertos) {
  await irPara(p, "Jogar");
  await p.getByRole("button", { name: "New" }).click();
  await casas(p).first().waitFor();
  for (let i = 0; i < acertos; i++) { await acertar(p); await p.waitForTimeout(1250); }
}
{
  const { p, navegador } = await abrir({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1.5 });
  await foto(p, "captura-4-inicio.png");
  await irPara(p, "Como Jogar"); await p.waitForTimeout(400); await foto(p, "captura-5-como-jogar.png");
  await comecar(p, 14);
  await acertar(p); await p.waitForTimeout(650); await foto(p, "captura-1-partida.png");
  await p.waitForTimeout(800);
  await jogar(p, false); await p.waitForTimeout(600); await foto(p, "captura-2-erro.png");
  for (let i = 0; i < 2; i++) { await p.waitForTimeout(1300); await jogar(p, false); }
  await p.getByText("Game Over!").waitFor(); await p.waitForTimeout(700); await foto(p, "captura-3-fim-de-jogo.png");
  await navegador.close();
}
{
  const { p, navegador } = await abrir({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await comecar(p, 9); await p.waitForTimeout(300); await foto(p, "captura-6-celular.png");
  await navegador.close();
}
servidor.closeAllConnections(); servidor.close();
