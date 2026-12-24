import Image from "next/image";
import Link from "next/link";
import escudo from "@/assets/escudo.svg";
import { eventos } from "@/content/eventos";
import { agencia, negocio } from "@/content/negocio";
import { enlaceWhatsApp, mensajes } from "@/lib/whatsapp";
import { IconoFacebook, IconoWhatsApp } from "./iconos";

const claseEnlace = "inline-block py-1.5 underline-offset-4 hover:underline";

export function Pie() {
  const { direccion, telefono, enlaces } = negocio;
  return (
    <footer className="bg-tinto pt-16 pb-28 text-white md:pt-24 lg:pb-10">
      <div className="contenedor grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-12">
        <div className="sm:col-span-2 lg:col-span-5">
          <Image src={escudo} alt="Escudo de Real Victoria, salón de eventos" className="h-36 w-auto" unoptimized />
          <p className="mt-6 max-w-[22rem] font-titulo text-medio">Bajo techo y a cielo abierto, en Tepic.</p>
        </div>
        <nav aria-label="Eventos" className="lg:col-span-2">
          <h2 className="font-sans text-base font-semibold tracking-normal text-white/80">Eventos</h2>
          <ul className="mt-3">
            {eventos.map(({ slug, nombre }) => (
              <li key={slug}>
                <Link href={`/${slug}`} className={claseEnlace}>
                  {nombre}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Secciones" className="lg:col-span-2">
          <h2 className="font-sans text-base font-semibold tracking-normal text-white/80">El lugar</h2>
          <ul className="mt-3">
            {[
              ["/#inicio", "Recorrido"],
              ["/#disena", "Diseña tu evento"],
              ["/#mobiliario", "Mobiliario"],
              ["/#galeria", "Galería"],
              ["/#ubicacion", "Ubicación"],
            ].map(([href, texto]) => (
              <li key={href}>
                <Link href={href} className={claseEnlace}>
                  {texto}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="sm:col-span-2 lg:col-span-3">
          <h2 className="font-sans text-base font-semibold tracking-normal text-white/80">Contacto</h2>
          <ul className="mt-3">
            <li>
              <a
                href={enlaceWhatsApp(mensajes.pie)}
                target="_blank"
                rel="noopener noreferrer"
                data-origen="pie-whatsapp"
                className="inline-flex items-center gap-2.5 py-1.5 underline-offset-4 hover:underline"
              >
                <IconoWhatsApp className="size-4.5" />
                WhatsApp {telefono.visible}
              </a>
            </li>
            <li>
              <a
                href={enlaces.facebook}
                target="_blank"
                rel="noopener noreferrer"
                data-origen="pie-facebook"
                className="inline-flex items-center gap-2.5 py-1.5 underline-offset-4 hover:underline"
              >
                <IconoFacebook className="size-4.5" />
                Facebook
              </a>
            </li>
          </ul>
          <address className="mt-3 text-white/80 not-italic">
            {direccion.calle}, {direccion.colonia}, {direccion.codigoPostal} {direccion.ciudad}, {direccion.estado}
          </address>
        </div>
      </div>
      <div className="contenedor mt-16">
        <div className="flex flex-col gap-2 border-t border-white/25 pt-6 text-[0.9375rem] text-white/80 md:flex-row md:justify-between">
          <p>
            {negocio.nombre}.{" "}
            <Link href="/aviso-de-privacidad" className="enlace inline-block py-1">
              Aviso de privacidad
            </Link>
          </p>
          <p className="py-1">Sitio desarrollado por {agencia.nombre}</p>
        </div>
      </div>
    </footer>
  );
}
