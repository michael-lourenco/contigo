// Joga partidas completas e confere as regras do GDD. Requer `npm run build` antes.
// Uso: node partida.mjs [desktop|celular|iframe ...]   (padrão: os três)
import assert from "node:assert/strict";
import { abrirContexto, alcancaveis, casas, jogar, lerDados, placar, subirJogo } from "../../rodar-e-capturar/scripts/navegador.mjs";

const TELAS = {
  desktop: { viewport: { width: 1280, height: 800 } },
  celular: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
  iframe: { viewport: { width: 1100, height: 800 } },
};
const escolhidas = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(TELAS);
const ESPERA = 1600; // a rodada seguinte começa cerca de 1 s depois da jogada
const jogo = await subirJogo("start");

async function abrirPartida(nome) {
  const { navegador, contexto } = await abrirContexto(TELAS[nome]);
  const p = await contexto.newPage();
  const erros = [];
  p.on("pageerror", (e) => erros.push(e.message));
  let q = p;
  if (nome === "iframe") {
    await p.goto(jogo.url + "/api/michael");
    await p.setContent(`<iframe src="${jogo.url}/gameplay" width="960" height="700"></iframe>`);
    q = p.frames().find((f) => f !== p.mainFrame()) ?? (await p.waitForEvent("frameattached"));
  } else await p.goto(jogo.url + "/gameplay");
  await q.getByRole("button", { name: "New" }).waitFor();
  return { navegador, p, q, erros };
}
const botao = (q, name) => q.getByRole("button", { name });
/** Dois cliques no mesmo instante, sem esperar a tela atualizar. */
const cliqueDuplo = (alvo) => alvo.evaluate((b) => { b.click(); b.click(); });
const iniciar = async (q) => { await q.getByRole("button", { name: "New" }).click(); await casas(q).first().waitFor(); };

async function partidaPorVidas(nome) {
  const { navegador, p, q, erros } = await abrirPartida(nome);
  try {
    await p.waitForTimeout(1500);
    assert.ok(await botao(q, "Skip").isDisabled(), "não dá para pular antes de New");
    await iniciar(q);
    const valores = (await casas(q).allInnerTexts()).map(Number);
    assert.equal(valores.length, 64, "tabuleiro de 64 casas");
    assert.equal(new Set(valores).size, 64, "sem número repetido");
    assert.deepEqual(await placar(q).then(({ vidas, pontos }) => [vidas, pontos]), [3, 0], "começa com 3 vidas e 0 ponto");
    if (nome === "celular") assert.ok(await q.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "sem rolagem lateral");

    for (let i = 1; i <= 4; i++) {
      assert.ok((await lerDados(q)).every((d) => d >= 1 && d <= 6), "dados de 1 a 6");
      const v = await jogar(q, true);
      assert.notEqual(v, false, "existe casa certa");
      await p.waitForTimeout(ESPERA);
      assert.deepEqual(await placar(q).then(({ vidas, pontos }) => [vidas, pontos]), [3, i], `acerto ${i} vale 1 ponto`);
      assert.ok(await casas(q).nth(valores.indexOf(v)).isDisabled(), "casa marcada fica bloqueada");
    }
    for (let vidas = 2; vidas >= 0; vidas--) {
      if (vidas === 1) { // pular com jogada possível custa uma vida
        const alcance = alcancaveis(await lerDados(q));
        const livres = await casas(q).evaluateAll((bs) => bs.filter((b) => !b.disabled).map((b) => Number(b.innerText)));
        assert.ok(livres.some((v) => alcance.has(v)), "há jogada possível antes de pular");
        await cliqueDuplo(botao(q, "Skip")); // e só uma, mesmo com clique duplo
      } else await jogar(q, false);
      await p.waitForTimeout(ESPERA);
      assert.deepEqual(await placar(q).then((x) => [x.vidas, x.pontos]), [vidas, 4], `erro deixa ${vidas} vidas`);
    }
    assert.ok(await q.getByText("Game Over!").isVisible(), "3 erros encerram a partida");
    assert.equal(await botao(q, "Skip").count(), 0, "não dá para pular depois do fim");
    assert.equal(await botao(q, "New").count(), 1, "um só New no fim");
    await iniciar(q);
    assert.deepEqual(await placar(q).then((x) => [x.vidas, x.pontos]), [3, 0], "New reinicia a partida");
    // Sair no meio pede confirmação; continuar mantém a partida.
    await jogar(q, true);
    await p.waitForTimeout(ESPERA);
    await botao(q, "Sair").click();
    await q.getByRole("dialog").getByText("você perde 1 ponto").waitFor();
    await botao(q, "Continuar").click();
    assert.equal((await placar(q)).pontos, 1, "continuar mantém a partida");
    await p.keyboard.press("Escape");
    await q.getByRole("dialog").getByRole("button", { name: "Sair" }).click();
    await botao(q, "Como Jogar").waitFor(); // está no Início
    assert.deepEqual(erros, [], "sem erro de página");
  } finally { await navegador.close(); }
}

