import type { StaticImageData } from "next/image";

import cumpleanos50 from "@/assets/fotos/cumpleanos-50.jpg";
import escenarioCorazon from "@/assets/fotos/escenario-corazon.jpg";
import loungeLuminoso from "@/assets/fotos/lounge-luminoso.jpg";
import loungePatio from "@/assets/fotos/lounge-patio.jpg";
import montajeAzul from "@/assets/fotos/montaje-azul.jpg";
import montajeEsmeralda from "@/assets/fotos/montaje-esmeralda.jpg";
import montajeRosaVertical from "@/assets/fotos/montaje-rosa-vertical.jpg";
import montajeRosa from "@/assets/fotos/montaje-rosa.jpg";
import montajeVino from "@/assets/fotos/montaje-vino.jpg";
import muroMadera from "@/assets/fotos/muro-madera.jpg";
import muroVerde from "@/assets/fotos/muro-verde.jpg";
import patioAtardecer from "@/assets/fotos/patio-atardecer.jpg";
import patioDia from "@/assets/fotos/patio-dia.jpg";
import patioInfantil from "@/assets/fotos/patio-infantil.jpg";
import patioNoche from "@/assets/fotos/patio-noche.jpg";
import pistaLetras from "@/assets/fotos/pista-letras.jpg";
import salonDesdePatio from "@/assets/fotos/salon-desde-patio.jpg";
import salonDiaPatio from "@/assets/fotos/salon-dia-patio.jpg";
import salonDia from "@/assets/fotos/salon-dia.jpg";
import salonDorado from "@/assets/fotos/salon-dorado.jpg";
import salonNoche from "@/assets/fotos/salon-noche.jpg";
import sanitarios from "@/assets/fotos/sanitarios.jpg";
import xvLetras from "@/assets/fotos/xv-letras.jpg";
import xvMesas from "@/assets/fotos/xv-mesas.jpg";
import xvVioleta from "@/assets/fotos/xv-violeta.jpg";

export type Foto = {
  src: StaticImageData;
  alt: string;
  /** Texto breve que se muestra bajo la foto ampliada. */
  pie: string;
};

