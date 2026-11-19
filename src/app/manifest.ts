import type { MetadataRoute } from "next";

/** Permite instalar la app en el móvil (Android: «Añadir a la pantalla de inicio»). */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Futsal Vision",
    short_name: "Futsal Vision",
    description: "Entrenamiento individual de fútbol sala: planes, ejercicios adaptados a quién entrena hoy y cancha táctica.",
    lang: "es",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#0b1f38",
    theme_color: "#0b1f38",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
