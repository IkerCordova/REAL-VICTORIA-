import { tiposDeEvento } from "@/content/eventos";
import { urlSitio } from "@/content/negocio";
import { sitioActual } from "@/lib/rutas";
import { descifrar, describir, enlaceDiseno } from "./diseno";

/** Lo usan por igual el formulario (navegador) y la API (servidor). */
export type Cotizacion = {
  nombre: string;
  whatsapp: string;
  correo: string;
  tipo: string;
  /** AAAA-MM-DD, o vacío si todavía no hay fecha. */
  fecha: string;
  sinFecha: boolean;
  invitados: string;
  comentarios: string;
  /** Diseño del salón 3D codificado (ver src/lib/diseno.ts), o vacío. */
  diseno: string;
};

export type Errores = Partial<Record<keyof Cotizacion, string>>;

export const limites = { nombre: 80, correo: 120, comentarios: 800, invitados: 5000 } as const;

export const cotizacionVacia: Cotizacion = {
  nombre: "",
  whatsapp: "",
  correo: "",
  tipo: "",
  fecha: "",
  sinFecha: false,
  invitados: "",
  comentarios: "",
  diseno: "",
};

/** Deja diez dígitos: quita espacios, guiones y la lada de México (52 o 521). */
export function normalizarTelefono(valor: string) {
  const digitos = valor.replace(/\D/g, "");
  if (digitos.length === 13 && digitos.startsWith("521")) return digitos.slice(3);
  if (digitos.length === 12 && digitos.startsWith("52")) return digitos.slice(2);
  return digitos;
}

/** Fecha de hoy en Tepic, en formato AAAA-MM-DD. */
export function hoyEnTepic(ahora = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Mazatlan",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(ahora);
}

function esFechaReal(valor: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(valor)) return false;
  const fecha = new Date(`${valor}T00:00:00Z`);
  return !Number.isNaN(fecha.getTime()) && fecha.toISOString().startsWith(valor);
}

export function validar(datos: Cotizacion, hoy = hoyEnTepic()): Errores {
  const errores: Errores = {};
  const nombre = datos.nombre.trim();
  const correo = datos.correo.trim();

  if (nombre.length < 2) errores.nombre = "Escribe tu nombre.";
  else if (nombre.length > limites.nombre) errores.nombre = "Usa un nombre más corto.";

  if (normalizarTelefono(datos.whatsapp).length !== 10)
    errores.whatsapp = "Escribe los 10 dígitos de tu WhatsApp, con lada.";

  if (correo && (correo.length > limites.correo || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo)))
    errores.correo = "Revisa el correo. Debe verse como nombre@correo.com.";

  if (!(tiposDeEvento as readonly string[]).includes(datos.tipo)) errores.tipo = "Elige el tipo de evento.";

  if (!datos.sinFecha) {
    if (!datos.fecha) errores.fecha = "Elige una fecha o marca que aún no la tienes.";
    else if (!esFechaReal(datos.fecha)) errores.fecha = "Revisa la fecha.";
    else if (datos.fecha < hoy) errores.fecha = "Elige una fecha a partir de hoy.";
  }

  const invitados = Number(datos.invitados);
  if (!/^\d+$/.test(datos.invitados.trim()) || invitados < 1)
    errores.invitados = "Escribe un número aproximado de invitados.";
  else if (invitados > limites.invitados) errores.invitados = "Revisa el número de invitados.";

  if (datos.comentarios.length > limites.comentarios)
    errores.comentarios = `Resume tus comentarios a ${limites.comentarios} caracteres.`;

  if (datos.diseno && !descifrar(datos.diseno)) errores.diseno = "No pudimos leer tu diseño. Quítalo y vuelve a agregarlo.";

  return errores;
}

export function fechaLarga(fecha: string) {
  return new Intl.DateTimeFormat("es-MX", { dateStyle: "full", timeZone: "UTC" }).format(
    new Date(`${fecha}T00:00:00Z`),
  );
}

/** Texto que recibe el salón por WhatsApp o correo. */
export function redactarMensaje(datos: Cotizacion) {
  const lineas = [
    "Hola, llené el formulario de su página web y quiero cotizar un evento en Real Victoria.",
    "",
    `Nombre: ${datos.nombre.trim()}`,
    `WhatsApp: ${normalizarTelefono(datos.whatsapp)}`,
  ];
  if (datos.correo.trim()) lineas.push(`Correo: ${datos.correo.trim()}`);
  lineas.push(
    `Evento: ${datos.tipo}`,
    `Fecha: ${datos.sinFecha ? "Aún por definir" : fechaLarga(datos.fecha)}`,
    `Invitados: ${Number(datos.invitados)} aproximadamente`,
  );
  const diseno = descifrar(datos.diseno);
  // En el navegador, el enlace usa el dominio que la persona está visitando.
  const base = typeof location === "undefined" ? urlSitio : sitioActual();
  if (diseno) lineas.push(`Mi diseño: ${describir(diseno)}`, `Ver mi diseño: ${enlaceDiseno(base, diseno)}`);
  if (datos.comentarios.trim()) lineas.push(`Comentarios: ${datos.comentarios.trim()}`);
  return lineas.join("\n");
}
