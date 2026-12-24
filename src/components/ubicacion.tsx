import { negocio } from "@/content/negocio";
import { mensajes } from "@/lib/whatsapp";
import { BotonWhatsApp, clasesBoton } from "./boton";

export function Ubicacion() {
  const { direccion, telefono, enlaces } = negocio;
  return (
    <section id="ubicacion" className="seccion bg-white text-tinto" aria-labelledby="titulo-ubicacion">
      <div className="contenedor grid gap-x-16 gap-y-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h2 id="titulo-ubicacion" className="text-grande">
            Ven a conocerlo
          </h2>
          <address className="mt-6 text-guia not-italic">
            {direccion.calle}, {direccion.colonia}
            <br />
            C.P. {direccion.codigoPostal}, {direccion.ciudad}, {direccion.estado}
          </address>
          <p className="mt-3 max-w-[26rem] text-pizarra">
            En Google Maps búscanos como «{direccion.enGoogle}». Escríbenos antes de venir para acordar la hora.
          </p>

          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:max-w-[28rem]">
            <a
              href={enlaces.comoLlegar}
              target="_blank"
              rel="noopener noreferrer"
              data-origen="como-llegar-google"
              className={clasesBoton("principal")}
            >
              Cómo llegar
            </a>
            <a
              href={enlaces.waze}
              target="_blank"
              rel="noopener noreferrer"
              data-origen="como-llegar-waze"
              className={clasesBoton("contorno")}
            >
              Abrir en Waze
            </a>
            <BotonWhatsApp
              mensaje={mensajes.ubicacion}
              origen="ubicacion"
              variante="contorno"
              className="sm:col-span-2"
            >
              Agendar una visita
            </BotonWhatsApp>
          </div>
          <p className="mt-6 text-pizarra">
            Teléfono:{" "}
            <a
              href={`tel:${telefono.internacional}`}
              data-origen="ubicacion-llamada"
              className="enlace inline-block py-2 font-semibold text-tinto"
            >
              {telefono.visible}
            </a>
          </p>
        </div>
        <div className="relative min-h-[24rem] bg-niebla lg:col-span-7 lg:min-h-[34rem]">
          <iframe
            src={enlaces.mapaIncrustado}
            title="Mapa de Google con la ubicación de Real Victoria en Tepic"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
            className="absolute inset-0 size-full border-0"
          />
        </div>
      </div>
    </section>
  );
}
