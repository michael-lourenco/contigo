// Junta as fontes na prévia: node docs/previas/montar.mjs <pasta @fontsource>
import { readFileSync, writeFileSync } from "node:fs";
const [, , dir] = process.argv, aqui = new URL(".", import.meta.url).pathname;
const face = (nome, arq, peso) => `@font-face{font-family:${nome};font-weight:${peso};src:url(data:font/woff2;base64,${readFileSync(`${dir}/${arq}`).toString("base64")}) format("woff2")}`;
const css = [["Unbounded", "unbounded/files/unbounded-latin-700-normal.woff2", 700], ["Nunito", "nunito/files/nunito-latin-700-normal.woff2", 700], ["Nunito", "nunito/files/nunito-latin-800-normal.woff2", 800]].map((f) => face(...f)).join("\n");
writeFileSync(`${aqui}partida.html`, readFileSync(`${aqui}partida.fonte.html`, "utf8").replace("/*FONTES*/", () => css));
