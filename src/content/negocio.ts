/**
 * Datos comerciales del salón.
 *
 * Solo contiene información publicada por el propio negocio o visible en su
 * ficha de Google. Lo que falta confirmar está en README.md, en
 * "Pendientes por confirmar con el cliente".
 */
export const negocio = {
  nombre: "Salón de Eventos Real Victoria",
  nombreCorto: "Real Victoria",
  alias: "Casino Real Victoria",

  /** Publicado en Facebook el 15 de diciembre de 2026. */
  telefono: {
    visible: "311 413 1984",
    internacional: "+523114131984",
    whatsapp: "523114131984",
  },

  direccion: {
    calle: "Prolongación Sabino s/n",
    colonia: "Col. Peñita",
    codigoPostal: "63180",
    ciudad: "Tepic",
    estado: "Nayarit",
    /** Así aparece en Google Maps. Difiere de la dirección en Facebook. */
    enGoogle: "Salón Real Victoria, Sabino 212",
  },

  coordenadas: { lat: 21.490882, lng: -104.900412 },

  enlaces: {
    facebook: "https://www.facebook.com/casinoRealvictoria",
    googleMaps: "https://maps.google.com/?cid=11398943129355532788",
    comoLlegar:
      "https://www.google.com/maps/dir/?api=1&destination=21.490882%2C-104.900412",
    waze: "https://waze.com/ul?ll=21.490882%2C-104.900412&navigate=yes",
    mapaIncrustado:
      "https://maps.google.com/maps?cid=11398943129355532788&hl=es&z=16&output=embed",
  },

  /** Actualizar a mano de vez en cuando, junto con la fecha de consulta. */
  google: {
    calificacion: "4.3",
    opiniones: 245,
    consultado: "diciembre de 2026",
  },
} as const;

export const agencia = { nombre: "VANTIA" } as const;

export const urlSitio = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
).replace(/\/$/, "");
