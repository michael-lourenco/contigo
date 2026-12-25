import type { Metadata } from "next";
import "./globals.css";
import "./pecas.css";
import { Providers } from "./providers";
import { AuthProvider } from "./auth-provider";
import { Chao } from "@/components/visual/Chao";
import { fontes } from "./fontes";

export const metadata: Metadata = {
  title: "Conti Go ",
  description: "Math Game",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${fontes} antialiased`}
      >
        <Chao />
        <AuthProvider>
          <Providers>{children}</Providers>
        </AuthProvider>
      </body>
    </html>
  );
}
