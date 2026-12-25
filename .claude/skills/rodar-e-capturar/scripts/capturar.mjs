// Captura todas as telas. Uso: node capturar.mjs <pasta-de-saida>
import { mkdirSync } from "node:fs";
import path from "node:path";
import { abrirContexto, casas, jogar, subirJogo } from "./navegador.mjs";

const saida = path.resolve(process.argv[2] ?? "capturas/atual");
mkdirSync(saida, { recursive: true });
const TAMANHOS = {
  desktop: { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 },
  celular: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
};
const jogo = await subirJogo();
const feitas = new Set();
try {
  for (const [tamanho, opcoes] of Object.entries(TAMANHOS)) {
    for (const logado of [false, true]) {
      const { navegador, contexto } = await abrirContexto(opcoes, { logado });
      const p = await contexto.newPage();
      const foto = async (nome) => {
        await p.waitForTimeout(400);
        await p.screenshot({ path: path.join(saida, `${tamanho}-${nome}.png`), fullPage: true });
        feitas.add(`${tamanho}-${nome}`);
      };
      const abrir = async (rota) => {
        await p.goto(jogo.url + rota, { waitUntil: "load" });
        await p.getByText("Carregando...").waitFor({ state: "detached", timeout: 60000 });
        await p.waitForTimeout(1200);
      };
      if (logado) {
        await abrir("/"); await foto("inicio-logado");
        await abrir("/player"); await foto("perfil-logado");
      } else {
        await abrir("/"); await foto("inicio");
        await abrir("/how_to_play"); await foto("como-jogar");
        await abrir("/player"); await foto("perfil-sem-login");
        await abrir("/gameplay"); await foto("partida-antes");
        await p.getByRole("button", { name: "New" }).click();
        await casas(p).first().waitFor(); await foto("partida-inicio");
        for (const certa of [true, true, false]) { await jogar(p, certa); await foto(certa ? "partida-acerto" : "partida-erro"); await p.waitForTimeout(1800); }
        await p.locator("button:has(svg)").filter({ hasNotText: /\w/ }).last().click();
        await p.getByText("Jogadas").waitFor(); await foto("jogadas");
        await p.mouse.click(20, 20);
        for (let i = 0; i < 3 && !(await p.getByText("Game Over!").isVisible()); i++) { await jogar(p, false); await p.waitForTimeout(1800); }
        await p.getByText("Game Over!").waitFor(); await foto("fim-de-jogo");
      }
      await navegador.close();
    }
  }
  console.log(`${feitas.size} capturas em ${saida}`);
} finally { jogo.parar(); }
