// Joga o ZIP do itch.io dentro de um iframe, numa subpasta e em outra origem. Uso: node jogar-pacote.mjs <zip> [pasta-das-capturas]
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import path from "node:path";
import { abrirContexto, casas, jogar, placar } from "../../rodar-e-capturar/scripts/navegador.mjs";

const [zip, fotos] = process.argv.slice(2);
if (!zip) { console.error("Informe o ZIP."); process.exit(2); }
if (fotos) mkdirSync(fotos, { recursive: true });
const pasta = mkdtempSync(path.join(tmpdir(), "itch-"));
execFileSync("python3", ["-I", "-m", "zipfile", "-e", path.resolve(zip), pasta]);

const BASE = "/html/12345/";
const TIPOS = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2", ".ico": "image/x-icon" };
const jogo = createServer((req, res) => {
  const rota = decodeURI(req.url.split("?")[0]);
  const arquivo = path.join(pasta, path.normalize(rota.slice(BASE.length) || "index.html"));
  try {
    if (!rota.startsWith(BASE)) throw 0;
    const corpo = readFileSync(arquivo);
    res.writeHead(200, { "content-type": TIPOS[path.extname(arquivo)] ?? "application/octet-stream" }).end(corpo);
  } catch { res.writeHead(404).end(); }
});
const pagina = createServer((req, res) => res.writeHead(200, { "content-type": "text/html" })
  .end(`<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><body style="margin:0"><iframe src="http://localhost:${jogo.address().port}${BASE}index.html" allow="autoplay" style="border:0;width:100vw;height:100vh"></iframe>`));
for (const s of [jogo, pagina]) await new Promise((r) => s.listen(0, r));
const url = `http://localhost:${pagina.address().port}/`;

const CHAVE = "conti-go.save";
let falhas = 0;
async function teste(nome, opcoes, preparar, corpo) {
  const { navegador, contexto } = await abrirContexto({ viewport: { width: 960, height: 640 }, ...opcoes });
  const erros = [];
  try {
    if (preparar) await contexto.addInitScript(preparar);
    const p = await contexto.newPage();
    p.on("pageerror", (e) => erros.push(`erro na página: ${e.message}`));
    p.on("console", (m) => { if (m.type() === "error" && !m.text().includes("Failed to load resource")) erros.push(`console: ${m.text().slice(0, 200)}`); });
    p.on("requestfailed", (r) => erros.push(`pedido falhou: ${r.url()}`));
    p.on("response", (r) => { if (r.status() >= 400 && !r.url().endsWith("/favicon.ico")) erros.push(`${r.status()} ${r.url()}`); });
    const abrir = async () => {
      await p.goto(url);
      const f = p.frames().find((q) => q !== p.mainFrame());
      await f.getByRole("button", { name: "Jogar", exact: true }).waitFor();
      return f;
    };
    const foto = async (n) => { if (fotos) { await p.waitForTimeout(500); await p.screenshot({ path: path.join(fotos, `${n}.png`) }); } };
    await corpo({ p, abrir, foto });
  } catch (e) { erros.push(e.message); }
  await navegador.close();
  falhas += erros.length ? 1 : 0;
  console.log(`${erros.length ? "FALHOU" : "ok    "} ${nome}`);
  for (const e of new Set(erros)) console.log(`         ${e}`);
}
const igual = (oque, veio, queria) => { if (JSON.stringify(veio) !== JSON.stringify(queria)) throw new Error(`${oque}: veio ${JSON.stringify(veio)}, esperado ${JSON.stringify(queria)}`); };
const salvo = (f) => f.evaluate((c) => JSON.parse(localStorage.getItem(c)), CHAVE);
/** Volta ao Início, se preciso, e abre a tela pela pedra dela. */
async function irPara(f, nome) {
  const saida = f.getByRole("button", { name: /^(Voltar|Sair)$/ });
  if (await saida.count()) await saida.click();
  await f.getByRole("navigation").waitFor();
  if (nome !== "Início") await f.getByRole("button", { name: nome, exact: true }).click();
}

const numeros = async (f) => { await f.locator(".marcas dd").first().waitFor(); return f.locator(".marcas dd").allInnerTexts(); };

/** Acerta `certas` casas e depois erra até acabar. */
async function partida(f, certas) {
  await f.getByRole("button", { name: "New" }).click();
  await casas(f).first().waitFor();
  const espera = () => f.waitForTimeout(1300);
  for (let feitas = 0; feitas < certas;) { if (await jogar(f, true) === false) throw new Error("sem casa possível"); feitas++; await espera(); }
  for (let i = 0; i < 3; i++) { await jogar(f, false); await espera(); }
  await f.getByText("Game Over!").waitFor();
  const fim = await placar(f);
  igual("pontos no placar", fim.pontos, certas);
  const [m, s] = fim.tempo.split(":").map(Number);
  return 300 - m * 60 - s;
}

