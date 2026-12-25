// Confere uma pasta ou ZIP contra os requisitos do itch.io. Uso: node conferir-pacote.mjs <pasta-ou-zip>
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const alvo = process.argv[2];
if (!alvo || !existsSync(alvo)) { console.error("Informe uma pasta ou ZIP que exista."); process.exit(2); }

let raiz = path.resolve(alvo), temporaria;
if (statSync(raiz).isFile()) {
  temporaria = mkdtempSync(path.join(tmpdir(), "itch-"));
  execFileSync("python3", ["-I", "-m", "zipfile", "-e", raiz, temporaria]);
  raiz = temporaria;
}
const falhas = [];
try {
  const arquivos = readdirSync(raiz, { recursive: true, withFileTypes: true })
    .filter((d) => d.isFile()).map((d) => path.relative(raiz, path.join(d.parentPath, d.name)));
  const nomes = new Set(arquivos);
  const MB = 1024 * 1024, tamanho = (a) => statSync(path.join(raiz, a)).size;
  const total = arquivos.reduce((s, a) => s + tamanho(a), 0);

  if (!nomes.has("index.html")) falhas.push("falta index.html na raiz");
  if (arquivos.length > 1000) falhas.push(`${arquivos.length} arquivos (máximo 1.000)`);
  if (total > 500 * MB) falhas.push(`${(total / MB).toFixed(1)} MB no total (máximo 500)`);
  for (const a of arquivos) {
    if (tamanho(a) > 200 * MB) falhas.push(`${a}: mais de 200 MB`);
    if (a.length > 240) falhas.push(`${a}: caminho com mais de 240 caracteres`);
    if (/(^|\/)(\.env|\.git\/|node_modules\/)/.test(a)) falhas.push(`${a}: não deve ir no pacote`);
    if (!/\.(html|css)$/i.test(a)) continue;
    const texto = readFileSync(path.join(raiz, a), "utf8");
    const refs = [...texto.matchAll(/(?:src|href)=["']([^"']+)["']|url\(["']?([^"')]+)["']?\)/g)].map((m) => m[1] ?? m[2]);
    for (const ref of new Set(refs)) {
      if (/^(data:|blob:|mailto:|#|https:|\/\/)/.test(ref)) continue;
      if (ref.startsWith("http:")) falhas.push(`${a}: ${ref} sem HTTPS`);
      else if (ref.startsWith("/")) falhas.push(`${a}: caminho absoluto ${ref}`);
      else {
        const destino = path.normalize(path.join(path.dirname(a), decodeURI(ref.split(/[?#]/)[0])));
        if (destino !== "." && !nomes.has(destino)) falhas.push(`${a}: ${ref} não existe (confira maiúsculas)`);
      }
    }
  }
  console.log(`${arquivos.length} arquivos, ${(total / MB).toFixed(1)} MB`);
} finally { if (temporaria) rmSync(temporaria, { recursive: true }); }
for (const f of falhas) console.log(`FALHOU ${f}`);
console.log(falhas.length ? `${falhas.length} problema(s)` : "ok: estrutura aceita pelo itch.io");
process.exit(falhas.length ? 1 : 0);
