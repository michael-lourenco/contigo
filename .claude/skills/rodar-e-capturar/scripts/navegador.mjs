// Base comum dos scripts: acha o Playwright, sobe o jogo e isola a rede.
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const PORTA = Number(process.env.PORTA ?? 3055);

/** O projeto não tem Playwright como dependência; PLAYWRIGHT_DIR aponta uma pasta node_modules que tenha. */
function carregarPlaywright() {
  const pastas = [
    process.env.PLAYWRIGHT_DIR,
    path.join(RAIZ, "node_modules"),
    path.resolve(RAIZ, "../_auditoria-tools/node_modules"),
    path.resolve(RAIZ, "../clinica/node_modules"),
  ].filter(Boolean);
  for (const pasta of pastas) {
    try {
      const pw = createRequire(path.join(pasta, "x.js"))(path.join(pasta, "playwright"));
      const navegador = pw.chromium.executablePath().replace(/chromium-(\d+).*/, "chromium_headless_shell-$1");
      if (existsSync(navegador)) return pw;
    } catch {}
  }
  throw new Error("Nenhum Playwright com navegador instalado foi encontrado. Informe PLAYWRIGHT_DIR=/caminho/node_modules");
}

/** Usa URL_JOGO se existir; senão sobe `next dev` (ou `next start`, com modo "start") e devolve como encerrar. */
export async function subirJogo(modo = "dev") {
  if (process.env.URL_JOGO) return { url: process.env.URL_JOGO, parar() {} };
  const url = `http://localhost:${PORTA}`;
  if (await fetch(url).then(() => true, () => false)) {
    throw new Error(`A porta ${PORTA} já está em uso. Defina PORTA ou URL_JOGO.`);
  }
  const proc = spawn("node_modules/.bin/next", [modo, "-p", String(PORTA)], {
    cwd: RAIZ, detached: true, stdio: "ignore",
    env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1" },
  });
  const parar = () => { try { process.kill(-proc.pid); } catch {} };
  process.on("exit", parar);
  for (const s of ["SIGINT", "SIGTERM"]) process.on(s, () => process.exit(1));
  for (let i = 0; i < 90; i++) {
    if (proc.exitCode !== null) throw new Error("O servidor do jogo encerrou ao subir.");
    if (await fetch(url).then((r) => r.ok, () => false)) return { url, parar };
    await new Promise((r) => setTimeout(r, 1000));
  }
  parar();
  throw new Error("O jogo não respondeu em 90 s.");
}

const RANKING = {
  id: "teste", name: "Ranking CONTI GO", owner: "teste", description: "dados fictícios", type: "SCORE_ORDER_LARGER_IS_BETTER", date: null,
  leaderboard: [["Ana", 31], ["Bruno", 24], ["Carla", 18], ["Davi", 9]].map(([name, score], i) => ({ id: String(i), name, score, date: null })),
};
const quando = "2026-01-10T12:00:00.000Z";
const JOGADOR = {
  displayName: "Jogador Teste", email: "teste@example.com", photoURL: "",
  best_score: { value: 31, updatedAt: quando }, currency: { value: 120, updatedAt: quando },
  credits: { value: 2, updatedAt: quando }, total_games: { value: 14, updatedAt: quando },
  match_history: [{ id: 1, date: quando, score: 31, errors: 1, duration: "0" }, { id: 2, date: quando, score: 12, errors: 1, duration: "95" }],
};

/** Abre um contexto sem acesso externo: Firebase e ranking reais nunca são tocados. */
export async function abrirContexto(opcoes = {}, { logado = false } = {}) {
  const { chromium } = carregarPlaywright();
  const navegador = await chromium.launch({ args: ["--no-sandbox"] });
  const contexto = await navegador.newContext(opcoes);
  await contexto.route("**/*", (rota) => {
    const url = new URL(rota.request().url());
    const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*" };
    if (url.pathname.includes("/leaderboards/findFirstByOwnerAndDate/")) return rota.fulfill({ json: RANKING, headers: cors });
    if (url.pathname === "/api/sendLeaderboard") return rota.abort();
    if (url.pathname === "/api/auth/session" && logado) {
      return rota.fulfill({ json: { user: { name: JOGADOR.displayName, email: JOGADOR.email }, expires: "2099-01-01T00:00:00.000Z" } });
    }
    return url.hostname === "localhost" || !url.protocol.startsWith("http") ? rota.continue() : rota.abort();
  });
  if (logado) await contexto.addInitScript((u) => localStorage.setItem("user", JSON.stringify(u)), JOGADOR);
  return { navegador, contexto };
}

/** Valores que três dados alcançam, calculados aqui de propósito, sem usar o CalculateService do jogo. */
export function alcancaveis(dados) {
  const op = [(a, b) => a + b, (a, b) => a - b, (a, b) => a * b, (a, b) => a / b];
  const ordens = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
  const s = new Set();
  for (const o of ordens) {
    const [a, b, c] = o.map((i) => dados[i]);
    for (const f of op) for (const g of op) { s.add(g(f(a, b), c)); s.add(f(a, g(b, c))); }
  }
  return s;
}

export const lerDados = async (p) => (await p.locator(".number-box").allInnerTexts()).map(Number);
export const casas = (p) => p.locator(".grid-cols-8 button");
export const placar = async (p) => {
  const t = (await p.locator("main").innerText()).match(/(-?\d+)\s+(\d+)\s+(\d\d:\d\d)/);
  if (!t) throw new Error("Placar não encontrado na tela.");
  return { vidas: Number(t[1]), pontos: Number(t[2]), tempo: t[3] };
};

/** Clica numa casa livre cujo valor é (certa=true) ou não é alcançável com os dados atuais. */
export async function jogar(p, certa) {
  const antes = (await lerDados(p)), alvo = alcancaveis(antes);
  const lista = await casas(p).evaluateAll((bs) => bs.map((b) => ({ v: Number(b.innerText), livre: !b.disabled })));
  const i = lista.findIndex((c) => c.livre && alvo.has(c.v) === certa);
  if (i < 0) return false;
  await casas(p).nth(i).click();
  return lista[i].v;
}
