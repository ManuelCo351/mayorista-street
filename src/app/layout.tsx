import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans, Space_Grotesk } from "next/font/google";
import { WholesaleCartProvider } from "@/context/WholesaleCartContext";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#EDEAE3",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: "ARANGUREN 2940 // Mayorista Streetwear Flores — Curvas y Despacho 24h",
  description:
    "Galpón textil mayorista de indumentaria streetwear pesada en Flores, CABA. Venta por curva cerrada S-XL, combos emprendedores con descuento por volumen y despacho en 24h a expresos de todo el país.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es-AR"
      className={`${spaceGrotesk.variable} ${plusJakartaSans.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-[100dvh] bg-[var(--bg-stone)] text-[var(--ink-primary)] antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-[var(--ink-primary)] focus:px-4 focus:py-3 focus:text-sm focus:font-semibold focus:text-[var(--bg-surface)]"
        >
          Ir al contenido principal
        </a>
        <WholesaleCartProvider>{children}</WholesaleCartProvider>
      </body>
    </html>
  );
}
