"use client";

import { clasesBoton } from "@/components/boton";
import { negocio } from "@/content/negocio";
import { enlaceWhatsApp, mensajes } from "@/lib/whatsapp";

export default function ErrorDePagina({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="contenedor flex min-h-svh flex-col items-start justify-center py-20">
      <h1 className="text-grande">Algo falló al cargar</h1>
      <p className="mt-4 max-w-[32rem] text-guia text-pizarra">
        Vuelve a intentarlo. Si sigue igual, escríbenos al WhatsApp {negocio.telefono.visible}.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <button type="button" onClick={reset} className={clasesBoton("principal")}>
          Intentar de nuevo
        </button>
        <a href={enlaceWhatsApp(mensajes.general)} className={clasesBoton("contorno")}>
          Abrir WhatsApp
        </a>
      </div>
    </main>
  );
}
