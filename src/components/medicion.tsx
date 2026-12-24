"use client";

import { useEffect } from "react";

type VentanaConCapa = Window & { dataLayer?: Record<string, unknown>[] };

export function registrar(evento: string, datos: Record<string, unknown> = {}) {
  (window as VentanaConCapa).dataLayer?.push({ event: evento, ...datos });
}

/**
 * Avisa a Google Tag Manager, si está instalado, qué botón se usó.
 * Sin GTM no hace nada ni guarda datos.
 */
export function Medicion() {
  useEffect(() => {
    const alPulsar = (evento: MouseEvent) => {
      const enlace = (evento.target as Element | null)?.closest<HTMLElement>("[data-origen]");
      if (enlace) registrar("contacto", { origen: enlace.dataset.origen });
    };
    document.addEventListener("click", alPulsar);
    return () => document.removeEventListener("click", alPulsar);
  }, []);
  return null;
}
