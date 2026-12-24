"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { BotonEnlace } from "@/components/boton";
import { type ClaveFoto, fotos } from "@/content/fotos";
import { ABRIR, hayEntrada } from "./eventos-entrada";
import type { Espacio, Estado, VisorDeFotos } from "./fotos-3d";

/** Medidas estimadas a partir de cada foto; solo sirven para la profundidad. */
const escenas: { nombre: string; foto: ClaveFoto; espacio: Omit<Espacio, "aspecto"> }[] = [
  {
    nombre: "Patio",
    foto: "patioNoche",
    espacio: {
      fuga: [0.484, 0.503],
      focal: 0.96,
      piso: 1.6,
      techo: 2.9,
      izquierda: 4.1,
      derecha: 8,
      fondo: 24,
      avance: [0.2, 7.6],
      mirada: [0.42, 0.5],
    },
  },
  {
    nombre: "Salón",
    foto: "salonDorado",
    espacio: {
      fuga: [0.6, 0.4],
      focal: 1,
      piso: 0.95,
      techo: 3.1,
      izquierda: 22,
      derecha: 18,
      fondo: 12,
      avance: [0, 0.45],
      acerca: 0.16,
      mirada: [0.3, 0.64],
    },
  },
  {
    nombre: "Pista",
    foto: "xvVioleta",
    espacio: {
      fuga: [0.5, 0.44],
      focal: 1,
      piso: 1.55,
      techo: 2.4,
      izquierda: 6.6,
      derecha: 6.6,
      fondo: 9.8,
      avance: [0, 0.8],
      acerca: 0.26,
      mirada: [0.45, 0.5],
    },
  },
];

/** Tramos del desplazamiento: dónde empieza cada escena y dónde se disuelve. */
const cortes = [0, 0.38, 0.7, 1];
const TRASLAPE = 0.055;

const limitar = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const suave = (x: number) => x * x * (3 - 2 * x);

function leer(p: number) {
  let escena = 0;
  let mezcla = 0;
  for (let i = 1; i < escenas.length; i++) {
    if (p > cortes[i] + TRASLAPE) escena = i;
    else if (p > cortes[i] - TRASLAPE) {
      escena = i - 1;
      mezcla = (p - cortes[i] + TRASLAPE) / (2 * TRASLAPE);
    }
  }
  const avances = escenas.map((_, i) => {
    const desde = i === 0 ? 0 : cortes[i] - TRASLAPE;
    const hasta = i === escenas.length - 1 ? 1 : cortes[i + 1] + TRASLAPE;
    return limitar((p - desde) / (hasta - desde));
  });
  return { escena, mezcla, avances };
}

