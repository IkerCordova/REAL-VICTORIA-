import type { Metadata } from "next";
import { Encabezado } from "@/components/encabezado";
import { Pie } from "@/components/pie";
import { negocio } from "@/content/negocio";

export const metadata: Metadata = {
  title: "Aviso de privacidad",
  description: "Cómo usa Real Victoria los datos que compartes al pedir una cotización.",
  alternates: { canonical: "/aviso-de-privacidad" },
};

/** Texto base. Requiere revisión legal y la razón social del cliente antes de publicarse. */
export default function AvisoDePrivacidad() {
  const { nombre, direccion, telefono } = negocio;
  return (
    <>
      <Encabezado />
      <main id="contenido" className="contenedor pt-36 pb-24 md:pt-44">
        <h1 className="text-grande">Aviso de privacidad</h1>
        <div className="mt-10 grid max-w-[44rem] gap-8 text-guia [&_h2]:mb-2 [&_h2]:text-medio">
          <section>
            <h2>Quién usa tus datos</h2>
            <p>
              {nombre}, con domicilio en {direccion.calle}, {direccion.colonia}, C.P. {direccion.codigoPostal},{" "}
              {direccion.ciudad}, {direccion.estado}, es responsable de los datos personales que compartes en este
              sitio.
            </p>
          </section>
          <section>
            <h2>Qué datos pedimos</h2>
            <p>
              Tu nombre, tu número de WhatsApp y, si quieres, tu correo. También los datos de tu evento: tipo, fecha,
              número de invitados y comentarios. Si armaste un diseño en 3D, también se incluye. No pedimos datos sensibles ni bancarios.
            </p>
          </section>
          <section>
            <h2>Para qué los usamos</h2>
            <p>
              Para responder tu solicitud, preparar tu cotización y dar seguimiento a tu evento. No los usamos para
              publicidad ni los vendemos.
            </p>
          </section>
          <section>
            <h2>Con quién se comparten</h2>
            <p>
              Si nos escribes por WhatsApp, tu mensaje pasa por ese servicio y se rige también por sus condiciones. El
              mapa de este sitio lo proporciona Google.
            </p>
          </section>
          <section>
            <h2>Tus derechos</h2>
            <p>
              Puedes pedir acceso a tus datos, corregirlos, cancelarlos u oponerte a su uso. Escríbenos por WhatsApp al{" "}
              {telefono.visible} e indica tu nombre y qué necesitas.
            </p>
          </section>
          <section>
            <h2>Cambios a este aviso</h2>
            <p>Si este aviso cambia, publicaremos la nueva versión en esta página.</p>
          </section>
        </div>
      </main>
      <Pie />
    </>
  );
}
