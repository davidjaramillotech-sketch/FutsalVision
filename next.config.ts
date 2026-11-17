import type { NextConfig } from "next";

/*
 * La primera versión guarda los datos en el navegador y no tiene datos de
 * servidor, así que no activa Cache Components ni Partial Prefetching (la
 * plantilla los traía activados). Se podrán activar al añadir la API.
 */
const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        // El service worker nunca se guarda en la caché HTTP: así las versiones nuevas llegan siempre.
        source: "/sw.js",
        headers: [
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
          { key: "Content-Security-Policy", value: "default-src 'self'; script-src 'self'" },
        ],
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
