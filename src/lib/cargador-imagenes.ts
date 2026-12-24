"use client";

import { urlFoto } from "./rutas";

/** Lo usa `next/image` en la versión de revisión; ver `next.config.ts`. */
export default function cargador({ src, width, quality }: { src: string; width: number; quality?: number }) {
  return urlFoto(src, width, quality);
}
