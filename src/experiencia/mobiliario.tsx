"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { clasesBoton } from "@/components/boton";
import { fotos } from "@/content/fotos";
import { mobiliario } from "@/content/mobiliario";
import { cambiarDiseno, useDiseno } from "./diseno-store";
import type { Vitrina } from "./salon/vitrina";

export function Mobiliario() {
  const { diseno } = useDiseno();
  const [indice, setIndice] = useState(0);
  const [listo, setListo] = useState(false);
  const caja = useRef<HTMLDivElement>(null);
  const lienzo = useRef<HTMLCanvasElement>(null);
  const vitrina = useRef<Vitrina | null>(null);
  const pestanas = useRef<(HTMLButtonElement | null)[]>([]);
  const pieza = mobiliario[indice];
  const foto = fotos[pieza.foto];
  const ultima = useRef({ clave: pieza.clave, color: diseno.color });

  useEffect(() => {
    ultima.current = { clave: pieza.clave, color: diseno.color };
    vitrina.current?.mostrar(pieza.clave, diseno.color);
  }, [pieza.clave, diseno.color]);

  useEffect(() => {
    const nodo = caja.current;
    const canvas = lienzo.current;
    if (!nodo || !canvas) return;
    let vivo = true;
    let pidio = false;
    let enPantalla = false;
    const iniciar = async () => {
      pidio = true;
      try {
        const { Vitrina } = await import("./salon/vitrina");
        if (!vivo) return;
        const v = new Vitrina(canvas, {
          modesto: innerWidth < 768,
          calma: matchMedia("(prefers-reduced-motion: reduce)").matches,
        });
        vitrina.current = v;
        v.medir();
        v.mostrar(ultima.current.clave, ultima.current.color);
        v.activar(enPantalla);
        setListo(true);
      } catch {
        // Sin WebGL quedan la foto real y la descripción de cada pieza.
      }
    };
    const cerca = new IntersectionObserver(([e]) => void (e.isIntersecting && !pidio && iniciar()), { rootMargin: "500px" });
    const visible = new IntersectionObserver(([e]) => {
      enPantalla = e.isIntersecting;
      vitrina.current?.activar(enPantalla);
    });
    const tamano = new ResizeObserver(() => vitrina.current?.medir());
    cerca.observe(nodo);
    visible.observe(nodo);
    tamano.observe(nodo);
    return () => {
      vivo = false;
      cerca.disconnect();
      visible.disconnect();
      tamano.disconnect();
      vitrina.current?.soltar();
      vitrina.current = null;
    };
  }, []);

  const elegir = (i: number, enfocar = false) => {
    setIndice(i);
    const boton = pestanas.current[i];
    if (enfocar) boton?.focus({ preventScroll: true });
    // En el teléfono la lista es una tira: la pieza elegida queda a la vista.
    const tira = boton?.parentElement;
    if (boton && tira && tira.scrollWidth > tira.clientWidth)
      tira.scrollTo({ left: boton.offsetLeft - tira.offsetLeft - 20, behavior: "smooth" });
  };

  const alTeclear = (e: React.KeyboardEvent) => {
    const n = mobiliario.length;
    const destino = { ArrowDown: indice + 1, ArrowRight: indice + 1, ArrowUp: indice - 1, ArrowLeft: indice - 1, Home: 0, End: n - 1 }[e.key];
    if (destino === undefined) return;
    e.preventDefault();
    elegir((destino + n) % n, true);
  };

  const arrastre = useRef<number | null>(null);
  const soltar = () => {
    arrastre.current = null;
    vitrina.current?.sujetar(false);
  };

  const usar = () => {
    cambiarDiseno(pieza.uso);
    document.getElementById("disena")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section id="mobiliario" className="overflow-hidden bg-noche-clara text-white" aria-labelledby="titulo-mobiliario">
      <div className="contenedor grid grid-cols-1 gap-x-12 pt-[clamp(4.5rem,3rem+6vw,9rem)] pb-[clamp(3rem,2rem+5vw,7rem)] lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-4 lg:row-span-2">
          <h2 id="titulo-mobiliario" className="text-grande">
            Míralo de cerca
          </h2>
          <p className="mt-5 max-w-[28rem] text-guia text-white/85">
            Mobiliario y decoración que ya se montó en el salón. Gira cada pieza y compárala con la foto del evento.
          </p>
          <div
            role="tablist"
            aria-label="Mobiliario"
            aria-orientation="vertical"
            onKeyDown={alTeclear}
            className="riel -mx-[max(1.25rem,5vw)] mt-7 flex gap-5 overflow-x-auto px-[max(1.25rem,5vw)] lg:mx-0 lg:mt-10 lg:block lg:px-0"
          >
            {mobiliario.map(({ clave, nombre }, i) => (
              <button
                key={clave}
                ref={(n) => void (pestanas.current[i] = n)}
                type="button"
                role="tab"
                id={`pieza-${clave}`}
                aria-selected={i === indice}
                aria-controls="panel-mobiliario"
                tabIndex={i === indice ? 0 : -1}
                onClick={() => elegir(i)}
                className="block min-h-12 shrink-0 border-b-2 border-transparent py-1 text-left font-titulo text-[1.375rem] leading-tight whitespace-nowrap text-white/65 transition-[color,translate] duration-300 ease-salida hover:text-white aria-selected:border-foco aria-selected:text-white lg:w-full lg:border-b-0 lg:text-[1.75rem] lg:aria-selected:translate-x-3 lg:aria-selected:text-foco"
              >
                {nombre}
              </button>
            ))}
          </div>
        </div>

        <div id="panel-mobiliario" role="tabpanel" aria-labelledby={`pieza-${pieza.clave}`} className="grid min-w-0 grid-cols-1 gap-x-10 gap-y-6 lg:col-span-8 lg:grid-cols-8">
          <div
            ref={caja}
            className="relative -mx-[max(1.25rem,5vw)] h-[46svh] min-h-[20rem] cursor-grab touch-pan-y select-none active:cursor-grabbing lg:col-span-8 lg:mx-0 lg:h-[clamp(22rem,54svh,40rem)]"
            onPointerDown={(e) => {
              arrastre.current = e.clientX;
              e.currentTarget.setPointerCapture(e.pointerId);
              vitrina.current?.sujetar(true);
            }}
            onPointerMove={(e) => {
              if (arrastre.current === null) return;
              vitrina.current?.girar((e.clientX - arrastre.current) * 0.009);
              arrastre.current = e.clientX;
            }}
            onPointerUp={soltar}
            onPointerCancel={soltar}
          >
            <canvas
              ref={lienzo}
              role="img"
              aria-label={`${pieza.nombre} en 3D. Arrastra para girarla.`}
              className={`absolute inset-0 size-full transition-opacity duration-700 ${listo ? "" : "opacity-0"}`}
            />
          </div>

          <figure className="lg:col-span-4">
            <div className="relative aspect-3/2 overflow-hidden bg-noche">
              <Image
                key={pieza.foto}
                src={foto.src}
                alt={foto.alt}
                fill
                quality={60}
                sizes="(max-width: 1023px) 92vw, 30vw"
                className="object-cover"
              />
            </div>
            <figcaption className="mt-2 text-[0.9375rem] text-white/75">En un evento real: {foto.pie.toLowerCase()}.</figcaption>
          </figure>
          <div className="lg:col-span-4">
            <h3 className="text-medio">{pieza.nombre}</h3>
            <p className="mt-2 text-guia text-white/85">{pieza.texto}</p>
            <button type="button" onClick={usar} className={clasesBoton("contornoClaro", "mt-5 w-full sm:w-auto")}>
              {Object.keys(pieza.uso).length ? "Ponerla en mi diseño" : "Verla en el salón"}
            </button>
            <p className="mt-4 text-[0.9375rem] leading-snug text-white/75">
              Al cotizar, confirma con el salón qué piezas incluye y cuáles pone un proveedor.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
