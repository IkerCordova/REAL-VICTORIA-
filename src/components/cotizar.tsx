import { negocio } from "@/content/negocio";
import { hayCanalDeEntrega } from "@/lib/entrega";
import { FormularioCotizacion } from "./formulario-cotizacion";

const pasos = [
  { titulo: "Cuéntanos tu idea", texto: "Fecha, tipo de evento y cuántos invitados. Toma un minuto." },
  { titulo: "Recibe tu cotización", texto: "El salón te responde por WhatsApp con opciones y disponibilidad." },
  { titulo: "Conoce el lugar y aparta", texto: "Acuerda una visita y confirma directamente con el salón." },
];

export function Cotizar({ tipoInicial, titulo = "Pide tu cotización" }: { tipoInicial?: string; titulo?: string }) {
  return (
    <section id="cotizar" className="seccion bg-niebla text-tinto" aria-labelledby="titulo-cotizar">
      <div className="contenedor grid gap-x-20 gap-y-8 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:gap-y-12">
        <h2 id="titulo-cotizar" tabIndex={-1} className="outline-none text-grande lg:col-span-5">
          {titulo}
        </h2>
        <div className="order-last mt-6 lg:order-none lg:col-span-5 lg:row-start-2 lg:mt-0">
          <ol className="grid gap-6 lg:gap-8">
            {pasos.map(({ titulo, texto }, i) => (
              <li key={titulo} className="grid grid-cols-[2.25rem_1fr] gap-x-3">
                <span aria-hidden="true" className="font-titulo text-[2.25rem] leading-none text-carmin">
                  {i + 1}
                </span>
                <div>
                  <h3 className="text-[1.5rem] leading-tight">{titulo}</h3>
                  <p className="mt-1 max-w-[26rem] text-pizarra">{texto}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-8 text-pizarra lg:mt-10">
            ¿Prefieres llamar?{" "}
            <a
              href={`tel:${negocio.telefono.internacional}`}
              data-origen="cotizar-llamada"
              className="enlace inline-block py-2 font-semibold text-tinto"
            >
              {negocio.telefono.visible}
            </a>
          </p>
        </div>
        <div className="lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-1">
          <FormularioCotizacion tipoInicial={tipoInicial} conServidor={hayCanalDeEntrega()} />
        </div>
      </div>
    </section>
  );
}
