import type { StaticImageData } from "next/image";
import bautizo from "@/assets/salon/vistas/bautizo.jpg";
import boda from "@/assets/salon/vistas/boda.jpg";
import cumple from "@/assets/salon/vistas/cumple.jpg";
import xv from "@/assets/salon/vistas/xv.jpg";
import type { EventoDiseno } from "@/lib/diseno";

/** Imágenes sacadas del diseñador con el diseño sugerido de cada evento. */
export const vistas3d: Record<EventoDiseno, StaticImageData> = { xv, boda, bautizo, cumple, otro: xv };
