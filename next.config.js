/**
 * Duas versões do mesmo jogo:
 * - site (padrão): login, Firestore e ranking.
 * - itch (VERSAO=itch): sem servidor, progresso salvo no aparelho. Página única em `page.itch.tsx`;
 *   um arquivo `X.local.ts(x)` entra no lugar do `X.ts(x)` ao lado dele.
 */
const itch = process.env.VERSAO === "itch";

/** @type {import("next").NextConfig} */
module.exports = itch
  ? {
      output: "export",
      // Dois itens de propósito: com um só, o Next 14 falha ("pageExtensions.map is not a function").
      pageExtensions: ["itch.tsx", "itch.ts"],
      // Marca trocada por caminho relativo em scripts/empacotar-itch.mjs.
      assetPrefix: "/__RAIZ__",
      webpack(config) {
        config.resolve.extensions = [".local.tsx", ".local.ts", ...config.resolve.extensions];
        return config;
      },
    }
  : {};
