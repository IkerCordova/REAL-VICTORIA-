"use client";

import { useEffect, useState } from "react";
import { mensajes } from "@/lib/whatsapp";
import { BotonEnlace, BotonWhatsApp } from "./boton";

/**
 * Accesos fijos en móvil. Aparecen al pasar la portada y se retiran mientras
 * el formulario está a la vista, para no repetir la misma acción.
 */
export function BarraMovil() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const portada = document.querySelector("main > :first-child");
    const formulario = document.getElementById("cotizar");
    const enPantalla = new Map<Element, boolean>();
    const observador = new IntersectionObserver((entradas) => {
      for (const { target, isIntersecting } of entradas) enPantalla.set(target, isIntersecting);
      setVisible(![...enPantalla.values()].some(Boolean));
    });
    if (portada) observador.observe(portada);
    if (formulario) observador.observe(formulario);
    return () => observador.disconnect();
  }, []);

  return (
    <div
      inert={!visible}
      className={`fixed inset-x-0 bottom-0 z-30 grid grid-cols-2 gap-px bg-tinto pb-[env(safe-area-inset-bottom)] transition-transform duration-300 ease-salida lg:hidden ${
        visible ? "" : "translate-y-full"
      }`}
    >
      <BotonEnlace href="#cotizar" data-origen="barra-cotizar" className="min-h-14! px-2! -outline-offset-4 focus-visible:outline-white">
        Cotizar
      </BotonEnlace>
      <BotonWhatsApp
        mensaje={mensajes.barraMovil}
        origen="barra-whatsapp"
        className="min-h-14! px-2! -outline-offset-4 focus-visible:outline-white"
      >
        WhatsApp
      </BotonWhatsApp>
    </div>
  );
}
