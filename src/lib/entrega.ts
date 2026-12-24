import "server-only";
import { urlSitio } from "@/content/negocio";
import { type Cotizacion, normalizarTelefono, redactarMensaje } from "./cotizacion";
import { descifrar, describir, enlaceDiseno } from "./diseno";

/**
 * Canales para recibir prospectos en el servidor. Ambos son opcionales: sin
 * ninguno, el formulario entrega la solicitud por WhatsApp.
 */
const webhook = () => process.env.COTIZACIONES_WEBHOOK_URL;
const correo = () => {
  const { RESEND_API_KEY: clave, COTIZACIONES_CORREO_DESTINO: para, COTIZACIONES_CORREO_REMITENTE: de } = process.env;
  return clave && para && de ? { clave, para, de } : null;
};

export const hayCanalDeEntrega = () => Boolean(webhook() || correo());

async function enviar(url: string, cuerpo: unknown, cabeceras: Record<string, string> = {}) {
  const respuesta = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...cabeceras },
    body: JSON.stringify(cuerpo),
    signal: AbortSignal.timeout(8000),
  });
  if (!respuesta.ok) throw new Error(`Respuesta ${respuesta.status}`);
}

/** Devuelve `true` si al menos un canal aceptó la solicitud. */
export async function entregar(datos: Cotizacion) {
  const envios: Promise<void>[] = [];
  const diseno = descifrar(datos.diseno);
  const urlWebhook = webhook();
  const configCorreo = correo();

  if (urlWebhook) {
    envios.push(
      enviar(urlWebhook, {
        ...datos,
        whatsapp: normalizarTelefono(datos.whatsapp),
        invitados: Number(datos.invitados),
        diseno: diseno ? { texto: describir(diseno), enlace: enlaceDiseno(urlSitio, diseno) } : null,
        recibido: new Date().toISOString(),
        origen: "sitio-web",
      }),
    );
  }

  if (configCorreo) {
    envios.push(
      enviar(
        "https://api.resend.com/emails",
        {
          from: configCorreo.de,
          to: [configCorreo.para],
          subject: `Cotización: ${datos.tipo}, ${datos.nombre.trim().replace(/[\r\n]+/g, " ")}`,
          text: redactarMensaje(datos),
          ...(datos.correo.trim() ? { reply_to: datos.correo.trim() } : {}),
        },
        { Authorization: `Bearer ${configCorreo.clave}` },
      ),
    );
  }

  const resultados = await Promise.allSettled(envios);
  for (const resultado of resultados) {
    // Sin datos personales en el registro.
    if (resultado.status === "rejected") console.error("[cotizacion] Falló un canal:", resultado.reason);
  }
  return resultados.some((resultado) => resultado.status === "fulfilled");
}
