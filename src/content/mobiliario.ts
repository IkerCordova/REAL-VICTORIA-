import type { Diseno } from "@/lib/diseno";
import type { ClaveFoto } from "./fotos";

export type ClavePieza = "sillaDorada" | "sillaTiffany" | "mesa" | "arbol" | "base" | "florero" | "letras" | "lounge" | "globos";

/**
 * Piezas que aparecen en fotos de eventos celebrados en el salón. Verlas aquí
 * no significa que vengan incluidas: falta que el cliente confirme cuáles
 * pone el salón y cuáles lleva un proveedor.
 */
export const mobiliario: {
  clave: ClavePieza;
  nombre: string;
  texto: string;
  foto: ClaveFoto;
  /** Qué cambia en el salón 3D al usar la pieza. */
  uso: Partial<Diseno>;
}[] = [
  {
    clave: "sillaDorada",
    nombre: "Silla dorada de aros",
    texto: "Respaldo de aros entrelazados y asiento claro. Refleja la luz de la pista.",
    foto: "salonDorado",
    uso: { silla: "dorada" },
  },
  {
    clave: "sillaTiffany",
    nombre: "Silla Tiffany con moño",
    texto: "Blanca y ligera, con la banda en el color de tu fiesta.",
    foto: "montajeVino",
    uso: { silla: "blanca" },
  },
  {
    clave: "mesa",
    nombre: "Mesa vestida",
    texto: "Mantel largo, camino al centro, vajilla blanca y servilleta doblada.",
    foto: "xvMesas",
    uso: {},
  },
  {
    clave: "arbol",
    nombre: "Árbol de flores",
    texto: "Centro alto: las flores quedan arriba y la plática cruza la mesa sin estorbos.",
    foto: "montajeRosa",
    uso: { centro: "alto" },
  },
  {
    clave: "base",
    nombre: "Base con rosas",
    texto: "Estructura blanca con un ramo cerrado encima.",
    foto: "montajeVino",
    uso: { centro: "base" },
  },
  {
    clave: "florero",
    nombre: "Florero natural",
    texto: "Vidrio, follaje y flores sueltas, como recién cortadas.",
    foto: "salonDorado",
    uso: { centro: "florero" },
  },
  {
    clave: "letras",
    nombre: "Letras luminosas",
    texto: "De más de un metro. Iniciales, un nombre corto o los años que cumples.",
    foto: "pistaLetras",
    uso: { letras: "LOVE" },
  },
  {
    clave: "globos",
    nombre: "Arco de globos",
    texto: "Enmarca el muro principal con globos de varios tamaños en tus colores.",
    foto: "xvLetras",
    uso: { globos: true },
  },
  {
    clave: "lounge",
    nombre: "Sala luminosa",
    texto: "Sillones y cubos encendidos sobre el césped del patio.",
    foto: "loungeLuminoso",
    uso: { lounge: true },
  },
];
