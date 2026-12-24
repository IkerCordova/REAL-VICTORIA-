import type { Metadata } from "next";
import { BotonEnlace } from "@/components/boton";
import { Encabezado } from "@/components/encabezado";
import { Pie } from "@/components/pie";

export const metadata: Metadata = { title: "Página no encontrada" };

export default function NoEncontrada() {
  return (
    <>
      <Encabezado />
      <main id="contenido" className="contenedor flex min-h-[80svh] flex-col items-start justify-center pt-28 pb-20">
        <h1 className="max-w-[16ch] text-grande">Esta página no existe</h1>
        <p className="mt-4 max-w-[32rem] text-guia text-pizarra">
          El enlace pudo cambiar. Desde el inicio puedes ver el salón y pedir tu cotización.
        </p>
        <BotonEnlace href="/" className="mt-8">
          Ir al inicio
        </BotonEnlace>
      </main>
      <Pie />
    </>
  );
}
