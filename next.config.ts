import type { NextConfig } from "next";

const cabeceras = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

/** Versión de revisión sin servidor, para GitHub Pages. La activa `scripts/revision.mjs`. */
const revision = process.env.NEXT_PUBLIC_REVISION === "1";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Lo que termina en `.servidor.ts` necesita un servidor y se omite en la revisión.
  pageExtensions: revision ? ["tsx", "ts"] : ["servidor.ts", "tsx", "ts"],
  ...(revision
    ? { output: "export", trailingSlash: true, basePath: process.env.NEXT_PUBLIC_RUTA_BASE }
    : { headers: async () => [{ source: "/:ruta*", headers: cabeceras }] }),
  images: {
    ...(revision && { loader: "custom", loaderFile: "./src/lib/cargador-imagenes.ts" }),
    formats: ["image/avif", "image/webp"],
    qualities: [60, 75],
    // Las fotos miden 2560 px como máximo: no tiene sentido generar más.
    deviceSizes: [420, 640, 828, 1080, 1280, 1600, 2048, 2560],
    imageSizes: [96, 160, 256, 340],
  },
  turbopack: {
    root: __dirname,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
