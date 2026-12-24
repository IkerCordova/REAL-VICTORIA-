/** Subcarpeta donde vive el sitio. Solo la usa la versión de revisión; en un dominio propio queda vacía. */
export const rutaBase = process.env.NEXT_PUBLIC_RUTA_BASE ?? "";

const esRevision = process.env.NEXT_PUBLIC_REVISION === "1";

/** Dirección del sitio que la persona está visitando. Solo en el navegador. */
export const sitioActual = () => location.origin + rutaBase;

/**
 * Dirección de una foto a cierto ancho. Con servidor la genera Next.js; la
 * versión de revisión no tiene servidor y usa las que deja hechas
 * `scripts/revision.mjs`.
 */
export function urlFoto(src: string, ancho: number, calidad = 75) {
  if (!esRevision) return `/_next/image?url=${encodeURIComponent(src)}&w=${ancho}&q=${calidad}`;
  if (src.endsWith(".svg")) return src;
  return `${rutaBase}/imagenes/${src.split("/").pop()!.replace(/\.\w+$/, "")}-${ancho}.webp`;
}
