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

/** El enlace manda; si no hay, se retoma lo último que se diseñó en la visita. */
function leer() {
  leido = true;
  const enlace = descifrar(new URLSearchParams(window.location.search).get("d"));
  if (enlace) {
    estado = { ...estado, diseno: enlace, tocado: true, compartido: true };
    return;
  }
  try {
    const guardado = descifrar(sessionStorage.getItem(CLAVE));
    if (guardado) estado = { ...estado, diseno: guardado, tocado: true };
  } catch {}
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
