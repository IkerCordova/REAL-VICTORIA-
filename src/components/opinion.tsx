import { ArrowUpRight } from "lucide-react";
import { negocio } from "@/content/negocio";

export function Opinion() {
  const { calificacion, opiniones, consultado } = negocio.google;
  return (
    <section aria-label="Opiniones" className="seccion bg-carmin text-white">
      <div className="contenedor grid items-end gap-x-16 gap-y-12 lg:grid-cols-12">
        <figure className="lg:col-span-8">
          <blockquote className="font-titulo text-grande font-medium text-balance">
            «Bonito lugar bastante cómodo, ideal para celebrar eventos grandes y chicos»
          </blockquote>
          <figcaption className="mt-6 text-guia">Graciela J., en su reseña de Google</figcaption>
        </figure>
        <div className="border-t border-white/45 pt-6 lg:col-span-4">
          <p className="flex items-baseline gap-3">
            <span className="font-titulo text-enorme font-medium">{calificacion}</span>
            <span className="text-guia">de 5 en Google</span>
          </p>
          <p className="mt-2 text-white">
            {opiniones} opiniones, consultadas en {consultado}.
          </p>
          <a
            href={negocio.enlaces.googleMaps}
            target="_blank"
            rel="noopener noreferrer"
            className="enlace mt-3 inline-flex min-h-11 items-center gap-1.5 font-semibold"
          >
            Leer opiniones en Google
            <ArrowUpRight aria-hidden="true" className="size-5" />
          </a>
        </div>
      </div>
    </section>
  );
}
