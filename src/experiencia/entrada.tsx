"use client";

import { useEffect, useRef } from "react";
import "./entrada.css";
import { ABRIR, terminarEntrada } from "./eventos-entrada";

const ESCUDO =
  "M190 187H527L585 241C566 268 553 300 553 345C553 400 566 450 563 510C560 585 500 620 440 650C400 668 375 684 358 699C341 684 316 668 276 650C216 620 156 585 153 510C150 450 164 400 164 345C164 300 151 268 132 241Z";

/**
 * Corre antes del primer pintado. La entrada sale una vez por sesión, solo al
 * llegar al inicio y nunca si la persona pidió menos movimiento. El
 * temporizador la retira aunque el resto del JavaScript no cargue.
 */
const decidir = `(function(){var d=document.documentElement;try{if(sessionStorage.getItem("rv-entrada")||(location.hash&&location.hash!=="#inicio")||location.search.indexOf("d=")>-1||matchMedia("(prefers-reduced-motion: reduce)").matches)return;sessionStorage.setItem("rv-entrada","1")}catch(e){return}d.classList.add("con-entrada");setTimeout(function(){d.classList.remove("con-entrada")},7000)})()`;

/** Guirnaldas como las del patio, en porcentaje de la pantalla. */
const guirnaldas = [
  { x0: -4, y0: 7, x1: 104, y1: 13, caida: 11, focos: 17 },
  { x0: -4, y0: 19, x1: 104, y1: 3, caida: 15, focos: 15 },
];

const focos = guirnaldas.flatMap(({ x0, y0, x1, y1, caida, focos }) =>
  Array.from({ length: focos }, (_, i) => {
    const t = (i + 0.5) / focos;
    return { x: x0 + (x1 - x0) * t, y: y0 + (y1 - y0) * t + caida * 4 * t * (1 - t) };
  }),
);

export function Entrada() {
  const puerta = useRef<SVGPathElement>(null);

  useEffect(() => {
    const raiz = document.documentElement;
    if (!raiz.classList.contains("con-entrada")) return;
    window.scrollTo(0, 0);

    const animacion = puerta.current?.getAnimations()[0];
    const espera = Number(animacion?.effect?.getTiming().delay ?? 0) - Number(animacion?.currentTime ?? 0);
    const abrir = window.setTimeout(() => window.dispatchEvent(new Event(ABRIR)), Math.max(0, espera - 150));
    animacion?.finished.then(terminarEntrada, () => {});

    const saltar = (evento: Event) => {
      if (evento instanceof KeyboardEvent && !["Escape", "Enter", " "].includes(evento.key)) return;
      evento.preventDefault();
      terminarEntrada();
    };
    const alRetirar = new MutationObserver(() => {
      if (!raiz.classList.contains("con-entrada")) terminarEntrada();
    });
    alRetirar.observe(raiz, { attributes: true, attributeFilter: ["class"] });
    window.addEventListener("keydown", saltar);
    return () => {
      window.clearTimeout(abrir);
      window.removeEventListener("keydown", saltar);
      alRetirar.disconnect();
    };
  }, []);

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: decidir }} />
      <div className="entrada" onClick={terminarEntrada}>
        <div className="entrada-centro" aria-hidden="true">
          <svg viewBox="70.7 17.3 575.7 683" className="entrada-puerta">
            <path className="entrada-tapa" d={ESCUDO} />
            <path ref={puerta} fillRule="evenodd" d={`M-9000-9000H9000V9000H-9000Z${ESCUDO}`} />
          </svg>
        </div>
        <svg className="entrada-guirnalda" aria-hidden="true">
          {focos.map(({ x, y }, i) => (
            <circle key={i} cx={`${x.toFixed(2)}%`} cy={`${y.toFixed(2)}%`} r="2.6" style={{ "--i": i % 17 } as React.CSSProperties} />
          ))}
        </svg>
        <div className="entrada-centro" style={{ position: "absolute" }} aria-hidden="true">
          <div className="entrada-arte">
            <svg viewBox="70.7 17.3 575.7 683" className="entrada-campo">
              <path d={ESCUDO} fill="#a81b22" />
            </svg>
            <svg viewBox="70.7 17.3 575.7 683" className="entrada-borde">
              <path d={ESCUDO} pathLength="1" />
            </svg>
            <div className="entrada-pieza entrada-letras" />
            <div className="entrada-pieza entrada-grifo" />
            <div className="entrada-pieza entrada-cinta" />
            <div className="entrada-pieza entrada-corona" />
            <svg viewBox="70.7 17.3 575.7 683" className="entrada-brillo">
              <defs>
                <clipPath id="entrada-recorte">
                  <path d={ESCUDO} />
                </clipPath>
                <linearGradient id="entrada-luz">
                  <stop offset="0" stopColor="#fff" stopOpacity="0" />
                  <stop offset="0.5" stopColor="#ffe9c9" stopOpacity="0.75" />
                  <stop offset="1" stopColor="#fff" stopOpacity="0" />
                </linearGradient>
              </defs>
              <g clipPath="url(#entrada-recorte)">
                <rect x="70" y="0" width="150" height="720" fill="url(#entrada-luz)" />
              </g>
            </svg>
          </div>
        </div>
        <p className="entrada-nombre" aria-hidden="true">
          {[..."Real Victoria"].map((letra, i) => (
            <span key={i} style={{ "--i": i } as React.CSSProperties}>
              {letra}
            </span>
          ))}
        </p>
        <button type="button" className="entrada-saltar">
          Saltar entrada
        </button>
      </div>
    </>
  );
}
