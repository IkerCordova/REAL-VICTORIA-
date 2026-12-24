import type { EventoDiseno } from "@/lib/diseno";
import type { ClaveFoto } from "./fotos";

export type Evento = {
  slug: string;
  nombre: string;
  /** Una línea para la portada. */
  resumen: string;
  titulo: string;
  metaTitulo: string;
  metaDescripcion: string;
  introduccion: string;
  detalles: { titulo: string; texto: string }[];
  /** Qué conviene decir al pedir la cotización. */
  paraCotizar: string[];
  portada: ClaveFoto;
  fotos: ClaveFoto[];
  /** Valor de la opción en el formulario. */
  tipo: string;
  tituloCotizar: string;
  /** Diseño con el que se abre el salón 3D. */
  diseno: EventoDiseno;
  /**
   * `false` = no hay evidencia de que el salón ofrezca este evento. La página
   * no se genera, no aparece en menús ni en el sitemap. Cambiar a `true`
   * cuando el cliente lo confirme.
   */
  publicado: boolean;
};

const todos: Evento[] = [
  {
    slug: "xv-anos",
    nombre: "XV años",
    resumen: "Pista despejada para el vals, un muro para tu decoración y el patio para recibir a los invitados.",
    titulo: "XV años en un salón que se abre al patio",
    metaTitulo: "Salón para XV años en Tepic",
    metaDescripcion:
      "Celebra tus XV años en Real Victoria, Tepic: pista despejada para el vals y patio con luces colgantes. Mira montajes reales y pide tu cotización.",
    introduccion:
      "Es la fiesta que más se repite en nuestras fotos. La pista queda libre al centro, con tu decoración al fondo y las mesas alrededor.",
    detalles: [
      {
        titulo: "La pista queda al centro",
        texto: "El centro del salón queda despejado y el techo alto da espacio para luces y decoración.",
      },
      {
        titulo: "Una escalinata para tu entrada",
        texto: "Del patio se sube al salón por escalones iluminados. Al fondo, un muro donde lucen letras, globos o flores.",
      },
      {
        titulo: "Un patio para las fotos",
        texto: "Césped, muro verde y luces colgantes a unos pasos de la pista.",
      },
    ],
    paraCotizar: ["La fecha, o dos opciones", "Cuántos invitados esperas", "El color o tema de la fiesta"],
    portada: "xvVioleta",
    fotos: ["xvLetras", "xvMesas", "montajeRosa", "montajeEsmeralda", "salonDesdePatio"],
    tipo: "XV años",
    tituloCotizar: "Cotiza tus XV años",
    diseno: "xv",
    publicado: true,
  },
  {
    // El salón anuncia bodas en Facebook (15 dic 2026), pero falta que el
    // cliente confirme el servicio y entregue fotos de una boda real.
    slug: "bodas",
    nombre: "Bodas",
    resumen: "Recepción bajo techo y brindis a cielo abierto, sin cambiar de lugar.",
    titulo: "Tu boda, bajo techo y a cielo abierto",
    metaTitulo: "Salón para bodas en Tepic",
    metaDescripcion:
      "Salón para bodas en Tepic con patio de césped y luces colgantes. Conoce el espacio de Real Victoria y consulta la disponibilidad de tu fecha por WhatsApp.",
    introduccion:
      "El salón y el patio son un solo lugar. Tus invitados pueden cenar bajo techo y salir a brindar bajo las luces sin subirse a un coche.",
    detalles: [
      {
        titulo: "Dos ambientes, una sola noche",
        texto: "El salón se abre por un costado completo hacia el patio con césped.",
      },
      {
        titulo: "De día o de noche",
        texto: "Con luz natural entra el verde del patio. Al anochecer se encienden las luces colgantes.",
      },
      {
        titulo: "Un espacio que toma tu estilo",
        texto: "Muros neutros, columnas claras y techo alto: la paleta la pones tú.",
      },
    ],
    paraCotizar: ["La fecha, o dos opciones", "Cuántos invitados esperas", "Si también harías la ceremonia en el lugar"],
    portada: "salonNoche",
    fotos: ["patioNoche", "salonDorado", "salonDia", "loungeLuminoso", "montajeVino"],
    tipo: "Boda",
    tituloCotizar: "Cotiza tu boda",
    diseno: "boda",
    publicado: true,
  },
  {
    slug: "bautizos",
    nombre: "Bautizos",
    resumen: "Una comida en familia con luz natural y el patio abierto.",
    titulo: "Bautizos con luz de día y el patio abierto",
    metaTitulo: "Salón para bautizos en Tepic",
    metaDescripcion:
      "Salón para bautizos en Tepic con luz natural y patio de césped. Conoce Real Victoria, mira montajes reales y consulta tu fecha por WhatsApp.",
    introduccion:
      "De la ceremonia a la mesa. El salón recibe la luz del patio durante el día, ideal para una comida larga en familia.",
    detalles: [
      {
        titulo: "Luz natural en las mesas",
        texto: "Un costado completo del salón se abre al patio.",
      },
      {
        titulo: "Un fondo para la foto familiar",
        texto: "El muro de mármol y el muro verde del patio funcionan muy bien para las fotos.",
      },
    ],
    paraCotizar: ["La fecha y la hora de la ceremonia", "Cuántos invitados esperas", "Los colores que tienes en mente"],
    portada: "montajeAzul",
    fotos: ["salonDiaPatio", "muroVerde", "montajeVino", "patioDia"],
    tipo: "Bautizo",
    tituloCotizar: "Cotiza tu bautizo",
    diseno: "bautizo",
    publicado: true,
  },
  {
    slug: "cumpleanos",
    nombre: "Cumpleaños",
    resumen: "Mesas adentro y, en el patio, juegos para los niños o una sala lounge.",
    titulo: "Cumpleaños con mesas adentro y juegos en el patio",
    metaTitulo: "Salón para cumpleaños en Tepic",
    metaDescripcion:
      "Salón para cumpleaños y fiestas infantiles en Tepic, con patio de césped junto a las mesas. Conoce Real Victoria y pide tu cotización por WhatsApp.",
    introduccion:
      "Un tercer cumpleaños con inflable sobre el césped o unos cincuenta con la mesa puesta en el salón. El mismo lugar sirve para los dos.",
    detalles: [
      {
        titulo: "Los niños juegan a la vista",
        texto: "El patio con césped queda junto a las mesas, sin puertas de por medio.",
      },
      {
        titulo: "Los adultos platican a gusto",
        texto: "El patio también se ha montado como sala lounge, con muebles bajos y luz tenue.",
      },
    ],
    paraCotizar: ["La fecha y el horario", "Cuántos adultos y cuántos niños", "Si llevarás inflable, piñata o música"],
    portada: "cumpleanos50",
    fotos: ["patioInfantil", "loungeLuminoso", "muroVerde", "patioDia", "loungePatio"],
    tipo: "Cumpleaños",
    tituloCotizar: "Cotiza tu cumpleaños",
    diseno: "cumple",
    publicado: true,
  },
  {
    slug: "graduaciones",
    nombre: "Graduaciones",
    resumen: "Cena, brindis y pista para tu generación.",
    titulo: "Graduaciones con salón y patio",
    metaTitulo: "Salón para graduaciones en Tepic",
    metaDescripcion:
      "Salón para graduaciones en Tepic con pista al centro y patio con luces colgantes. Conoce Real Victoria y pide tu cotización por WhatsApp.",
    introduccion: "Mesas para las familias, pista para la generación y un patio para las fotos de grupo.",
    detalles: [
      { titulo: "Pista al centro", texto: "El centro del salón queda libre para bailar." },
      { titulo: "Muro principal", texto: "Un fondo amplio para la entrega o el brindis." },
    ],
    paraCotizar: ["La fecha", "Cuántos graduados e invitados", "Si habrá cena"],
    portada: "salonDorado",
    fotos: ["patioNoche", "pistaLetras", "salonDesdePatio", "loungePatio"],
    tipo: "Graduación",
    tituloCotizar: "Cotiza tu graduación",
    diseno: "otro",
    publicado: false,
  },
  {
    slug: "eventos-empresariales",
    nombre: "Eventos empresariales",
    resumen: "Comidas, posadas y reconocimientos para tu equipo.",
    titulo: "Eventos empresariales con patio propio",
    metaTitulo: "Salón para eventos empresariales en Tepic",
    metaDescripcion:
      "Salón para eventos empresariales y posadas en Tepic, con salón amplio y patio con césped. Conoce Real Victoria y pide tu cotización por WhatsApp.",
    introduccion: "Un salón para reunir al equipo y un patio para seguir la conversación.",
    detalles: [
      { titulo: "Muro principal", texto: "Para presentaciones, reconocimientos o música." },
      { titulo: "Patio para convivir", texto: "Césped y luces colgantes a unos pasos de las mesas." },
    ],
    paraCotizar: ["La fecha y el horario", "Cuántas personas", "Qué necesitas montar"],
    portada: "salonDorado",
    fotos: ["patioNoche", "salonDia", "loungeLuminoso", "patioAtardecer"],
    tipo: "Evento de empresa",
    tituloCotizar: "Cotiza tu evento de empresa",
    diseno: "otro",
    publicado: false,
  },
];

export const eventos = todos.filter((evento) => evento.publicado);

export const buscarEvento = (slug: string) => eventos.find((evento) => evento.slug === slug);

/** Opciones del formulario. Preguntar por un evento no equivale a ofrecerlo. */
export const tiposDeEvento = [
  "XV años",
  "Boda",
  "Cumpleaños",
  "Fiesta infantil",
  "Bautizo",
  "Graduación",
  "Evento de empresa",
  "Otra celebración",
] as const;
