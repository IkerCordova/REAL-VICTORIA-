"use client";

import { ChevronDown, LoaderCircle } from "lucide-react";
import Link from "next/link";
import { type ChangeEvent, type FormEvent, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { tiposDeEvento } from "@/content/eventos";
import { negocio } from "@/content/negocio";
import {
  type Cotizacion,
  cotizacionVacia,
  type Errores,
  hoyEnTepic,
  limites,
  redactarMensaje,
  validar,
} from "@/lib/cotizacion";
import { colores, descifrar, describir, eventosDiseno } from "@/lib/diseno";
import { enlaceWhatsApp } from "@/lib/whatsapp";
import { useDiseno } from "@/experiencia/diseno-store";
import { clasesBoton } from "./boton";
import { IconoWhatsApp } from "./iconos";
import { registrar } from "./medicion";

type Estado =
  | { tipo: "editando" }
  | { tipo: "enviando" }
  | { tipo: "recibida"; enlace: string }
  | { tipo: "whatsapp"; enlace: string }
  | { tipo: "fallo"; enlace: string };

const orden: (keyof Cotizacion)[] = ["nombre", "whatsapp", "correo", "tipo", "fecha", "invitados", "comentarios"];

const sinSuscripcion = () => () => {};

/**
 * `conServidor`: hay webhook o correo configurado y la solicitud viaja por la
 * API. Si no, se entrega por WhatsApp y la pantalla lo dice tal cual.
 */
export function FormularioCotizacion({
  tipoInicial = "",
  conServidor,
}: {
  tipoInicial?: string;
  conServidor: boolean;
}) {
  const [datos, setDatos] = useState<Cotizacion>({ ...cotizacionVacia, tipo: tipoInicial });
  const [errores, setErrores] = useState<Errores>({});
  const [estado, setEstado] = useState<Estado>({ tipo: "editando" });
  const formulario = useRef<HTMLFormElement>(null);
  const aviso = useRef<HTMLDivElement>(null);
  const trampa = useRef<HTMLInputElement>(null);
  const abiertoEn = useRef(0);
  // «Cotizar este diseño» llena el evento y los invitados, y adjunta el diseño.
  const { pedido } = useDiseno();
  const [atendido, setAtendido] = useState(0);
  if (pedido && pedido.numero !== atendido) {
    const nuevo = descifrar(pedido.codigo);
    setAtendido(pedido.numero);
    setEstado({ tipo: "editando" });
    setErrores({});
    if (nuevo)
      setDatos({ ...datos, diseno: pedido.codigo, tipo: eventosDiseno[nuevo.evento].tipo, invitados: String(nuevo.invitados) });
  }
  const diseno = descifrar(datos.diseno);
  // La fecha mínima depende del día en que se visita, no del día en que se publicó.
  const hoy = useSyncExternalStore(
    sinSuscripcion,
    () => hoyEnTepic(),
    () => undefined,
  );

  useEffect(() => {
    abiertoEn.current = Date.now();
  }, []);

  useEffect(() => {
    if (estado.tipo === "recibida" || estado.tipo === "whatsapp" || estado.tipo === "fallo") aviso.current?.focus();
  }, [estado]);

  const cambiar = (evento: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = evento.target;
    const valor = evento.target instanceof HTMLInputElement && evento.target.type === "checkbox" ? evento.target.checked : value;
    const nuevos = { ...datos, [name]: valor } as Cotizacion;
    setDatos(nuevos);
    // Una vez señalado un error, se corrige en cuanto el dato es válido.
    const campo = name === "sinFecha" ? "fecha" : (name as keyof Cotizacion);
    if (errores[campo]) setErrores({ ...errores, [campo]: validar(nuevos)[campo] });
  };

  const enviar = async (evento: FormEvent) => {
    evento.preventDefault();
    if (estado.tipo === "enviando") return;

    const encontrados = validar(datos);
    setErrores(encontrados);
    const primero = orden.find((campo) => encontrados[campo]);
    if (primero) {
      formulario.current?.querySelector<HTMLElement>(`[name="${primero}"]`)?.focus();
      return;
    }

    const enlace = enlaceWhatsApp(redactarMensaje(datos));

    if (!conServidor) {
      window.open(enlace, "_blank", "noopener,noreferrer");
      registrar("cotizacion", { via: "whatsapp", tipo: datos.tipo });
      setEstado({ tipo: "whatsapp", enlace });
      return;
    }

    setEstado({ tipo: "enviando" });
    try {
      const respuesta = await fetch("/api/cotizacion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...datos,
          sitio: trampa.current?.value ?? "",
          segundos: Math.round((Date.now() - abiertoEn.current) / 1000),
        }),
        signal: AbortSignal.timeout(15000),
      });
      const cuerpo = (await respuesta.json().catch(() => null)) as { codigo?: string; errores?: Errores } | null;
      if (respuesta.ok) {
        registrar("cotizacion", { via: "servidor", tipo: datos.tipo });
        setEstado({ tipo: "recibida", enlace });
      } else if (cuerpo?.codigo === "validacion" && cuerpo.errores) {
        setErrores(cuerpo.errores);
        setEstado({ tipo: "editando" });
      } else {
        setEstado({ tipo: "fallo", enlace });
      }
    } catch {
      setEstado({ tipo: "fallo", enlace });
    }
  };

  if (estado.tipo === "recibida" || estado.tipo === "whatsapp") {
    const recibida = estado.tipo === "recibida";
    return (
      <div ref={aviso} tabIndex={-1} role="status" className="bg-white p-6 outline-none md:p-10">
        <h3 className="text-medio">
          {recibida ? `Gracias, ${datos.nombre.trim().split(/\s+/)[0]}. Recibimos tu solicitud` : "Falta un paso: pulsa enviar en WhatsApp"}
        </h3>
        <p className="mt-3 max-w-[34rem] text-guia text-pizarra">
          {recibida
            ? "El salón te responderá al WhatsApp que nos dejaste. Si tienes prisa, puedes escribirle ahora mismo."
            : "Abrimos una conversación con el salón y tu solicitud ya escrita. Llega hasta que tú la envías."}
        </p>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <a
            href={estado.enlace}
            target="_blank"
            rel="noopener noreferrer"
            data-origen={recibida ? "formulario-recibido" : "formulario-reabrir"}
            className={clasesBoton("whatsapp")}
          >
            <IconoWhatsApp />
            {recibida ? "Escribir por WhatsApp" : "Abrir WhatsApp otra vez"}
          </a>
          <button
            type="button"
            className={clasesBoton("contorno")}
            onClick={() => {
              if (recibida) setDatos({ ...cotizacionVacia, tipo: tipoInicial });
              setEstado({ tipo: "editando" });
            }}
          >
            {recibida ? "Hacer otra solicitud" : "Corregir mis datos"}
          </button>
        </div>
      </div>
    );
  }

  const enviando = estado.tipo === "enviando";
  const propsCampo = (campo: keyof Cotizacion, ayuda?: string) => ({
    id: `cotizacion-${campo}`,
    name: campo,
    onChange: cambiar,
    "aria-invalid": Boolean(errores[campo]),
    "aria-describedby": [ayuda, errores[campo] && `error-${campo}`].filter(Boolean).join(" ") || undefined,
  });

  return (
    <form ref={formulario} onSubmit={enviar} noValidate className="bg-white p-5 sm:p-8 md:p-10">
      {diseno && (
        <div className="mb-7 grid gap-x-5 bg-noche text-white sm:grid-cols-[13rem_1fr]">
          {pedido?.imagen ? (
            // eslint-disable-next-line @next/next/no-img-element -- captura hecha en este navegador
            <img src={pedido.imagen} alt="Tu diseño del salón en 3D" className="aspect-8/5 size-full object-cover" />
          ) : (
            <span aria-hidden="true" className="min-h-16" style={{ backgroundColor: colores[diseno.color].muestra }} />
          )}
          <div className="p-4 sm:pl-0">
            <p className="font-titulo text-[1.5rem] leading-tight">Tu diseño va incluido</p>
            <p className="mt-1.5 text-[0.9375rem] leading-snug text-white/85 first-letter:uppercase">{describir(diseno)}.</p>
            <div className="mt-1 flex gap-6">
              <a href="#disena" className="enlace inline-flex min-h-11 items-center font-semibold">
                Cambiarlo
              </a>
              <button
                type="button"
                onClick={() => setDatos({ ...datos, diseno: "" })}
                className="enlace min-h-11 font-semibold"
              >
                Quitarlo
              </button>
            </div>
          </div>
        </div>
      )}
      {errores.diseno && <p className="mb-5 font-medium text-carmin">{errores.diseno}</p>}
      <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
        <Campo nombre="nombre" etiqueta="Nombre" error={errores.nombre}>
          <input
            {...propsCampo("nombre")}
            type="text"
            autoComplete="name"
            required
            maxLength={limites.nombre}
            value={datos.nombre}
            className="campo"
          />
        </Campo>

        <Campo nombre="whatsapp" etiqueta="WhatsApp" error={errores.whatsapp}>
          <input
            {...propsCampo("whatsapp")}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            required
            maxLength={20}
            placeholder="10 dígitos"
            value={datos.whatsapp}
            className="campo"
          />
        </Campo>

        <Campo nombre="tipo" etiqueta="Tipo de evento" error={errores.tipo}>
          <div className="relative">
            <select {...propsCampo("tipo")} required value={datos.tipo} className="campo pr-11">
              <option value="" disabled>
                Elige una opción
              </option>
              {tiposDeEvento.map((tipo) => (
                <option key={tipo}>{tipo}</option>
              ))}
            </select>
            <ChevronDown
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 right-3 size-5 -translate-y-1/2"
            />
          </div>
        </Campo>

        <Campo nombre="invitados" etiqueta="Invitados aproximados" error={errores.invitados}>
          <input
            {...propsCampo("invitados")}
            type="text"
            inputMode="numeric"
            required
            maxLength={5}
            placeholder="Por ejemplo, 120"
            value={datos.invitados}
            className="campo"
          />
        </Campo>

        <div className="sm:col-span-2">
          <Campo nombre="fecha" etiqueta="Fecha estimada" error={errores.fecha}>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
              <input
                {...propsCampo("fecha")}
                type="date"
                required={!datos.sinFecha}
                min={hoy}
                disabled={datos.sinFecha}
                value={datos.sinFecha ? "" : datos.fecha}
                className="campo sm:max-w-[calc(50%-0.75rem)]"
              />
              <label className="flex min-h-11 cursor-pointer items-center gap-3">
                <input
                  type="checkbox"
                  name="sinFecha"
                  checked={datos.sinFecha}
                  onChange={cambiar}
                  className="size-5 accent-carmin"
                />
                Aún no tengo fecha
              </label>
            </div>
          </Campo>
        </div>

        <Campo nombre="correo" etiqueta="Correo" opcional error={errores.correo} className="sm:col-span-2">
          <input
            {...propsCampo("correo")}
            type="email"
            autoComplete="email"
            maxLength={limites.correo}
            value={datos.correo}
            className="campo"
          />
        </Campo>

        <Campo nombre="comentarios" etiqueta="Comentarios" opcional error={errores.comentarios} className="sm:col-span-2">
          <textarea
            {...propsCampo("comentarios")}
            rows={3}
            maxLength={limites.comentarios}
            placeholder="Horario, colores, música o cualquier duda"
            value={datos.comentarios}
            className="campo resize-y"
          />
        </Campo>

        <div className="absolute -left-[200vw]" aria-hidden="true">
          <label htmlFor="cotizacion-sitio">No llenes este campo</label>
          <input ref={trampa} id="cotizacion-sitio" name="sitio" type="text" tabIndex={-1} autoComplete="off" />
        </div>
      </div>

      {estado.tipo === "fallo" && (
        <div ref={aviso} tabIndex={-1} role="alert" className="mt-6 border border-carmin p-4 outline-none">
          <p className="font-semibold text-carmin">No pudimos enviar tu solicitud</p>
          <p className="mt-1">
            Tus datos siguen aquí. Inténtalo de nuevo o{" "}
            <a
              href={estado.enlace}
              target="_blank"
              rel="noopener noreferrer"
              data-origen="formulario-fallo"
              className="enlace font-semibold"
            >
              mándala por WhatsApp
            </a>
            .
          </p>
        </div>
      )}

      <div className="mt-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
        <button type="submit" disabled={enviando} className={clasesBoton("principal", "w-full sm:w-auto sm:shrink-0")}>
          {enviando ? (
            <>
              <LoaderCircle aria-hidden="true" className="size-5 animate-spin" />
              Enviando
            </>
          ) : conServidor ? (
            "Enviar solicitud"
          ) : (
            <>
              <IconoWhatsApp />
              Enviar por WhatsApp
            </>
          )}
        </button>
        <p className="text-[0.9375rem] leading-snug text-pizarra">
          {!conServidor && "Se abrirá WhatsApp con tu solicitud escrita. "}
          Consulta el{" "}
          <Link href="/aviso-de-privacidad" className="enlace text-tinto">
            aviso de privacidad
          </Link>
          .
        </p>
      </div>
      <noscript>
        <p className="mt-5">
          Este formulario necesita JavaScript. También puedes escribir al WhatsApp {negocio.telefono.visible}.
        </p>
      </noscript>
    </form>
  );
}

function Campo({
  nombre,
  etiqueta,
  opcional = false,
  error,
  className = "",
  children,
}: {
  nombre: keyof Cotizacion;
  etiqueta: string;
  opcional?: boolean;
  error?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={className}>
      <label htmlFor={`cotizacion-${nombre}`} className="mb-1.5 block font-semibold">
        {etiqueta}
        {opcional && <span className="font-normal text-pizarra"> (opcional)</span>}
      </label>
      {children}
      {error && (
        <p id={`error-${nombre}`} className="mt-1.5 text-[0.9375rem] font-medium text-carmin">
          {error}
        </p>
      )}
    </div>
  );
}