export const fotos = {
  patioNoche: {
    src: patioNoche,
    alt: "Patio con césped y luces colgantes de noche, con el salón iluminado al fondo, en Real Victoria, Tepic",
    pie: "El patio y el salón, de noche",
  },
  salonDesdePatio: {
    src: salonDesdePatio,
    alt: "Vista del salón abierto desde el patio, con montaje de XV años y muro de madera iluminado",
    pie: "El salón visto desde el patio",
  },
  patioDia: {
    src: patioDia,
    alt: "Patio con césped, muro decorativo y portón de acceso a plena luz del día",
    pie: "El patio de día",
  },
  patioAtardecer: {
    src: patioAtardecer,
    alt: "Muro del patio con plantas y luces encendidas al anochecer",
    pie: "El patio al anochecer",
  },
  salonDia: {
    src: salonDia,
    alt: "Mesas con mantel blanco y camino color vino en el salón abierto hacia el patio, de día",
    pie: "El salón abierto al patio, de día",
  },
  salonDiaPatio: {
    src: salonDiaPatio,
    alt: "Salón de techo alto con mesas montadas y vista al césped del patio",
    pie: "Mesas con vista al patio",
  },
  salonNoche: {
    src: salonNoche,
    alt: "Mesas montadas en tonos dorados de noche, con luces colgantes sobre el patio",
    pie: "El salón abierto al patio, de noche",
  },
  salonDorado: {
    src: salonDorado,
    alt: "Salón completo montado con manteles beige, caminos dorados, sillas doradas y flores frescas",
    pie: "Montaje en dorado",
  },
  montajeVino: {
    src: montajeVino,
    alt: "Montaje en color vino con flores rojas, sillas blancas y fondo de mármol con luz azul",
    pie: "Montaje en vino",
  },
  montajeRosa: {
    src: montajeRosa,
    alt: "Montaje en rosa con centros de mesa florales altos y sillas doradas",
    pie: "Montaje en rosa",
  },
  montajeRosaVertical: {
    src: montajeRosaVertical,
    alt: "Mesas en rosa y blanco bajo una esfera de espejo en el salón",
    pie: "Montaje en rosa para XV años",
  },
  muroMadera: {
    src: muroMadera,
    alt: "Mesa rosa frente al muro de madera y piedra del salón",
    pie: "El muro de madera y piedra",
  },
  xvLetras: {
    src: xvLetras,
    alt: "Muro principal decorado con globos, sillón blanco y letras luminosas XV",
    pie: "Fondo para XV años",
  },
  montajeEsmeralda: {
    src: montajeEsmeralda,
    alt: "Montaje en verde esmeralda y blanco con sillas doradas y arcos con fondo dorado",
    pie: "Montaje en esmeralda",
  },
  montajeAzul: {
    src: montajeAzul,
    alt: "Mesa larga en azul cielo con sillas blancas y flores azules y blancas",
    pie: "Montaje en azul cielo",
  },
  xvVioleta: {
    src: xvVioleta,
    alt: "Pista despejada con iluminación violeta y fondo floral para XV años",
    pie: "La pista, lista para el vals",
  },
  xvMesas: {
    src: xvMesas,
    alt: "Mesas en rosa con vajilla y flores, y letras luminosas XV al fondo",
    pie: "XV años con iluminación de pista",
  },
  pistaLetras: {
    src: pistaLetras,
    alt: "Letras luminosas gigantes al centro del salón, con el techo lleno de luces",
    pie: "Letras luminosas en el salón",
  },
  escenarioCorazon: {
    src: escenarioCorazon,
    alt: "Escalinata iluminada del patio al salón, con letras gigantes, corazón de flores rojas y pétalos en el piso",
    pie: "Una sorpresa en la escalinata",
  },
  cumpleanos50: {
    src: cumpleanos50,
    alt: "Mesas con servilletas color palo de rosa y número 50 luminoso al fondo",
    pie: "Cincuenta años",
  },
  patioInfantil: {
    src: patioInfantil,
    alt: "Patio con juego inflable y área infantil sobre el césped",
    pie: "Fiesta infantil en el patio",
  },
  loungeLuminoso: {
    src: loungeLuminoso,
    alt: "Sala lounge con muebles luminosos sobre el césped del patio, de noche",
    pie: "Lounge luminoso en el patio",
  },
  loungePatio: {
    src: loungePatio,
    alt: "Sala lounge blanca y negra bajo las luces colgantes del patio",
    pie: "Lounge bajo las luces",
  },
  muroVerde: {
    src: muroVerde,
    alt: "Mesa de dulces frente al muro verde y de madera iluminado del patio",
    pie: "Mesa de dulces en el muro verde",
  },
  sanitarios: {
    src: sanitarios,
    alt: "Sanitarios con puertas negras y acabados en piedra y madera",
    pie: "Sanitarios",
  },
} satisfies Record<string, Foto>;

export type ClaveFoto = keyof typeof fotos;

export const categoriasGaleria = ["Todo", "Salón", "Patio", "Montajes", "XV años"] as const;
export type CategoriaGaleria = (typeof categoriasGaleria)[number];

/** Orden pensado para alternar formatos y horas del día. */
export const galeria: { foto: ClaveFoto; categorias: CategoriaGaleria[] }[] = [
  { foto: "salonDorado", categorias: ["Salón", "Montajes"] },
  { foto: "xvLetras", categorias: ["XV años"] },
  { foto: "loungeLuminoso", categorias: ["Patio"] },
  { foto: "montajeEsmeralda", categorias: ["Montajes", "XV años"] },
  { foto: "montajeRosaVertical", categorias: ["Montajes", "XV años"] },
  { foto: "salonDiaPatio", categorias: ["Salón"] },
  { foto: "muroVerde", categorias: ["Patio"] },
  { foto: "xvVioleta", categorias: ["XV años", "Salón"] },
  { foto: "cumpleanos50", categorias: ["Montajes"] },
  { foto: "patioDia", categorias: ["Patio"] },
  { foto: "escenarioCorazon", categorias: ["Salón"] },
  { foto: "montajeVino", categorias: ["Montajes", "Salón"] },
  { foto: "pistaLetras", categorias: ["Salón"] },
  { foto: "salonDesdePatio", categorias: ["Patio", "XV años"] },
  { foto: "muroMadera", categorias: ["Salón", "Montajes"] },
  { foto: "xvMesas", categorias: ["XV años", "Montajes"] },
  { foto: "loungePatio", categorias: ["Patio"] },
  { foto: "montajeAzul", categorias: ["Montajes"] },
];
