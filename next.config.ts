import type { NextConfig } from "next";

/*
 * La primera versión guarda los datos en el navegador y no tiene datos de
 * servidor, así que no activa Cache Components ni Partial Prefetching (la
 * plantilla los traía activados). Se podrán activar al añadir la API.
 */
const nextConfig: NextConfig = {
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
