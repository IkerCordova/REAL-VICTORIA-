import { negocio } from "@/content/negocio";

/** Abre un chat con el salón y el mensaje ya escrito. */
export function enlaceWhatsApp(mensaje: string) {
  return `https://wa.me/${negocio.telefono.whatsapp}?text=${encodeURIComponent(mensaje)}`;
}

/**
 * Un mensaje por cada lugar del sitio. La redacción cambia para que el salón
 * sepa, con solo leerlo, desde dónde escribe la persona.
 */
export const mensajes = {
  general:
    "Hola, vi su página web y me interesa realizar un evento en Real Victoria. Me gustaría recibir información y conocer las opciones disponibles.",
  menu: "Hola, escribo desde el menú de su página web. Me gustaría recibir información para un evento en Real Victoria.",
  barraMovil: "Hola, estoy viendo su página web y quiero información para un evento en Real Victoria.",
  otrosEventos:
    "Hola, vi en su página web los tipos de evento que reciben. Quiero preguntar si es posible realizar el mío en Real Victoria.",
  galeria: "Hola, vi la galería de su página web y me gustó el salón. ¿Me comparten información y fechas disponibles?",
  ubicacion: "Hola, vi la ubicación en su página web y me gustaría agendar una visita para conocer Real Victoria.",
  pie: "Hola, encontré su contacto en su página web. Me gustaría recibir información de Real Victoria.",
  evento: (nombre: string) =>
    `Hola, vi en su página web la información de ${nombre}. Me gustaría conocer opciones y fechas disponibles en Real Victoria.`,
};
