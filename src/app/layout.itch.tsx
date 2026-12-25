import type { Metadata } from "next";
import "./globals.css";
import "./pecas.css";
import { Chao } from "@/components/visual/Chao";
import { fontes } from "./fontes";

export const metadata: Metadata = {
  title: "Conti Go",
  description: "Jogo de matemática com três dados, 64 casas e 5 minutos.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body className={`${fontes} antialiased`}>
        <Chao />
        {children}
      </body>
    </html>
  );
}
