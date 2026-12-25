// Gera o ZIP da versão do itch.io (sem servidor, progresso no aparelho). Não publica nada.
// Uso: npm run package:itch
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SAIDA = path.join(RAIZ, "out");
const ZIP = path.join(RAIZ, "conti-go-html5.zip");
const MARCA = "/__RAIZ__";

rmSync(SAIDA, { recursive: true, force: true });
rmSync(ZIP, { force: true });
// Sobras do `next dev` em .next/static entrariam no pacote.
rmSync(path.join(RAIZ, ".next"), { recursive: true, force: true });
execFileSync("node_modules/.bin/next", ["build"], {
  cwd: RAIZ, stdio: "inherit", env: { ...process.env, VERSAO: "itch", NEXT_TELEMETRY_DISABLED: "1" },
});
if (!existsSync(path.join(SAIDA, "index.html"))) throw new Error("O build não gerou out/index.html.");

// Fora do pacote: página de erro, dados de rota e a imagem que só o visual antigo usava.
for (const sobra of ["404.html", "404", "index.txt", "images"]) {
  rmSync(path.join(SAIDA, sobra), { recursive: true, force: true });
}

// O itch.io serve o jogo numa subpasta: todo caminho vira relativo ao index.html (ou ao próprio CSS).
const arquivos = readdirSync(SAIDA, { recursive: true, withFileTypes: true })
  .filter((d) => d.isFile()).map((d) => path.join(d.parentPath, d.name));
for (const arquivo of arquivos.filter((a) => /\.(html|js|css)$/.test(a))) {
  const antes = readFileSync(arquivo, "utf8");
  const base = arquivo.endsWith(".css") ? path.relative(path.dirname(arquivo), SAIDA) || "." : ".";
  let depois = antes.replaceAll(MARCA, base);
  if (arquivo.endsWith(".html")) depois = depois.replaceAll('"/favicon.ico', '"./favicon.ico').replaceAll('\\"/favicon.ico', '\\"./favicon.ico');
  if (depois !== antes) writeFileSync(arquivo, depois);
}

// Nada do servidor pode ir junto: nem código de conta, nem chaves.
const proibido = /firebase|firestore|next-auth|x-api-key|leaderboards\/|AIza[\w-]{20}/i;
const vazou = arquivos.filter((a) => /\.(html|js|css)$/.test(a) && proibido.test(readFileSync(a, "utf8")));
if (vazou.length) throw new Error(`Código do servidor no pacote: ${vazou.join(", ")}`);

execFileSync("python3", ["-I", "-c", `
import os, sys, zipfile
raiz, destino = sys.argv[1:]
with zipfile.ZipFile(destino, "w", zipfile.ZIP_DEFLATED) as z:
    for pasta, _, nomes in sorted(os.walk(raiz)):
        for nome in sorted(nomes):
            a = os.path.join(pasta, nome)
            z.write(a, os.path.relpath(a, raiz))
`, SAIDA, ZIP]);
execFileSync("node", [path.join(RAIZ, ".claude/skills/preparar-itch/scripts/conferir-pacote.mjs"), ZIP], { stdio: "inherit" });
console.log(`Pacote pronto: ${ZIP}`);
