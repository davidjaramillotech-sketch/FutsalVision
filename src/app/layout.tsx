import type { Metadata, Viewport } from "next";
import { Archivo, Big_Shoulders } from "next/font/google";
import { SelectorTema } from "@/components/SelectorTema";
import { Shell } from "@/components/Shell";
import { REVISION_TEMA, SCRIPT_TEMA } from "@/lib/temas";
import "./globals.css";

// Texto: Archivo, legible a cualquier tamaño.
const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

// Titulares y cifras: rótulo de pabellón. Se sirve desde la propia app (sin peticiones a Google, también sin conexión).
const bigShoulders = Big_Shoulders({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-big-shoulders",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "Futsal Vision", template: "%s | Futsal Vision" },
  description: "Entrenamiento individual de fútbol sala: planes, ejercicios adaptados a quién entrena hoy y cancha táctica.",
  icons: { apple: "/icons/apple-touch-icon.png" },
  appleWebApp: { capable: true, title: "Futsal Vision", statusBarStyle: "black" },
};

export const viewport: Viewport = {
  themeColor: "#0b1f38",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // suppressHydrationWarning: en las compilaciones de revisión, el script de tema añade `data-tema` a <html> antes de hidratar.
    <html lang="es" className={`${archivo.variable} ${bigShoulders.variable} antialiased`} suppressHydrationWarning>
      {REVISION_TEMA ? (
        <head>
          <script dangerouslySetInnerHTML={{ __html: SCRIPT_TEMA }} />
        </head>
      ) : null}
      <body>
        <Shell>{children}</Shell>
        {REVISION_TEMA ? <SelectorTema /> : null}
      </body>
    </html>
  );
}