async function partidaPorTempo() {
  const { navegador, contexto } = await abrirContexto(TELAS.desktop);
  const p = await contexto.newPage();
  try {
    await p.clock.install();
    await p.goto(jogo.url + "/gameplay");
    await p.clock.runFor(2000);
    await iniciar(p);
    assert.equal((await placar(p)).tempo, "05:00", "partida de 5 minutos");
    for (let i = 0; i < 290; i += 10) await p.clock.runFor(10000);
    assert.ok(await p.getByText("Game Over!").isHidden(), "não termina antes da hora");
    await p.clock.runFor(15000);
    await p.getByText("Game Over!").waitFor({ timeout: 5000 });
    assert.equal((await placar(p)).tempo, "00:00", "tempo zerado encerra a partida");
    const livres = () => casas(p).evaluateAll((bs) => bs.filter((b) => !b.disabled).length);
    assert.equal(await livres(), 0, "tabuleiro trava com o tempo zerado");
    await p.clock.runFor(3000);
    assert.equal(await livres(), 0, "tabuleiro continua travado");
  } finally { await navegador.close(); }
}

/** Marca as 64 casas, escolhendo os dados de cada rodada pelo Math.random da página. */
async function tabuleiroCompleto() {
  const { navegador, contexto } = await abrirContexto(TELAS.desktop);
  const p = await contexto.newPage();
  const ternos = [];
  for (let a = 1; a <= 6; a++) for (let b = a; b <= 6; b++) for (let c = b; c <= 6; c++) ternos.push([[a, b, c], alcancaveis([a, b, c])]);
  // Três valores em ciclo: em qualquer ponto do ciclo, os três dados saem com esse terno em alguma ordem.
  const fixar = (terno) => p.evaluate((t) => { let i = 0; Math.random = () => (t[i++ % 3] - 0.5) / 6; }, terno);
  try {
    await p.clock.install();
    await p.goto(jogo.url + "/gameplay");
    await p.clock.runFor(2000);
    await iniciar(p);
    const valores = (await casas(p).allInnerTexts()).map(Number);
    assert.notEqual(await jogar(p, true), false, "primeira jogada");
    for (let marcadas = 1; marcadas < 64; marcadas++) {
      const livres = await casas(p).evaluateAll((bs) => bs.filter((b) => !b.classList.contains("authenticated")).map((b) => Number(b.innerText)));
      const [terno] = ternos.find(([, s]) => s.has(livres[0]));
      await fixar(terno);
      await p.clock.runFor(1100);
      assert.ok(await p.getByText("Game Over!").isHidden(), `não termina com ${marcadas} casas`);
      await casas(p).nth(valores.indexOf(livres[0])).click();
    }
    await p.getByText("Game Over!").waitFor({ timeout: 5000 });
    const fim = await placar(p);
    assert.deepEqual([fim.vidas, fim.pontos], [3, 64], "64 pontos com 3 vidas");
    await p.clock.runFor(5000);
    assert.equal((await placar(p)).tempo, fim.tempo, "o relógio para");
  } finally { await navegador.close(); }
}

let falhas = 0;
const testar = async (nome, f) => {
  try { await f(); console.log(`ok     ${nome}`); }
  catch (e) { falhas++; console.log(`FALHOU ${nome}\n       ${e.message}`); }
};
try {
  for (const nome of escolhidas) await testar(`partida por vidas (${nome})`, () => partidaPorVidas(nome));
  await testar("partida por tempo (desktop)", partidaPorTempo);
  await testar("tabuleiro completo (desktop)", tabuleiroCompleto);
} finally { jogo.parar(); }
process.exit(falhas ? 1 : 0);
