import { type Cotizacion, cotizacionVacia, validar } from "@/lib/cotizacion";
import { entregar, hayCanalDeEntrega } from "@/lib/entrega";

const MAXIMO_BYTES = 8_000;
const SEGUNDOS_MINIMOS = 3;
const VENTANA_MS = 10 * 60 * 1000;
const MAXIMO_POR_VENTANA = 5;

/** En memoria: suficiente contra envíos repetidos, se reinicia con el servidor. */
const intentos = new Map<string, number[]>();

function excedeLimite(ip: string, ahora = Date.now()) {
  const recientes = (intentos.get(ip) ?? []).filter((momento) => ahora - momento < VENTANA_MS);
  recientes.push(ahora);
  intentos.set(ip, recientes);
  if (intentos.size > 5_000) {
    for (const [clave, momentos] of intentos)
      if (momentos.every((momento) => ahora - momento >= VENTANA_MS)) intentos.delete(clave);
  }
  return recientes.length > MAXIMO_POR_VENTANA;
}

const responder = (estado: number, cuerpo: Record<string, unknown>) =>
  Response.json(cuerpo, { status: estado, headers: { "Cache-Control": "no-store" } });

function leerCampos(entrada: Record<string, unknown>): Cotizacion {
  const texto = (campo: keyof Cotizacion) => (typeof entrada[campo] === "string" ? (entrada[campo] as string) : "");
  return {
    ...cotizacionVacia,
    nombre: texto("nombre"),
    whatsapp: texto("whatsapp"),
    correo: texto("correo"),
    tipo: texto("tipo"),
    fecha: texto("fecha"),
    sinFecha: entrada.sinFecha === true,
    invitados: texto("invitados"),
    comentarios: texto("comentarios"),
    diseno: texto("diseno"),
  };
}

export async function POST(peticion: Request) {
  const origen = peticion.headers.get("origin");
  const anfitrion = peticion.headers.get("x-forwarded-host") ?? peticion.headers.get("host");
  if (origen && URL.parse(origen)?.host !== anfitrion) return responder(403, { codigo: "origen" });

  if (!hayCanalDeEntrega()) return responder(503, { codigo: "sin-canal" });

  const crudo = await peticion.text();
  if (new TextEncoder().encode(crudo).length > MAXIMO_BYTES) return responder(413, { codigo: "tamano" });

  let entrada: Record<string, unknown>;
  try {
    const json: unknown = JSON.parse(crudo);
    if (typeof json !== "object" || json === null || Array.isArray(json)) throw new Error();
    entrada = json as Record<string, unknown>;
  } catch {
    return responder(400, { codigo: "formato" });
  }

  // Campo trampa: las personas no lo ven, muchos robots lo llenan.
  const esTrampa = typeof entrada.sitio === "string" && entrada.sitio !== "";
  const segundos = typeof entrada.segundos === "number" ? entrada.segundos : 0;
  if (esTrampa || segundos < SEGUNDOS_MINIMOS) return responder(422, { codigo: "spam" });

  const datos = leerCampos(entrada);
  const errores = validar(datos);
  if (Object.keys(errores).length > 0) return responder(422, { codigo: "validacion", errores });

  const ip = peticion.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "desconocida";
  if (excedeLimite(ip)) return responder(429, { codigo: "limite" });

  if (!(await entregar(datos))) return responder(502, { codigo: "entrega" });
  return responder(200, { codigo: "recibida" });
}
