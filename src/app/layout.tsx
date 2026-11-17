import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import { Shell } from "@/components/Shell";
import "./globals.css";

// Una sola familia: el eje de anchura da el titular condensado y el texto normal.
const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "Futsal Vision", template: "%s | Futsal Vision" },
  description: "Entrenamiento individual de fútbol sala: planes, ejercicios adaptados a quién entrena hoy y cancha táctica.",
  icons: { apple: "/icons/apple-touch-icon.png" },
  appleWebApp: { capable: true, title: "Futsal Vision", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#144a86",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${archivo.variable} antialiased`}>
      <body>
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
