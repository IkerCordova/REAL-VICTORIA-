"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { negocio } from "@/content/negocio";
import { mensajes } from "@/lib/whatsapp";
import { BotonEnlace, BotonWhatsApp } from "./boton";
import { Marca } from "./marca";

const secciones = [
  { href: "/#inicio", texto: "Recorrido" },
  { href: "/#disena", texto: "Diseña tu evento" },
  { href: "/#mobiliario", texto: "Mobiliario" },
  { href: "/#eventos", texto: "Eventos" },
  { href: "/#galeria", texto: "Galería" },
  { href: "/#ubicacion", texto: "Ubicación" },
];

/**
 * `sobreFoto`: página con foto y formulario; el menú es transparente hasta que
 * la persona se desplaza. `viaje`: sigue transparente durante todo el recorrido.
 */
export function Encabezado({ sobreFoto = false, viaje = false }: { sobreFoto?: boolean; viaje?: boolean }) {
  const menu = useRef<HTMLDialogElement>(null);
  const [abierto, setAbierto] = useState(false);

  useEffect(() => {
    document.documentElement.style.overflow = abierto ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [abierto]);

  // Si la ventana crece hasta mostrar el menú de escritorio, se cierra el móvil.
  useEffect(() => {
    const ancho = window.matchMedia("(min-width: 64rem)");
    const cerrar = () => ancho.matches && menu.current?.close();
    ancho.addEventListener("change", cerrar);
    return () => ancho.removeEventListener("change", cerrar);
  }, []);

  const cotizar = sobreFoto ? "#cotizar" : "/#cotizar";

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 bg-tinto text-white ${sobreFoto ? "encabezado-sobre-foto" : ""} ${viaje ? "encabezado-viaje" : ""}`}
      >
        <div className="contenedor flex h-18 items-center justify-between gap-6">
          <Marca />
          <nav aria-label="Principal" className="hidden items-center gap-7 lg:flex">
            {secciones.map(({ href, texto }) => (
              <Link
                key={href}
                href={href}
                className="py-2 font-medium decoration-1 underline-offset-8 hover:underline"
              >
                {texto}
              </Link>
            ))}
            <BotonEnlace href={cotizar} className="ml-2 min-h-11! py-2!">
              Solicitar cotización
            </BotonEnlace>
          </nav>
          <button
            type="button"
            className="-mr-3 grid size-12 place-items-center lg:hidden"
            aria-label="Abrir menú"
            aria-haspopup="dialog"
            aria-expanded={abierto}
            onClick={() => {
              menu.current?.showModal();
              setAbierto(true);
            }}
          >
            <Menu aria-hidden="true" className="size-7" strokeWidth={1.75} />
          </button>
        </div>
      </header>

      <dialog
        ref={menu}
        aria-label="Menú"
        onClose={() => setAbierto(false)}
        className="m-0 h-dvh max-h-none w-full max-w-none -translate-y-4 bg-tinto text-white opacity-0 transition-[opacity,translate,display,overlay] duration-300 ease-salida transition-discrete open:translate-y-0 open:opacity-100 starting:open:-translate-y-4 starting:open:opacity-0"
      >
        <div className="contenedor flex min-h-full flex-col pb-[max(1.5rem,env(safe-area-inset-bottom))]">
          <div className="flex h-18 shrink-0 items-center justify-between">
            <span onClick={() => menu.current?.close()}>
              <Marca />
            </span>
            <button
              type="button"
              className="-mr-3 grid size-12 place-items-center"
              aria-label="Cerrar menú"
              onClick={() => menu.current?.close()}
            >
              <X aria-hidden="true" className="size-7" strokeWidth={1.75} />
            </button>
          </div>
          <nav aria-label="Menú móvil" className="flex flex-1 flex-col justify-center py-6">
            {secciones.map(({ href, texto }) => (
              <Link
                key={href}
                href={href}
                onClick={() => menu.current?.close()}
                className="border-b border-white/20 py-3.5 font-titulo text-[2.125rem] leading-tight"
              >
                {texto}
              </Link>
            ))}
          </nav>
          <div className="grid gap-3">
            <BotonEnlace href={cotizar} onClick={() => menu.current?.close()}>
              Solicitar cotización
            </BotonEnlace>
            <BotonWhatsApp mensaje={mensajes.menu} origen="menu-movil" variante="contornoClaro">
              WhatsApp {negocio.telefono.visible}
            </BotonWhatsApp>
          </div>
        </div>
      </dialog>
    </>
  );
}
