import Link from "next/link";
import type { ComponentPropsWithoutRef } from "react";
import { enlaceWhatsApp } from "@/lib/whatsapp";
import { IconoWhatsApp } from "./iconos";

const base =
  "inline-flex min-h-13 items-center justify-center gap-2.5 px-6 py-3 text-base font-semibold leading-tight text-center transition-colors duration-200 active:translate-y-px disabled:opacity-60";

const variantes = {
  principal: "bg-carmin text-white hover:bg-carmin-hondo focus-visible:outline-carmin",
  claro: "bg-white text-tinto hover:bg-niebla focus-visible:outline-white",
  contornoClaro:
    "border border-white/70 text-white hover:bg-white hover:text-tinto focus-visible:outline-white",
  contorno: "border border-tinto text-tinto hover:bg-tinto hover:text-white focus-visible:outline-tinto",
  whatsapp: "bg-verde text-white hover:bg-verde-hondo focus-visible:outline-verde",
};

export type Variante = keyof typeof variantes;

export const clasesBoton = (variante: Variante, extra = "") => `${base} ${variantes[variante]} ${extra}`;

export function BotonEnlace({
  variante = "principal",
  className = "",
  ...props
}: ComponentPropsWithoutRef<typeof Link> & { variante?: Variante }) {
  return <Link className={clasesBoton(variante, className)} {...props} />;
}

/** `origen` identifica el botón en la medición (ver src/components/medicion.tsx). */
export function BotonWhatsApp({
  mensaje,
  origen,
  variante = "whatsapp",
  className = "",
  children = "Hablar por WhatsApp",
}: {
  mensaje: string;
  origen: string;
  variante?: Variante;
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <a
      href={enlaceWhatsApp(mensaje)}
      target="_blank"
      rel="noopener noreferrer"
      data-origen={origen}
      className={clasesBoton(variante, className)}
    >
      <IconoWhatsApp />
      {children}
    </a>
  );
}
