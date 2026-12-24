/**
 * El diseño que arma la persona en el salón virtual. Se guarda en un texto
 * corto para poder compartirlo: el enlace que recibe el salón abre lo mismo.
 */
export const colores = {
  vino: { nombre: "Vino", muestra: "#7a1230", mantel: "#f3eee7", camino: "#6d0f26", brillo: false, flores: ["#a3142b", "#f1e6da", "#c4545f"] },
  rosa: { nombre: "Rosa", muestra: "#e08fae", mantel: "#f5eeea", camino: "#d4849e", brillo: true, flores: ["#f08fb3", "#f9cbdb", "#e06a98"] },
  esmeralda: { nombre: "Esmeralda", muestra: "#12805a", mantel: "#f3efe6", camino: "#0d5f41", brillo: false, flores: ["#f8f4e9", "#dfe9cf", "#ffffff"] },
  azul: { nombre: "Azul cielo", muestra: "#8fbbe0", mantel: "#f4f3ef", camino: "#8db8de", brillo: false, flores: ["#7fabdb", "#f6f5f2", "#5b8fcb"] },
  dorado: { nombre: "Dorado", muestra: "#d2a871", mantel: "#ead9ba", camino: "#d9a061", brillo: true, flores: ["#fbf6e9", "#e8c4bb", "#f3e3b8"] },
} as const;

export const sillas = {
  dorada: { nombre: "Doradas de aros", corto: "sillas doradas de aros" },
  blanca: { nombre: "Tiffany blancas", corto: "sillas Tiffany blancas con moño" },
} as const;

export const centros = {
  alto: { nombre: "Árbol de flores", corto: "centros altos con flores" },
  base: { nombre: "Base con rosas", corto: "bases blancas con rosas" },
  florero: { nombre: "Florero natural", corto: "floreros con follaje" },
  bajo: { nombre: "Arreglo bajo", corto: "arreglos bajos" },
} as const;

export const luces = {
  calida: { nombre: "Cálida", corto: "luz cálida" },
  violeta: { nombre: "Violeta", corto: "luz violeta" },
  azul: { nombre: "Azul", corto: "luz azul" },
  fiesta: { nombre: "Fiesta", corto: "luces de fiesta" },
} as const;

export const eventosDiseno = {
  xv: { nombre: "XV años", tipo: "XV años" },
  boda: { nombre: "Boda", tipo: "Boda" },
  cumple: { nombre: "Cumpleaños", tipo: "Cumpleaños" },
  bautizo: { nombre: "Bautizo", tipo: "Bautizo" },
  otro: { nombre: "Otro", tipo: "Otra celebración" },
} as const;

export type Color = keyof typeof colores;
export type Silla = keyof typeof sillas;
export type Centro = keyof typeof centros;
export type Luz = keyof typeof luces;
export type EventoDiseno = keyof typeof eventosDiseno;

export type Diseno = {
  evento: EventoDiseno;
  color: Color;
  silla: Silla;
  centro: Centro;
  luz: Luz;
  invitados: number;
  /** Letras gigantes. Vacío = sin letras. */
  letras: string;
  globos: boolean;
  lounge: boolean;
};

export const INVITADOS = { min: 20, max: 200, paso: 10 } as const;
export const MAX_LETRAS = 8;

/** Punto de partida de cada evento. La persona cambia lo que quiera. */
export const sugeridos: Record<EventoDiseno, Diseno> = {
  xv: { evento: "xv", color: "rosa", silla: "dorada", centro: "alto", luz: "violeta", invitados: 120, letras: "XV", globos: true, lounge: false },
  boda: { evento: "boda", color: "dorado", silla: "dorada", centro: "florero", luz: "calida", invitados: 150, letras: "", globos: false, lounge: true },
  cumple: { evento: "cumple", color: "esmeralda", silla: "dorada", centro: "bajo", luz: "fiesta", invitados: 80, letras: "50", globos: true, lounge: true },
  bautizo: { evento: "bautizo", color: "azul", silla: "blanca", centro: "bajo", luz: "calida", invitados: 60, letras: "", globos: true, lounge: false },
  otro: { evento: "otro", color: "vino", silla: "blanca", centro: "base", luz: "azul", invitados: 100, letras: "", globos: false, lounge: false },
};

export const limpiarLetras = (valor: string) =>
  valor
    .toUpperCase()
    .normalize("NFD")
    .replace(/N\u0303/g, "Ñ")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^A-ZÑ0-9&♥ ]/g, "")
    .slice(0, MAX_LETRAS);

export function codificar(d: Diseno) {
  return [d.evento, d.color, d.silla, d.centro, d.luz, d.invitados, d.globos ? 1 : 0, d.lounge ? 1 : 0, d.letras.trim()].join("~");
}

/** Devuelve `null` si el texto no describe un diseño válido. */
export function descifrar(texto: string | null | undefined): Diseno | null {
  if (!texto || texto.length > 80) return null;
  const [evento, color, silla, centro, luz, invitados, globos, lounge, letras = ""] = texto.split("~");
  if (!Object.hasOwn(eventosDiseno, evento) || !Object.hasOwn(colores, color ?? "") || !Object.hasOwn(sillas, silla ?? "")) return null;
  if (!Object.hasOwn(centros, centro ?? "") || !Object.hasOwn(luces, luz ?? "")) return null;
  const n = Number(invitados);
  if (!Number.isInteger(n) || n < INVITADOS.min || n > INVITADOS.max) return null;
  return {
    evento: evento as EventoDiseno,
    color: color as Color,
    silla: silla as Silla,
    centro: centro as Centro,
    luz: luz as Luz,
    invitados: n,
    globos: globos === "1",
    lounge: lounge === "1",
    letras: limpiarLetras(letras),
  };
}

export const enlaceDiseno = (base: string, d: Diseno) => `${base}/?d=${encodeURIComponent(codificar(d))}`;

/** Una frase que cualquiera entiende al leerla en WhatsApp. */
export function describir(d: Diseno) {
  const partes = [
    `color ${colores[d.color].nombre.toLowerCase()}`,
    sillas[d.silla].corto,
    centros[d.centro].corto,
    luces[d.luz].corto,
  ];
  if (d.letras.trim()) partes.push(`letras luminosas "${d.letras.trim()}"`);
  if (d.globos) partes.push("arco de globos");
  if (d.lounge) partes.push("sala lounge en el patio");
  return partes.join(", ");
}