for (const [nome, opcoes] of [["computador", {}], ["celular", { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }]]) {
  await teste(`salva, recarrega e apaga (${nome})`, opcoes, null, async ({ p, abrir, foto }) => {
    let f = await abrir(); await foto(`${nome}-inicio-novo`);
    igual("login na tela", await f.getByText("Sign in").count(), 0);
    await f.getByRole("button", { name: "Jogar", exact: true }).click();
    const segundos = [await partida(f, 2), await partida(f, 1)].reverse();
    await f.getByRole("button", { name: "Som" }).click();
    const s = await salvo(f);
    igual("save", [s.bestScore, s.coins, s.totalGames, s.matches.map((m) => m.score), s.settings.muted], [2, 3, 2, [1, 2], true]);
    igual("erros e duração", s.matches.map((m) => [m.errors, m.duration]), segundos.map((t) => [3, String(t)]));
    f = await abrir(); await foto(`${nome}-inicio`);
    await irPara(f, "Perfil"); await f.getByText("Últimas partidas").waitFor(); await foto(`${nome}-perfil`);
    igual("números do perfil", await numeros(f), ["2", "3", "2"]);
    await irPara(f, "Como Jogar"); await f.getByText("Regras do Jogo").waitFor();
    await irPara(f, "Jogar");
    igual("som continua desligado", await f.getByRole("button", { name: "Som" }).getAttribute("aria-pressed"), "false");
    await irPara(f, "Perfil");
    await f.getByRole("button", { name: "Apagar progresso" }).click();
    await p.keyboard.press("Escape");
    igual("Esc fecha só a janela", [await f.getByRole("dialog").count(), await f.locator(".marcas").count()], [0, 1]);
    await f.getByRole("button", { name: "Apagar progresso" }).click(); await foto(`${nome}-apagar`);
    await f.getByRole("button", { name: "Cancelar" }).click();
    igual("cancelar mantém", (await salvo(f)).bestScore, 2);
    await f.getByRole("button", { name: "Apagar progresso" }).click();
    await f.getByRole("button", { name: "Apagar", exact: true }).click();
    igual("apagado", [await salvo(f), await numeros(f)], [null, ["0", "0", "0"]]);
  });
}
await teste("navegador que bloqueia o armazenamento", {}, () => Object.defineProperty(window, "localStorage", { get() { throw new DOMException("bloqueado", "SecurityError"); } }),
  async ({ abrir, foto }) => {
    const f = await abrir();
    await f.getByText("O progresso não será salvo neste navegador.").waitFor(); await foto("bloqueado");
    await irPara(f, "Jogar"); await partida(f, 1);
    await irPara(f, "Perfil");
    igual("vale até fechar", await numeros(f), ["1", "1", "1"]);
  });
await teste("save ilegível e dados de outro jogo", {}, () => { localStorage.setItem("conti-go.save", "{quebrado"); localStorage.setItem("user", "outro jogo"); },
  async ({ abrir }) => {
    const f = await abrir();
    await irPara(f, "Perfil");
    igual("volta ao começo", await numeros(f), ["0", "0", "0"]);
    igual("não mexe em outro jogo", await f.evaluate(() => localStorage.getItem("user")), "outro jogo");
  });

// Navegadores novos devolvem uma Promise nas rolagens. O Chromium daqui ainda não, então o teste imita.
await teste("fim por tempo grava 5:00 e os erros feitos", {}, null, async ({ p, abrir }) => {
  await p.clock.install();
  await p.goto(url); await p.clock.runFor(1000);
  const f = await abrir();
  await irPara(f, "Jogar"); await f.getByRole("button", { name: "New" }).click(); await p.clock.runFor(500);
  await jogar(f, false);
  for (let i = 0; i < 31; i++) await p.clock.runFor(10000);
  await f.getByText("Game Over!").waitFor({ timeout: 5000 });
  igual("partida", (await salvo(f)).matches.map((m) => [m.score, m.errors, m.duration]), [[0, 1, "300"]]);
  await irPara(f, "Perfil"); await numeros(f);
  igual("linha", (await f.locator("tbody td").allInnerTexts()).slice(1), ["0", "1", "5:00"]);
});
await teste("save da versão 1 mantém recorde e esconde números errados", {}, () => {
  if (location.pathname.startsWith("/html")) localStorage.setItem("conti-go.save", JSON.stringify({ version: 1, bestScore: 9, coins: 12, totalGames: 2, matches: [{ id: 1, date: "2026-12-24T23:00:00.000Z", score: 9, errors: 3, duration: "299" }], settings: { muted: true } }));
}, async ({ abrir }) => {
  const f = await abrir();
  await irPara(f, "Perfil");
  igual("números", await numeros(f), ["9", "12", "2"]);
  igual("linha antiga", (await f.locator("tbody td").allInnerTexts()).slice(1), ["9", "-", "-"]);
});
await teste("navegador em que a rolagem devolve Promise", {}, () => {
  for (const nome of ["scrollTo", "scrollBy", "scroll"]) { const original = window[nome].bind(window); window[nome] = (...a) => { original(...a); return Promise.resolve(); }; }
}, async ({ abrir }) => {
  const f = await abrir();
  for (const tela of ["Jogar", "Como Jogar", "Perfil", "Início", "Jogar"]) { await irPara(f, tela); await f.waitForTimeout(300); }
  await f.getByRole("button", { name: "New" }).waitFor({ timeout: 5000 });
});

for (const s of [jogo, pagina]) { s.closeAllConnections(); s.close(); }
rmSync(pasta, { recursive: true });
process.exit(falhas ? 1 : 0);
