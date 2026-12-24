import type { Metadata } from "next";
import { BarraMovil } from "@/components/barra-movil";
import { BotonWhatsApp } from "@/components/boton";
import { Cotizar } from "@/components/cotizar";
import { DatosEstructurados, fichaNegocio } from "@/components/datos-estructurados";
import { Encabezado } from "@/components/encabezado";
import { Eventos } from "@/components/eventos";
import { Galeria } from "@/components/galeria";
import { Opinion } from "@/components/opinion";
import { Pie } from "@/components/pie";
import { Disenador } from "@/experiencia/disenador";
import { Entrada } from "@/experiencia/entrada";
import { Mobiliario } from "@/experiencia/mobiliario";
import { Viaje } from "@/experiencia/viaje";
import { Ubicacion } from "@/components/ubicacion";
import { negocio, urlSitio } from "@/content/negocio";
import { mensajes } from "@/lib/whatsapp";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: { url: "/", type: "website", locale: "es_MX", siteName: negocio.nombre },
};

export default function Inicio() {
  return (
    <>
      <DatosEstructurados
        grafo={[
          fichaNegocio,
          {
            "@type": "WebSite",
            "@id": `${urlSitio}/#sitio`,
            url: urlSitio,
            name: negocio.nombre,
            inLanguage: "es-MX",
            publisher: { "@id": `${urlSitio}/#negocio` },
          },
        ]}
      />
      <Entrada />
      <Encabezado sobreFoto viaje />
      <main id="contenido" className="bg-noche text-white">
        <Viaje />
        <Disenador />
        <Mobiliario />
        <Eventos />
        <section id="galeria" className="contenedor pb-[clamp(4.5rem,3rem+6vw,9rem)]" aria-labelledby="titulo-galeria">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <h2 id="titulo-galeria" className="text-grande">
              Galería
            </h2>
            <BotonWhatsApp mensaje={mensajes.galeria} origen="galeria" variante="contornoClaro" className="self-start md:self-auto">
              Consultar disponibilidad
            </BotonWhatsApp>
          </div>
          <Galeria />
        </section>
        <Opinion />
        <Cotizar />
        <Ubicacion />
      </main>
      <Pie />
      <BarraMovil />
    </>
  );
}
