import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BarraMovil } from "@/components/barra-movil";
import { BotonEnlace, BotonWhatsApp } from "@/components/boton";
import { Cotizar } from "@/components/cotizar";
import { DatosEstructurados, fichaNegocio } from "@/components/datos-estructurados";
import { Encabezado } from "@/components/encabezado";
import { GaleriaSimple } from "@/components/galeria";
import { Pie } from "@/components/pie";
import { buscarEvento, eventos } from "@/content/eventos";
import { fotos } from "@/content/fotos";
import { vistas3d } from "@/content/vistas-3d";
import { negocio, urlSitio } from "@/content/negocio";
import { codificar, describir, sugeridos } from "@/lib/diseno";
import { mensajes } from "@/lib/whatsapp";

type Props = { params: Promise<{ evento: string }> };

export const dynamicParams = false;

export const generateStaticParams = () => eventos.map(({ slug }) => ({ evento: slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const evento = buscarEvento((await params).evento);
  if (!evento) return {};
  return {
    title: evento.metaTitulo,
    description: evento.metaDescripcion,
    alternates: { canonical: `/${evento.slug}` },
    openGraph: {
      title: evento.metaTitulo,
      description: evento.metaDescripcion,
      url: `/${evento.slug}`,
      type: "website",
      locale: "es_MX",
      siteName: negocio.nombre,
      images: "/opengraph-image.jpg",
    },
  };
}

export default async function PaginaEvento({ params }: Props) {
  const evento = buscarEvento((await params).evento);
  if (!evento) notFound();
  const portada = fotos[evento.portada];
  const otros = eventos.filter(({ slug }) => slug !== evento.slug);

  return (
    <>
      <DatosEstructurados
        grafo={[
          fichaNegocio,
          {
            "@type": "WebPage",
            url: `${urlSitio}/${evento.slug}`,
            name: evento.metaTitulo,
            description: evento.metaDescripcion,
            inLanguage: "es-MX",
            about: { "@id": `${urlSitio}/#negocio` },
          },
          {
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Inicio", item: urlSitio },
              { "@type": "ListItem", position: 2, name: evento.nombre, item: `${urlSitio}/${evento.slug}` },
            ],
          },
        ]}
      />
      <Encabezado sobreFoto />
      <main id="contenido" className="bg-noche text-white">
        <section className="relative isolate flex min-h-[max(34rem,82svh)] flex-col justify-end overflow-hidden bg-noche md:min-h-[max(36rem,min(82svh,52rem))]">
          <Image
            src={portada.src}
            alt={portada.alt}
            fill
            preload
            fetchPriority="high"
            quality={60}
            sizes="(max-width: 767px) 160vw, 100vw"
            className="-z-10 object-cover"
          />
          <div
            className="absolute inset-0 -z-10 bg-linear-to-t from-noche via-noche/60 via-45% to-noche/25"
            aria-hidden="true"
          />
          <div className="contenedor pt-28 pb-12 md:pb-16">
            <nav aria-label="Ruta de navegación">
              <ol className="flex gap-2 text-white/90">
                <li>
                  <Link href="/" className="enlace inline-block py-1">
                    Inicio
                  </Link>
                </li>
                <li aria-hidden="true" className="py-1">
                  /
                </li>
                <li aria-current="page" className="py-1">
                  {evento.nombre}
                </li>
              </ol>
            </nav>
            <h1 className="mt-4 max-w-[18ch] text-[clamp(2.75rem,1.7rem+4.6vw,6.25rem)] leading-[0.96]">
              {evento.titulo}
            </h1>
            <div className="mt-7 flex flex-col gap-3 min-[420px]:flex-row">
              <BotonEnlace href="#cotizar">Solicitar cotización</BotonEnlace>
              <BotonWhatsApp
                mensaje={mensajes.evento(evento.nombre)}
                origen={`evento-${evento.slug}`}
                variante="contornoClaro"
              >
                Consultar mi fecha
              </BotonWhatsApp>
            </div>
          </div>
        </section>

        <section className="seccion contenedor grid gap-x-16 gap-y-12 lg:grid-cols-12" aria-label="El espacio">
          <p className="font-titulo text-[clamp(1.75rem,1.3rem+1.7vw,2.75rem)] leading-[1.18] text-balance lg:col-span-6">
            {evento.introduccion}
          </p>
          <dl className="lg:col-span-6">
            {evento.detalles.map(({ titulo, texto }) => (
              <div key={titulo} className="border-t border-white/25 py-6 last:pb-0">
                <dt className="font-titulo text-[1.625rem] leading-tight font-medium">{titulo}</dt>
                <dd className="mt-1.5 max-w-[34rem] text-guia text-white/80">{texto}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="relative isolate overflow-hidden bg-noche-clara" aria-labelledby="titulo-diseno">
          <Image
            src={vistas3d[evento.diseno]}
            alt={`Recreación en 3D del salón: ${describir(sugeridos[evento.diseno])}`}
            fill
            quality={60}
            sizes="(max-width: 767px) 160vw, 100vw"
            className="-z-10 object-cover"
          />
          <div
            className="absolute inset-0 -z-10 bg-linear-to-t from-noche via-noche/55 to-transparent md:bg-linear-to-r md:from-noche md:via-noche/80 md:via-40% md:to-transparent"
            aria-hidden="true"
          />
          <div className="contenedor flex min-h-[34rem] flex-col items-start justify-end py-12 md:min-h-[40rem] md:justify-center">
            <h2 id="titulo-diseno" className="max-w-[12ch] text-grande">
              Míralo antes de vivirlo
            </h2>
            <p className="mt-5 max-w-[27rem] text-guia text-white/90">
              Elige colores, sillas, flores y luces en el salón 3D. Tu diseño se va con tu solicitud de cotización.
            </p>
            <BotonEnlace href={`/?d=${encodeURIComponent(codificar(sugeridos[evento.diseno]))}#disena`} prefetch={false} className="mt-7">
              Diseñar en 3D
            </BotonEnlace>
          </div>
        </section>

        <section className="seccion contenedor" aria-labelledby="titulo-fotos">
          <h2 id="titulo-fotos" className="mb-8 text-grande md:mb-12">
            El lugar, en fotos
          </h2>
          <GaleriaSimple claves={evento.fotos} />
          <p className="mt-4 max-w-[40rem] text-white/80">
            Las fotos muestran montajes de distintos eventos en el salón. Al cotizar, pregunta qué mobiliario y
            decoración incluye tu fecha.
          </p>
        </section>

        <section className="bg-carmin text-white" aria-labelledby="titulo-consejos">
          <div className="contenedor grid gap-x-16 gap-y-8 py-16 md:py-24 lg:grid-cols-12">
            <h2 id="titulo-consejos" className="text-grande lg:col-span-6">
              Para cotizar mejor, ten a la mano
            </h2>
            <ul className="lg:col-span-6">
              {evento.paraCotizar.map((dato) => (
                <li key={dato} className="border-t border-white/45 py-4 font-titulo text-medio last:border-b">
                  {dato}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <Cotizar tipoInicial={evento.tipo} titulo={evento.tituloCotizar} />

        <nav aria-label="Otros eventos" className="contenedor py-16 md:py-24">
          <h2 className="text-medio">También celebramos</h2>
          <ul className="mt-4 flex flex-wrap gap-x-8 gap-y-1">
            {otros.map(({ slug, nombre }) => (
              <li key={slug}>
                <Link href={`/${slug}`} className="enlace inline-block py-2 text-guia font-semibold">
                  {nombre}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/" className="enlace inline-block py-2 text-guia font-semibold">
                Conocer todo el salón
              </Link>
            </li>
          </ul>
        </nav>
      </main>
      <Pie />
      <BarraMovil />
    </>
  );
}
