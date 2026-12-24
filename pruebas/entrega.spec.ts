import { createServer, type Server } from "node:http";
import { expect, test } from "@playwright/test";

/**
 * Recorre el envío por servidor contra un webhook local. Solo corre si el
 * sitio se compiló y arrancó con:
 * COTIZACIONES_WEBHOOK_URL=http://127.0.0.1:4555/ PRUEBA_ENTREGA=1
 */
test.skip(!process.env.PRUEBA_ENTREGA, "Requiere un canal de entrega configurado");
test.describe.configure({ mode: "serial" });

const recibidas: Record<string, unknown>[] = [];
let estado = 200;
let servidor: Server;

test.beforeAll(async ({}, info) => {
  test.skip(info.project.name !== "iphone", "Un solo dispositivo: comparten el webhook");
  servidor = createServer((peticion, respuesta) => {
    let cuerpo = "";
    peticion.on("data", (parte) => (cuerpo += parte));
    peticion.on("end", () => {
      recibidas.push(JSON.parse(cuerpo));
      respuesta.writeHead(estado).end();
    });
  });
  await new Promise<void>((listo) => servidor.listen(4555, "127.0.0.1", listo));
});
test.afterAll(() => servidor?.close());

const valida = {
  nombre: "Ana Prueba",
  whatsapp: "311 000 0000",
  correo: "",
  tipo: "Boda",
  fecha: "2030-05-18",
  sinFecha: false,
  invitados: "120",
  comentarios: "",
  sitio: "",
  segundos: 20,
  diseno: "boda~vino~blanca~base~azul~120~0~1~A&L",
};
const desde = (ip: string) => ({ "x-forwarded-for": ip });

test("el formulario confirma solo cuando el servidor recibió la solicitud", async ({ page }) => {
  await page.goto("/bodas");
  await page.getByLabel("Nombre").fill("Ana Prueba");
  await page.getByLabel("WhatsApp", { exact: true }).fill("3110000000");
  await page.getByLabel("Invitados aproximados").fill("120");
  await page.getByLabel("Aún no tengo fecha").check();
  await page.waitForTimeout(3000);

  estado = 500;
  await page.getByRole("button", { name: "Enviar solicitud" }).click();
  await expect(page.getByText("No pudimos enviar tu solicitud")).toBeVisible();
  await expect(page.getByRole("link", { name: "mándala por WhatsApp" })).toHaveAttribute("href", /wa\.me\/523114131984/);
  await expect(page.getByLabel("Nombre")).toHaveValue("Ana Prueba");

  estado = 200;
  recibidas.length = 0;
  await page.getByRole("button", { name: "Enviar solicitud" }).click();
  await expect(page.getByRole("heading", { name: "Gracias, Ana. Recibimos tu solicitud" })).toBeVisible();
  expect(recibidas).toHaveLength(1);
  expect(recibidas[0]).toMatchObject({ nombre: "Ana Prueba", tipo: "Boda", invitados: 120, sinFecha: true });
  expect(recibidas[0]).not.toHaveProperty("sitio");
});

test("filtra spam, datos inválidos y otros orígenes", async ({ request }) => {
  recibidas.length = 0;
  const enviar = (data: unknown, headers = {}) => request.post("/api/cotizacion", { data, headers });
  expect((await enviar({ ...valida, sitio: "http://spam.example" }, desde("10.0.0.1"))).status()).toBe(422);
  expect((await enviar({ ...valida, segundos: 1 }, desde("10.0.0.2"))).status()).toBe(422);
  const invalida = await enviar({ ...valida, whatsapp: "123", tipo: "Inventado" }, desde("10.0.0.3"));
  expect(invalida.status()).toBe(422);
  expect(Object.keys((await invalida.json()).errores).sort()).toEqual(["tipo", "whatsapp"]);
  const disenoFalso = await enviar({ ...valida, diseno: "boda~<script>" }, desde("10.0.0.6"));
  expect(Object.keys((await disenoFalso.json()).errores)).toEqual(["diseno"]);
  expect((await enviar(valida, { origin: "https://otro-sitio.example" })).status()).toBe(403);
  expect((await enviar({ ...valida, comentarios: "x".repeat(9000) }, desde("10.0.0.4"))).status()).toBe(413);
  expect((await enviar([valida], desde("10.0.0.5"))).status()).toBe(400);
  expect(recibidas).toHaveLength(0);
});

test("limita los envíos repetidos", async ({ request }) => {
  const estados: number[] = [];
  for (let i = 0; i < 7; i++)
    estados.push((await request.post("/api/cotizacion", { data: valida, headers: desde("10.0.0.9") })).status());
  expect(estados).toEqual([200, 200, 200, 200, 200, 429, 429]);
  // El diseño del salón 3D llega explicado y con enlace para abrirlo.
  expect(recibidas.at(-1)).toMatchObject({
    diseno: {
      texto: 'color vino, sillas Tiffany blancas con moño, bases blancas con rosas, luz azul, letras luminosas "A&L", sala lounge en el patio',
      enlace: expect.stringContaining("/?d=boda~vino~blanca~base~azul~120~0~1~A%26L"),
    },
  });
});
