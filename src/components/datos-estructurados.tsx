import { negocio, urlSitio } from "@/content/negocio";

/**
 * Solo datos confirmados. No incluye horario ni capacidad (faltan por
 * confirmar) ni la calificación de Google: su política no permite que un
 * negocio marque como propias las reseñas de otra plataforma.
 */
export const fichaNegocio = {
  "@type": ["EventVenue", "LocalBusiness"],
  "@id": `${urlSitio}/#negocio`,
  name: negocio.nombre,
  alternateName: [negocio.nombreCorto, negocio.alias],
  url: urlSitio,
  telephone: negocio.telefono.internacional,
  priceRange: "$$",
  image: `${urlSitio}/opengraph-image.jpg`,
  address: {
    "@type": "PostalAddress",
    streetAddress: `${negocio.direccion.calle}, ${negocio.direccion.colonia}`,
    addressLocality: negocio.direccion.ciudad,
    addressRegion: negocio.direccion.estado,
    postalCode: negocio.direccion.codigoPostal,
    addressCountry: "MX",
  },
  geo: {
    "@type": "GeoCoordinates",
    latitude: negocio.coordenadas.lat,
    longitude: negocio.coordenadas.lng,
  },
  hasMap: negocio.enlaces.googleMaps,
  sameAs: [negocio.enlaces.facebook],
};

export function DatosEstructurados({ grafo }: { grafo: object[] }) {
  const json = JSON.stringify({ "@context": "https://schema.org", "@graph": grafo }).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
