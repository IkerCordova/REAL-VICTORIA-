import type { MetadataRoute } from "next";
import { eventos } from "@/content/eventos";
import { urlSitio } from "@/content/negocio";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: urlSitio, priority: 1 },
    ...eventos.map(({ slug }) => ({ url: `${urlSitio}/${slug}`, priority: 0.8 })),
    { url: `${urlSitio}/aviso-de-privacidad`, priority: 0.1 },
  ];
}
