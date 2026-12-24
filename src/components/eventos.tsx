import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { eventos } from "@/content/eventos";
import { mensajes } from "@/lib/whatsapp";
import { BotonWhatsApp } from "./boton";
import { FotoMarco } from "./foto";

/** Cada evento ocupa un ancho distinto; el primero es el protagonista. */
const marcos = [
  { columna: "md:col-span-7", foto: "aspect-4/3 md:aspect-3/2", sizes: "(max-width: 767px) 92vw, 54vw" },
  { columna: "md:col-span-5 md:mt-24", foto: "aspect-4/3 md:aspect-4/5", sizes: "(max-width: 767px) 92vw, (max-width: 1500px) 61vw, 820px" },
  { columna: "md:col-span-5", foto: "aspect-4/3 md:aspect-4/5", sizes: "(max-width: 767px) 92vw, 38vw" },
  { columna: "md:col-span-7 md:mt-24", foto: "aspect-4/3 md:aspect-3/2", sizes: "(max-width: 767px) 92vw, 54vw" },
];

export function Eventos() {
  return (
    <section id="eventos" className="seccion contenedor" aria-labelledby="titulo-eventos">
      <h2 id="titulo-eventos" className="max-w-[16ch] text-grande">
        ¿Qué vas a celebrar?
      </h2>

      <ul className="mt-12 grid gap-x-8 gap-y-14 md:mt-16 md:grid-cols-12 md:gap-y-20">
        {eventos.map((evento, i) => {
          const marco = marcos[i % marcos.length];
          return (
            <li key={evento.slug} className={marco.columna}>
              <Link href={`/${evento.slug}`} className="group block focus-visible:outline-offset-8">
                <FotoMarco foto={evento.portada} sizes={marco.sizes} className={marco.foto} />
                <h3 className="mt-5 flex items-center justify-between gap-4 text-medio">
                  {evento.nombre}
                  <ArrowRight
                    aria-hidden="true"
                    strokeWidth={1.5}
                    className="size-8 shrink-0 text-foco transition-transform duration-300 ease-salida group-hover:translate-x-2"
                  />
                </h3>
                <p className="mt-2 max-w-[34rem] text-guia text-white/80">{evento.resumen}</p>
              </Link>
            </li>
          );
        })}
      </ul>

      <div className="mt-20 flex flex-col gap-6 border-t border-white/40 pt-8 md:flex-row md:items-center md:justify-between md:gap-12">
        <p className="max-w-[44rem] text-medio font-titulo">
          ¿Una graduación, un evento de empresa u otra celebración? Cuéntanos qué necesitas y te decimos si podemos
          recibirlo.
        </p>
        <BotonWhatsApp
          mensaje={mensajes.otrosEventos}
          origen="otros-eventos"
          variante="contornoClaro"
          className="shrink-0"
        >
          Preguntar por mi evento
        </BotonWhatsApp>
      </div>
    </section>
  );
}