/** Portada y recorrido: al deslizar se camina del patio a la pista. */
export function Viaje() {
  const seccion = useRef<HTMLElement>(null);
  const lienzo = useRef<HTMLCanvasElement>(null);
  const paneles = useRef<(HTMLDivElement | null)[]>([]);
  const [activa, setActiva] = useState(0);
  const [listo, setListo] = useState(false);
  const [sinVisor, setSinVisor] = useState(false);

  useEffect(() => {
    const nodo = seccion.current;
    const canvas = lienzo.current;
    if (!nodo || !canvas) return;

    const calma = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const modesto = innerWidth < 768 || (navigator.hardwareConcurrency ?? 8) <= 4;
    const densidad = Math.min(devicePixelRatio, modesto ? 1.75 : 2);
    let visor: VisorDeFotos | undefined;
    let vivo = true;
    let cuadro = 0;
    let enPantalla = true;
    let progreso = -1;
    let anterior = 0;
    let luz = hayEntrada() ? 0 : 1.2;
    let encendiendo = false;
    const puntero: [number, number] = [0, 0];
    const meta: [number, number] = [0, 0];
    let ultima = -1;

    const medir = () => {
      const { top, height } = nodo.getBoundingClientRect();
      return limitar(-top / Math.max(1, height - innerHeight));
    };

    const pintar = (ahora: number) => {
      cuadro = 0;
      if (!vivo) return;
      const dt = Math.min(0.05, (ahora - anterior) / 1000);
      anterior = ahora;
      const destino = medir();
      progreso = progreso < 0 || calma ? destino : progreso + (destino - progreso) * (1 - Math.exp(-dt * 9));
      if (encendiendo) luz = Math.min(1.2, luz + dt / 2.6);
      puntero[0] += (meta[0] - puntero[0]) * (1 - Math.exp(-dt * 4));
      puntero[1] += (meta[1] - puntero[1]) * (1 - Math.exp(-dt * 4));

      const { escena, mezcla, avances } = leer(progreso);
      const estado: Estado = {
        escena,
        mezcla,
        avances: calma ? avances.map(() => 0.2) : avances.map(suave),
        luz,
        puntero: calma ? [0, 0] : puntero,
        tiempo: calma ? 0 : ahora / 1000,
      };
      visor?.pintar(estado);

      paneles.current.forEach((panel, i) => {
        if (!panel) return;
        const entra = i === 0 ? 1 : limitar((progreso - cortes[i]) / 0.07);
        const sale = i === escenas.length - 1 ? 0 : limitar((progreso - cortes[i + 1] + 0.12) / 0.08);
        const o = suave(entra) * (1 - suave(sale));
        panel.style.opacity = o.toFixed(3);
        panel.style.transform = calma ? "" : `translate3d(0,${((1 - suave(entra)) * 48 - suave(sale) * 56).toFixed(1)}px,0)`;
        panel.inert = o < 0.4;
      });
      const visible = mezcla > 0.5 ? escena + 1 : escena;
      if (visible !== ultima) {
        ultima = visible;
        setActiva(visible);
      }
      const quieto = calma && Math.abs(destino - progreso) < 0.0005;
      if (enPantalla && !quieto) pedir();
    };
    const pedir = () => {
      if (!cuadro && vivo) cuadro = requestAnimationFrame(pintar);
    };

    const observador = new IntersectionObserver(([e]) => {
      enPantalla = e.isIntersecting;
      if (enPantalla) pedir();
    });
    observador.observe(nodo);

    const alMover = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      meta[0] = (e.clientX / innerWidth) * 2 - 1;
      meta[1] = (e.clientY / innerHeight) * 2 - 1;
    };
    const alMedir = () => {
      visor?.medir(densidad);
      pedir();
    };
    const alAbrir = () => {
      if (visor?.lista(0)) encendiendo = true;
      else luz = 1.2;
      pedir();
    };
    window.addEventListener("pointermove", alMover, { passive: true });
    window.addEventListener("resize", alMedir);
    window.addEventListener("scroll", pedir, { passive: true });
    window.addEventListener(ABRIR, alAbrir);

    const preparar = async () => {
      const { VisorDeFotos } = await import("./fotos-3d");
      if (!vivo) return;
      const nuevo = await VisorDeFotos.crear(canvas);
      if (!vivo) return nuevo.soltar();
      visor = nuevo;
      visor.medir(densidad);
      const ancho = Math.max(innerWidth, innerHeight * 1.42) * densidad;
      const w = [1080, 1600, 2048, 2560].find((x) => x >= ancho * 0.9) ?? 2560;
      for (const [i, { foto, espacio }] of escenas.entries()) {
        const { src } = fotos[foto];
        // En el teléfono, la primera escena reutiliza la foto de la portada.
        const portada = i === 0 && modesto ? nodo.querySelector("img") : null;
        const imagen = portada ?? new window.Image();
        if (!portada) imagen.src = `/_next/image?url=${encodeURIComponent(src.src)}&w=${modesto ? Math.min(w, 2048) : w}&q=75`;
        await imagen.decode();
        const mapa = await createImageBitmap(imagen);
        if (!vivo) return;
        await visor.cargar(i, { ...espacio, aspecto: src.width / src.height }, mapa);
        if (!vivo) return;
        if (i === 0) {
          setListo(true);
          pedir();
        }
      }
    };
    preparar().catch(() => vivo && setSinVisor(true));
    pedir();

    return () => {
      vivo = false;
      cancelAnimationFrame(cuadro);
      observador.disconnect();
      window.removeEventListener("pointermove", alMover);
      window.removeEventListener("resize", alMedir);
      window.removeEventListener("scroll", pedir);
      window.removeEventListener(ABRIR, alAbrir);
    };
  }, []);

  const ir = useCallback((i: number) => {
    const nodo = seccion.current;
    if (!nodo) return;
    const recorrido = nodo.offsetHeight - innerHeight;
    const p = i === 0 ? 0 : cortes[i] + 0.1;
    window.scrollTo({ top: nodo.offsetTop + recorrido * p, behavior: "smooth" });
  }, []);

  return (
    <section ref={seccion} id="inicio" className="viaje relative bg-noche text-white" aria-label="Recorrido por Real Victoria">
      <div className="sticky top-0 h-svh min-h-[34rem] overflow-hidden">
        {escenas.map(({ foto }, i) =>
          i === 0 || sinVisor ? (
            <Image
              key={foto}
              src={fotos[foto].src}
              alt={fotos[foto].alt}
              fill
              preload={i === 0}
              fetchPriority={i === 0 ? "high" : undefined}
              quality={60}
              sizes="(max-width: 767px) 240vw, 100vw"
              className="object-cover transition-opacity duration-700"
              style={{ opacity: !sinVisor || activa === i ? 1 : 0 }}
            />
          ) : null,
        )}
        <canvas
          ref={lienzo}
          aria-hidden="true"
          className={`absolute inset-0 size-full transition-opacity duration-500 ${listo && !sinVisor ? "" : "opacity-0"}`}
        />
        <div className="viaje-velo absolute inset-0" aria-hidden="true" />

        <div className="contenedor absolute inset-0">
          <Panel guardar={(n) => void (paneles.current[0] = n)} primero className="items-start">
            <h1>
              <span className="block text-enorme">
                Bajo techo
                <br />y a cielo abierto
              </span>
              <span className="mt-5 block font-sans text-guia font-semibold tracking-normal">
                Salón de eventos en Tepic, Nayarit
              </span>
            </h1>
            <p className="mt-2 max-w-[32rem] text-guia text-white/85">
              Recorre el salón como si ya estuvieras aquí, diseña tu evento en 3D y pide tu cotización.
            </p>
            <div className="mt-7 flex w-full flex-col gap-3 min-[460px]:w-auto min-[460px]:flex-row">
              <BotonEnlace href="#disena">Diseñar mi evento</BotonEnlace>
              <BotonEnlace href="#cotizar" variante="contornoClaro">
                Solicitar cotización
              </BotonEnlace>
            </div>
          </Panel>

          <Panel guardar={(n) => void (paneles.current[1] = n)} className="items-start">
            <h2 className="max-w-[13ch] text-enorme">Sube la escalinata</h2>
            <p className="mt-5 max-w-[30rem] text-guia text-white/85">
              Techo alto, columnas claras y un costado completo abierto al patio. Quien cena adentro sigue viendo las luces
              de afuera.
            </p>
          </Panel>

          <Panel guardar={(n) => void (paneles.current[2] = n)} className="items-start lg:items-end lg:pr-36 lg:text-right">
            <h2 className="max-w-[12ch] text-enorme">La pista ya es tuya</h2>
            <p className="mt-5 max-w-[30rem] text-guia text-white/85">
              El centro queda libre para bailar y el muro del fondo se viste con tu decoración.
            </p>
            <BotonEnlace href="#disena" className="mt-7">
              Diseñar mi evento
            </BotonEnlace>
          </Panel>
        </div>

        <nav
          aria-label="Lugares del recorrido"
          className="viaje-lugares absolute top-1/2 right-[max(1.25rem,2.2vw)] hidden -translate-y-1/2 lg:block"
        >
          <ul className="grid gap-1">
            {escenas.map(({ nombre }, i) => (
              <li key={nombre}>
                <button
                  type="button"
                  onClick={() => ir(i)}
                  aria-current={activa === i ? "true" : undefined}
                  className="group flex min-h-11 w-full items-center justify-end gap-3 font-medium text-white/60 transition-colors hover:text-white aria-[current]:text-white"
                >
                  {nombre}
                  <span className="h-px w-5 bg-current transition-[width] duration-500 ease-salida group-aria-[current]:w-11" />
                </button>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  );
}

function Panel({
  guardar,
  primero = false,
  className = "",
  children,
}: {
  guardar: (nodo: HTMLDivElement | null) => void;
  primero?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      ref={guardar}
      className={`viaje-panel absolute bottom-[max(2.25rem,7svh)] flex flex-col ${className}`}
      style={primero ? undefined : { opacity: 0 }}
    >
      {children}
    </div>
  );
}
