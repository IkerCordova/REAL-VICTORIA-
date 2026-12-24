import type { Color } from "@/lib/diseno";
import type { ClaveFoto } from "./fotos";

/** Evento real del salón que corresponde a cada color del diseñador. */
export const montajes: Record<Color, ClaveFoto> = {
  vino: "montajeVino",
  rosa: "montajeRosa",
  esmeralda: "montajeEsmeralda",
  azul: "montajeAzul",
  dorado: "salonDorado",
};
