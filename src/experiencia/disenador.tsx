"use client";

import { Camera, Check, Link2, RotateCcw } from "lucide-react";
import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import { clasesBoton } from "@/components/boton";
import { registrar } from "@/components/medicion";
import { fotos } from "@/content/fotos";
import { montajes } from "@/content/montajes";
import {
  centros,
  type Color,
  colores,
  enlaceDiseno,
  eventosDiseno,
  type EventoDiseno,
  INVITADOS,
  limpiarLetras,
  luces,
  MAX_LETRAS,
  sillas,
} from "@/lib/diseno";
import { sitioActual } from "@/lib/rutas";
import vistaPrevia from "@/assets/salon/vista-previa.jpg";
import { abrirEnlace, cambiarDiseno, elegirEvento, pedirCotizacion, sugerir, useDiseno } from "./diseno-store";
import type { SalonVirtual, Vista } from "./salon/escena";

const vistas: { clave: Vista; nombre: string }[] = [
  { clave: "general", nombre: "Todo el salón" },
  { clave: "mesa", nombre: "Tu mesa" },
  { clave: "pista", nombre: "La pista" },
  { clave: "patio", nombre: "El patio" },
];

const claves = <T extends object>(o: T) => Object.keys(o) as (keyof T)[];

export function Disenador() {
  const { diseno, compartido, tocado } = useDiseno();
  const [vista, setVista] = useState<Vista>("general");
  const [estado, setEstado] = useState<"espera" | "cargando" | "listo" | "sin-3d">("espera");
  const [aviso, setAviso] = useState("");
  const caja = useRef<HTMLDivElement>(null);
  const lienzo = useRef<HTMLCanvasElement>(null);
  const salon = useRef<SalonVirtual | null>(null);
  const ultimo = useRef(diseno);

  useEffect(() => {
    ultimo.current = diseno;
    salon.current?.aplicar(diseno);
  }, [diseno]);

  // El 3D se descarga al acercarse a la sección, nunca al abrir la página.
  useEffect(() => {
    const nodo = caja.current;
    const canvas = lienzo.current;
    if (!nodo || !canvas) return;
    let vivo = true;
    let pidio = false;

    const iniciar = async () => {
      pidio = true;
      setEstado("cargando");
      try {
        const { SalonVirtual } = await import("./salon/escena");
        if (!vivo) return;
        const s = new SalonVirtual(canvas, {
          modesto: innerWidth < 768 || (navigator.hardwareConcurrency ?? 8) <= 4,
          calma: matchMedia("(prefers-reduced-motion: reduce)").matches,
        });
        salon.current = s;
        s.medir();
        s.aplicar(ultimo.current);
        s.mostrar(enPantalla);
        setEstado("listo");
      } catch {
        if (vivo) setEstado("sin-3d");
      }
    };

    let enPantalla = false;
    const cerca = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !pidio) void iniciar();
      },
      { rootMargin: "700px" },
    );
    const visible = new IntersectionObserver(([e]) => {
      enPantalla = e.isIntersecting;
      salon.current?.mostrar(enPantalla);
    });
    const tamano = new ResizeObserver(() => salon.current?.medir());
    const alPerder = () => setEstado("sin-3d");
    cerca.observe(nodo);
    visible.observe(nodo);
    tamano.observe(nodo);
    canvas.addEventListener("salon:perdido", alPerder);
    return () => {
      vivo = false;
      cerca.disconnect();
      visible.disconnect();
      tamano.disconnect();
      canvas.removeEventListener("salon:perdido", alPerder);
      salon.current?.soltar();
      salon.current = null;
    };
  }, []);

  useEffect(abrirEnlace, []);

  // Un enlace compartido lleva directo al diseño.
  useEffect(() => {
    if (compartido) document.getElementById("disena")?.scrollIntoView({ behavior: "instant" });
  }, [compartido]);

  useEffect(() => {
    if (!aviso) return;
    const t = setTimeout(() => setAviso(""), 3500);
    return () => clearTimeout(t);
  }, [aviso]);

  const arrastre = useRef<{ x: number; y: number } | null>(null);
  const alMover = (e: React.PointerEvent) => {
    if (!arrastre.current || !caja.current) return;
    const ancho = caja.current.clientWidth;
    salon.current?.girar(((e.clientX - arrastre.current.x) / ancho) * 2.6, ((e.clientY - arrastre.current.y) / ancho) * (e.pointerType === "mouse" ? 1.6 : 0));
    arrastre.current = { x: e.clientX, y: e.clientY };
  };

  const ver = (v: Vista) => {
    setVista(v);
    salon.current?.irA(v);
  };

  const guardar = async () => {
    const imagen = await salon.current?.foto();
    if (!imagen) return;
    const url = URL.createObjectURL(imagen);
    const a = document.createElement("a");
    a.href = url;
    a.download = "mi-evento-en-real-victoria.jpg";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    registrar("diseno", { accion: "imagen" });
  };

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(enlaceDiseno(sitioActual(), diseno));
      setAviso("Enlace copiado");
      registrar("diseno", { accion: "enlace" });
    } catch {
      setAviso("No se pudo copiar el enlace");
    }
  };

  const cotizar = async () => {
    const imagen = await salon.current?.foto(720, 450).catch(() => null);
    pedirCotizacion(imagen ? URL.createObjectURL(imagen) : null);
    registrar("diseno", { accion: "cotizar", evento: diseno.evento });
    const destino = document.getElementById("cotizar");
    destino?.scrollIntoView({ behavior: "smooth" });
    destino?.querySelector<HTMLElement>("h2")?.focus({ preventScroll: true });
  };

  const foto = fotos[montajes[diseno.color]];

  return (
    <section id="disena" className="bg-noche text-white" aria-labelledby="titulo-disena">
      <div className="contenedor pt-[clamp(5rem,3rem+7vw,9.5rem)] pb-10 md:pb-14">
        <h2 id="titulo-disena" className="text-enorme">
          Diseña tu evento
        </h2>
        <p className="mt-5 max-w-[38rem] text-guia text-white/85">
          Elige colores, sillas, flores y luces. El salón cambia al momento y tu diseño se va junto con tu solicitud de
          cotización.
        </p>
        {compartido && (
          <p className="mt-5 max-w-[38rem] font-semibold text-foco">
            Estás viendo un diseño compartido. Puedes cambiarlo y cotizarlo.
          </p>
        )}
      </div>

      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_27rem] xl:grid-cols-[minmax(0,1fr)_30rem]">
        <div className="sticky top-16 z-10 h-[50svh] min-h-[19rem] bg-noche lg:top-[4.75rem] lg:h-[calc(100svh-4.75rem)]">
          <div
            ref={caja}
            className="absolute inset-0 cursor-grab touch-pan-y overflow-hidden select-none active:cursor-grabbing"
            onPointerDown={(e) => {
              arrastre.current = { x: e.clientX, y: e.clientY };
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={alMover}
            onPointerUp={() => (arrastre.current = null)}
            onPointerCancel={() => (arrastre.current = null)}
          >
            <Image
              src={vistaPrevia}
              alt=""
              fill
              quality={60}
              sizes="(max-width: 1023px) 100vw, 70vw"
              className={`object-cover transition-opacity duration-700 ${estado === "listo" ? "opacity-0" : ""}`}
            />
            <canvas
              ref={lienzo}
              role="img"
              aria-label="Recreación en 3D del salón con el diseño elegido. Arrastra para girar."
              className={`absolute inset-0 size-full transition-opacity duration-700 ${estado === "listo" ? "" : "opacity-0"}`}
            />
          </div>
          {estado === "sin-3d" && (
            <p className="pointer-events-none absolute inset-x-5 top-5 max-w-[30rem] bg-noche/85 p-4">
              Este equipo no puede mostrar el salón en 3D. Tus elecciones sí se guardan y puedes cotizarlas.
            </p>
          )}
          <fieldset
            disabled={estado !== "listo"}
            className="absolute inset-x-0 bottom-0 bg-linear-to-t from-noche via-noche/70 to-transparent px-2 pt-10 pb-2 lg:px-[max(1.25rem,5vw)] lg:pb-7"
          >
            <legend className="sr-only">Punto de vista</legend>
            <div className="riel flex overflow-x-auto">
              {vistas.map(({ clave, nombre }) => (
                <label key={clave} className="relative shrink-0 grow cursor-pointer lg:grow-0">
                  <input
                    type="radio"
                    name="vista"
                    checked={vista === clave}
                    onChange={() => ver(clave)}
                    className="peer sr-only"
                  />
                  <span className="flex min-h-12 items-center justify-center border-b-2 border-white/25 px-3 text-[0.9375rem] font-semibold text-white/75 transition-colors peer-checked:border-foco peer-checked:text-white peer-focus-visible:outline-3 peer-focus-visible:-outline-offset-3 hover:text-white lg:px-6 lg:text-base">
                    {nombre}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        </div>

        <form
          className="opciones-diseno px-[max(1.25rem,5vw)] pt-8 pb-14 lg:px-10 lg:pt-6 lg:pb-16"
          aria-label="Opciones del diseño"
          onSubmit={(e) => e.preventDefault()}
        >
          <Opciones
            titulo="¿Qué celebras?"
            nombre="evento"
            valor={diseno.evento}
            opciones={claves(eventosDiseno).map((k) => [k, eventosDiseno[k].nombre])}
            alElegir={(v) => elegirEvento(v as EventoDiseno)}
          />

          <fieldset className="mt-8">
            <legend className="flex w-full justify-between font-semibold">
              Color <span className="font-normal text-white/75">{colores[diseno.color].nombre}</span>
            </legend>
            <div className="mt-3 grid grid-cols-5 gap-2">
              {claves(colores).map((k) => (
                <label key={k} className="relative cursor-pointer">
                  <input
                    type="radio"
                    name="color"
                    value={k}
                    checked={diseno.color === k}
                    onChange={() => cambiarDiseno({ color: k as Color })}
                    className="peer sr-only"
                  />
                  <span
                    className="relative block h-14 border-2 border-white/20 transition-[border-color] peer-checked:border-white peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2"
                    style={{ backgroundColor: colores[k].muestra }}
                  >
                    <span className="sr-only">{colores[k].nombre}</span>
                  </span>
                </label>
              ))}
            </div>
            <figure className="mt-3 grid grid-cols-[7.5rem_1fr] items-center gap-4 bg-noche-clara">
              <Image
                key={diseno.color}
                src={foto.src}
                alt={foto.alt}
                sizes="160px"
                quality={60}
                className="h-24 w-full object-cover"
              />
              <figcaption className="pr-3 text-[0.9375rem] leading-snug text-white/85">
                Así se vio en un evento real del salón, en {colores[diseno.color].nombre.toLowerCase()}.
              </figcaption>
            </figure>
          </fieldset>

          <Opciones
            titulo="Sillas"
            nombre="silla"
            valor={diseno.silla}
            opciones={claves(sillas).map((k) => [k, sillas[k].nombre])}
            alElegir={(v) => cambiarDiseno({ silla: v as keyof typeof sillas })}
          />
          <Opciones
            titulo="Centro de mesa"
            nombre="centro"
            valor={diseno.centro}
            opciones={claves(centros).map((k) => [k, centros[k].nombre])}
            alElegir={(v) => cambiarDiseno({ centro: v as keyof typeof centros })}
          />
          <Opciones
            titulo="Iluminación"
            nombre="luz"
            valor={diseno.luz}
            opciones={claves(luces).map((k) => [k, luces[k].nombre])}
            alElegir={(v) => cambiarDiseno({ luz: v as keyof typeof luces })}
          />

          <div className="mt-8">
            <label htmlFor="diseno-invitados" className="flex justify-between font-semibold">
              Invitados <output className="font-normal text-white/75">{diseno.invitados}</output>
            </label>
            <input
              id="diseno-invitados"
              type="range"
              min={INVITADOS.min}
              max={INVITADOS.max}
              step={INVITADOS.paso}
              value={diseno.invitados}
              onChange={(e) => cambiarDiseno({ invitados: Number(e.target.value) })}
              className="deslizador mt-2"
              aria-describedby="ayuda-invitados"
            />
            <p id="ayuda-invitados" className="mt-1 text-[0.9375rem] leading-snug text-white/75">
              El acomodo es ilustrativo. El salón confirma el cupo según tu montaje.
            </p>
          </div>

          <CampoLetras valor={diseno.letras} />

          <fieldset className="mt-8">
            <legend className="font-semibold">Detalles</legend>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {(
                [
                  ["globos", "Arco de globos"],
                  ["lounge", "Sala en el patio"],
                ] as const
              ).map(([k, nombre]) => (
                <label key={k} className="relative cursor-pointer">
                  <input
                    type="checkbox"
                    checked={diseno[k]}
                    onChange={(e) => cambiarDiseno({ [k]: e.target.checked })}
                    className="peer sr-only"
                  />
                  <span className="opcion">
                    <Check aria-hidden="true" className={`size-5 shrink-0 ${diseno[k] ? "" : "opacity-20"}`} />
                    {nombre}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <button type="button" onClick={cotizar} className={clasesBoton("principal", "mt-10 w-full")}>
            Cotizar este diseño
          </button>
          <div className="mt-2 flex flex-wrap justify-between gap-x-5">
            <Accion icono={Camera} onClick={guardar} disabled={estado !== "listo"}>
              Guardar imagen
            </Accion>
            <Accion icono={Link2} onClick={copiar}>
              Copiar enlace
            </Accion>
            {tocado && (
              <Accion icono={RotateCcw} onClick={sugerir}>
                Empezar de nuevo
              </Accion>
            )}
          </div>
          <p role="status" className="min-h-7 font-semibold text-foco">
            {aviso}
          </p>
          <p className="text-[0.9375rem] leading-snug text-white/75">
            Recreación digital hecha a partir de fotos reales, con medidas aproximadas. Al cotizar, pregunta qué
            mobiliario y decoración incluye tu fecha.
          </p>
        </form>
      </div>
    </section>
  );
}

function Opciones({
  titulo,
  nombre,
  valor,
  opciones,
  alElegir,
}: {
  titulo: string;
  nombre: string;
  valor: string;
  opciones: [string, string][];
  alElegir: (valor: string) => void;
}) {
  return (
    <fieldset className="mt-8 first:mt-0">
      <legend className="font-semibold">{titulo}</legend>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {opciones.map(([clave, texto]) => (
          <label key={clave} className="relative cursor-pointer last:odd:col-span-2">
            <input
              type="radio"
              name={nombre}
              value={clave}
              checked={valor === clave}
              onChange={() => alElegir(clave)}
              className="peer sr-only"
            />
            <span className="opcion">{texto}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function CampoLetras({ valor }: { valor: string }) {
  const id = useId();
  return (
    <div className="mt-8">
      <label htmlFor={id} className="font-semibold">
        Letras luminosas
      </label>
      <input
        id={id}
        type="text"
        value={valor}
        maxLength={MAX_LETRAS}
        autoComplete="off"
        autoCapitalize="characters"
        spellCheck={false}
        placeholder="Sin letras"
        aria-describedby={`${id}-ayuda`}
        onChange={(e) => cambiarDiseno({ letras: limpiarLetras(e.target.value) })}
        className="mt-3 block min-h-14 w-full border border-white/35 bg-transparent px-4 font-titulo text-[1.75rem] tracking-[0.06em] text-white placeholder:tracking-normal placeholder:text-white/60 focus:border-white focus:outline-none"
      />
      <p id={`${id}-ayuda`} className="mt-1.5 text-[0.9375rem] text-white/75">
        Iniciales, un nombre corto o tu edad. Hasta {MAX_LETRAS} caracteres.
      </p>
    </div>
  );
}

function Accion({
  icono: Icono,
  children,
  ...props
}: React.ComponentPropsWithoutRef<"button"> & { icono: typeof Camera }) {
  return (
    <button
      type="button"
      className="inline-flex min-h-12 items-center gap-2 font-semibold text-white/90 underline-offset-4 hover:underline disabled:opacity-50"
      {...props}
    >
      <Icono aria-hidden="true" className="size-5" strokeWidth={1.75} />
      {children}
    </button>
  );
}
