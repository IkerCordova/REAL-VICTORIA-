import type { Metadata, Viewport } from "next";
import { Archivo, Ibarra_Real_Nova } from "next/font/google";
import { Medicion } from "@/components/medicion";
import { agencia, negocio, urlSitio } from "@/content/negocio";
import "./globals.css";

const titulo = Ibarra_Real_Nova({
  subsets: ["latin"],
  weight: "variable",
  variable: "--fuente-titulo",
  display: "swap",
});

const texto = Archivo({
  subsets: ["latin"],
  weight: "variable",
  variable: "--fuente-texto",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(urlSitio),
  title: {
    default: "Salón de eventos en Tepic | Real Victoria",
    template: "%s | Real Victoria",
  },
  description:
    "Salón de eventos en Tepic con patio de césped y luces colgantes. XV años, bodas, cumpleaños y bautizos. Conoce Real Victoria y cotiza por WhatsApp.",
  applicationName: negocio.nombreCorto,
  creator: agencia.nombre,
  // La versión de revisión no debe aparecer en buscadores.
  robots: process.env.NEXT_PUBLIC_REVISION === "1" ? { index: false, follow: false } : undefined,
  openGraph: {
    type: "website",
    locale: "es_MX",
    siteName: negocio.nombre,
  },
  twitter: { card: "summary_large_image" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#2a0a10",
  viewportFit: "cover",
};

export default function Plantilla({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-MX" suppressHydrationWarning className={`${titulo.variable} ${texto.variable}`} data-scroll-behavior="smooth">
      <body>
        <a
          href="#contenido"
          className="fixed top-3 left-3 z-50 -translate-y-24 bg-white px-5 py-3 font-semibold text-tinto focus:translate-y-0"
        >
          Saltar al contenido
        </a>
        {children}
        <Medicion />
      </body>
    </html>
  );
}
