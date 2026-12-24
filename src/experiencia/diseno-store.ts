"use client";

import { useSyncExternalStore } from "react";
import { codificar, descifrar, type Diseno, type EventoDiseno, sugeridos } from "@/lib/diseno";

type Pedido = {
  /** Cambia cada vez que se manda un diseño a la cotización. */
  numero: number;
  codigo: string;
  imagen: string | null;
};

type Estado = {
  diseno: Diseno;
  /** La persona ya eligió algo: cambiar de evento no debe borrárselo. */
  tocado: boolean;
  /** Llegó por un enlace compartido. */
  compartido: boolean;
  pedido: Pedido | null;
};

const CLAVE = "rv-diseno";
const inicial: Estado = { diseno: sugeridos.xv, tocado: false, compartido: false, pedido: null };
let estado = inicial;
let leido = false;
const oyentes = new Set<() => void>();

let enlaceLeido: string | null = null;

/** Aplica el diseño de la dirección (`?d=`) si todavía no se había leído. */
function conEnlace(previo: Estado): Estado {
  const codigo = new URLSearchParams(window.location.search).get("d");
  if (codigo === enlaceLeido) return previo;
  enlaceLeido = codigo;
  const diseno = descifrar(codigo);
  if (!diseno) return previo;
  // Los botones del sitio llevan `#disena` y proponen un evento: no borran lo ya elegido.
  if (window.location.hash)
    return { ...previo, compartido: false, diseno: previo.tocado ? { ...previo.diseno, evento: diseno.evento } : diseno };
  return { ...previo, diseno, tocado: true, compartido: true };
}

/** Retoma lo último que se diseñó en la visita; un enlace compartido manda sobre eso. */
function leer() {
  leido = true;
  try {
    const guardado = descifrar(sessionStorage.getItem(CLAVE));
    if (guardado) estado = { ...estado, diseno: guardado, tocado: true };
  } catch {}
  estado = conEnlace(estado);
}

function publicar(nuevo: Estado) {
  estado = nuevo;
  try {
    if (estado.tocado) sessionStorage.setItem(CLAVE, codificar(estado.diseno));
  } catch {}
  for (const avisar of oyentes) avisar();
}

const suscribir = (avisar: () => void) => {
  oyentes.add(avisar);
  return () => {
    oyentes.delete(avisar);
  };
};

const actual = () => {
  if (!leido) leer();
  return estado;
};

/** Al llegar desde otra página del sitio, la dirección cambia sin volver a cargar. */
export function abrirEnlace() {
  const nuevo = conEnlace(actual());
  if (nuevo !== estado) publicar(nuevo);
}

export const useDiseno = () => useSyncExternalStore(suscribir, actual, () => inicial);

export const cambiarDiseno = (cambios: Partial<Diseno>) => {
  const { diseno } = actual();
  publicar({ ...estado, diseno: { ...diseno, ...cambios }, tocado: true });
};

export const elegirEvento = (evento: EventoDiseno) => {
  const { diseno, tocado } = actual();
  publicar({ ...estado, diseno: tocado ? { ...diseno, evento } : sugeridos[evento] });
};

export const sugerir = () => publicar({ ...actual(), diseno: sugeridos[estado.diseno.evento], tocado: false });

export const pedirCotizacion = (imagen: string | null) => {
  const { diseno, pedido } = actual();
  publicar({ ...estado, tocado: true, pedido: { numero: (pedido?.numero ?? 0) + 1, codigo: codificar(diseno), imagen } });
};
