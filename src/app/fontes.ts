import localFont from "next/font/local";

const titulo = localFont({
  src: "./fonts/Unbounded-700.woff2",
  variable: "--fonte-titulo",
  weight: "700",
});

const corpo = localFont({
  src: [
    { path: "./fonts/Nunito-700.woff2", weight: "700" },
    { path: "./fonts/Nunito-800.woff2", weight: "800" },
  ],
  variable: "--fonte-corpo",
});

export const fontes = `${titulo.variable} ${corpo.variable}`;
