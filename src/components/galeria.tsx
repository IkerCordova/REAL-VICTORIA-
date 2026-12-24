"use client";

import { ChevronLeft, ChevronRight, X } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { type CategoriaGaleria, type ClaveFoto, categoriasGaleria, fotos, galeria } from "@/content/fotos";

const INICIALES = 10;

export function Galeria() {
  const [categoria, setCategoria] = useState<CategoriaGaleria>("Todo");
  const [completa, setCompleta] = useState(false);
  const [ampliada, setAmpliada] = useState<number | null>(null);

  const filtradas = galeria
    .filter(({ categorias }) => categoria === "Todo" || categorias.includes(categoria))
    .map(({ foto }) => foto);
  const recortada = categoria === "Todo" && !completa;
  const visibles = recortada ? filtradas.slice(0, INICIALES) : filtradas;

  return (
    <>
      <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Filtrar fotos">
        {categoriasGaleria.map((nombre) => (
          <button
            key={nombre}
            type="button"
            aria-pressed={categoria === nombre}
            onClick={() => setCategoria(nombre)}
            className="min-h-11 border border-white/40 px-4 font-medium transition-colors hover:border-white aria-pressed:border-white aria-pressed:bg-white aria-pressed:text-tinto"
          >
            {nombre}
          </button>
        ))}
      </div>
      <p className="sr-only" role="status">
        {visibles.length} fotos
      </p>

      <Mosaico claves={visibles} alAmpliar={setAmpliada} className="mt-8" />

      {recortada && filtradas.length > INICIALES && (
        <button
          type="button"
          onClick={() => setCompleta(true)}
          className="mt-6 inline-flex min-h-13 items-center border border-white/70 px-6 font-semibold transition-colors hover:bg-white hover:text-tinto"
        >
          Ver las {filtradas.length} fotos
        </button>
      )}

      <Visor claves={visibles} indice={ampliada} alCambiar={setAmpliada} />
    </>
  );
}

/** También lo usan las páginas de cada evento. */
export function GaleriaSimple({ claves }: { claves: ClaveFoto[] }) {
  const [ampliada, setAmpliada] = useState<number | null>(null);
  return (
    <>
      <Mosaico claves={claves} alAmpliar={setAmpliada} />
      <Visor claves={claves} indice={ampliada} alCambiar={setAmpliada} />
    </>
  );
}

/** Filas de alto parejo que siempre llenan el ancho, sin huecos al final. */
function Mosaico({
  claves,
  alAmpliar,
  className = "",
}: {
  claves: ClaveFoto[];
  alAmpliar: (indice: number) => void;
  className?: string;
}) {
  return (
    <ul className={`mosaico ${className}`}>
      {claves.map((clave, i) => {
        const { src, alt, pie } = fotos[clave];
        return (
          <li key={clave} style={{ "--proporcion": (src.width / src.height).toFixed(3) } as React.CSSProperties}>
            <button
              type="button"
              onClick={() => alAmpliar(i)}
              className="group relative block overflow-hidden bg-noche-clara focus-visible:outline-offset-2"
              aria-label={`Ampliar foto: ${pie}`}
            >
              <Image
                src={src}
                alt={alt}
                fill
                quality={60}
                placeholder="blur"
                sizes="auto, (max-width: 767px) 70vw, 40vw"
                className="object-cover transition-transform duration-700 ease-salida group-hover:scale-[1.035]"
              />
            </button>
          </li>
        );
      })}
    </ul>
  );
}

function Visor({
  claves,
  indice,
  alCambiar,
}: {
  claves: ClaveFoto[];
  indice: number | null;
  alCambiar: (indice: number | null) => void;
}) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const inicioToque = useRef<{ x: number; y: number } | null>(null);
  const abierto = indice !== null;

  useEffect(() => {
    const nodo = dialogo.current;
    if (!nodo) return;
    if (abierto && !nodo.open) nodo.showModal();
    if (!abierto && nodo.open) nodo.close();
    document.documentElement.style.overflow = abierto ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [abierto]);

  const mover = useCallback(
    (paso: 1 | -1) => {
      if (indice !== null) alCambiar((indice + paso + claves.length) % claves.length);
    },
    [indice, claves.length, alCambiar],
  );

  const foto = indice === null ? null : fotos[claves[indice]];
  const claseControl =
    "grid size-12 place-items-center bg-tinto/70 text-white transition-colors hover:bg-carmin md:size-14";

  return (
    <dialog
      ref={dialogo}
      aria-label="Foto ampliada"
      onClose={() => alCambiar(null)}
      onKeyDown={(evento) => {
        if (evento.key === "ArrowRight") mover(1);
        if (evento.key === "ArrowLeft") mover(-1);
      }}
      className="m-0 h-dvh max-h-none w-full max-w-none bg-tinto text-white backdrop:bg-tinto"
    >
      {foto && indice !== null && (
        <div className="grid h-full grid-rows-[1fr_auto]">
          <div
            className="relative min-h-0 touch-pan-y"
            onPointerDown={(evento) => {
              inicioToque.current = { x: evento.clientX, y: evento.clientY };
            }}
            onPointerUp={(evento) => {
              const inicio = inicioToque.current;
              inicioToque.current = null;
              if (!inicio || evento.pointerType === "mouse") return;
              const dx = evento.clientX - inicio.x;
              if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(evento.clientY - inicio.y)) mover(dx < 0 ? 1 : -1);
            }}
          >
            <Image
              key={claves[indice]}
              src={foto.src}
              alt={foto.alt}
              fill
              quality={75}
              placeholder="blur"
              loading="eager"
              sizes="100vw"
              draggable={false}
              className="object-contain select-none"
            />
            <button
              type="button"
              autoFocus
              aria-label="Cerrar"
              onClick={() => alCambiar(null)}
              className={`absolute top-3 right-3 ${claseControl}`}
            >
              <X aria-hidden="true" />
            </button>
          </div>
          <div className="contenedor flex items-center justify-between gap-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            <p aria-live="polite">
              <span className="mr-3">{foto.pie}</span>
              <span className="inline-block whitespace-nowrap text-white/75">
                {indice + 1} de {claves.length}
              </span>
            </p>
            <div className="flex shrink-0 gap-2">
              <button type="button" aria-label="Foto anterior" onClick={() => mover(-1)} className={claseControl}>
                <ChevronLeft aria-hidden="true" />
              </button>
              <button type="button" aria-label="Foto siguiente" onClick={() => mover(1)} className={claseControl}>
                <ChevronRight aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}
