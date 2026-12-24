import { expect, type Locator, type Page, test } from "@playwright/test";
import { codificar, descifrar, limpiarLetras, sugeridos } from "../src/lib/diseno";

test.beforeEach(({ context }) => context.route(/google\.com\/maps|maps\.google/, (ruta) => ruta.abort()));

const sinEntrada = (page: Page) => page.addInitScript(() => sessionStorage.setItem("rv-entrada", "1"));
const entrada = (page: Page) => page.locator(".entrada");

/** Lleva el control a la vista y lo toca donde lo tocaría un dedo. */
async function tocar(page: Page, control: Locator) {
  await control.evaluate((nodo) => nodo.scrollIntoView({ block: "start", behavior: "instant" }));
  const caja = (await control.boundingBox())!;
  await page.mouse.click(caja.x + caja.width / 2, caja.y + caja.height / 2);
}

const opcion = (page: Page, nombre: string, valor: string) =>
  page.locator(`#disena input[name="${nombre}"][value="${valor}"] + span`);

const espera3d = (page: Page) =>
  expect(page.getByRole("group", { name: "Punto de vista" })).toBeEnabled({ timeout: 20_000 });

// La entrada dura menos que la carga completa en un equipo ocupado: se mira desde el primer byte.
const alInstante = { waitUntil: "commit" } as const;

test.describe("entrada", () => {
  test("arma el escudo, abre al patio y no se repite", async ({ page }) => {
    await page.goto("/", alInstante);
    await expect(entrada(page)).toBeVisible();
    await expect(entrada(page)).toBeHidden({ timeout: 9_000 });
    await expect(page.getByRole("heading", { level: 1 })).toBeInViewport();
    await expect(page.locator("html")).not.toHaveCSS("overflow", "hidden");
    await page.reload();
    await expect(entrada(page)).toBeHidden();
  });

  test("se puede saltar con el botón y con el teclado", async ({ page, context }) => {
    await page.goto("/", alInstante);
    await page.getByRole("button", { name: "Saltar entrada" }).click();
    await expect(entrada(page)).toBeHidden();
    const otra = await context.newPage();
    await otra.goto("/", alInstante);
    await expect(entrada(otra)).toBeVisible();
    await expect(async () => {
      await otra.keyboard.press("Escape");
      await expect(entrada(otra)).toBeHidden({ timeout: 200 });
    }).toPass({ timeout: 3_000 });
  });

  test("no aparece con movimiento reducido ni al llegar a una sección", async ({ page, context }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await expect(entrada(page)).toBeHidden();
    const otra = await context.newPage();
    await otra.goto("/#cotizar");
    await expect(entrada(otra)).toBeHidden();
  });
});

test("el recorrido cambia de lugar al desplazarse", async ({ page }) => {
  await sinEntrada(page);
  await page.goto("/");
  const ir = (parte: number) =>
    page.evaluate((p) => {
      const viaje = document.querySelector<HTMLElement>(".viaje")!;
      window.scrollTo({ top: (viaje.offsetHeight - innerHeight) * p, behavior: "instant" });
    }, parte);
  await ir(0.55);
  await expect(page.locator(".viaje-panel").nth(1)).toHaveCSS("opacity", "1");
  await expect(page.locator(".viaje-panel").nth(0)).toHaveCSS("opacity", "0");
  await ir(1);
  await expect(page.locator(".viaje-panel").nth(2)).toHaveCSS("opacity", "1");
});

test("el diseño llega completo a la cotización y al enlace", async ({ page, context }) => {
  await sinEntrada(page);
  await page.addInitScript(() => {
    window.open = (url) => {
      (window as unknown as { abierta: string }).abierta = String(url);
      return null;
    };
  });
  await page.goto("/");
  await page.locator("#disena").scrollIntoViewIfNeeded();
  await espera3d(page);

  await tocar(page, opcion(page, "evento", "boda"));
  await tocar(page, opcion(page, "color", "azul"));
  await tocar(page, opcion(page, "silla", "blanca"));
  await tocar(page, opcion(page, "centro", "base"));
  await tocar(page, opcion(page, "luz", "azul"));
  await page.getByLabel("Letras luminosas").fill("Ana&Luí");
  await expect(page.getByLabel("Letras luminosas")).toHaveValue("ANA&LUI");
  await page.getByLabel("Invitados", { exact: false }).first().fill("180");
  // Cambiar de evento ya no borra lo elegido.
  await tocar(page, opcion(page, "evento", "bautizo"));
  await expect(page.locator('#disena input[value="azul"][name="color"]')).toBeChecked();

  await tocar(page, page.getByRole("button", { name: "Cotizar este diseño" }));
  const formulario = page.locator("#cotizar form");
  await expect(formulario).toContainText("Tu diseño va incluido");
  await expect(formulario.getByAltText("Tu diseño del salón en 3D")).toBeVisible();
  await expect(formulario.getByLabel("Tipo de evento")).toHaveValue("Bautizo");
  await expect(formulario.getByLabel("Invitados aproximados")).toHaveValue("180");
  await formulario.getByLabel("Nombre").fill("Ana Prueba");
  await formulario.getByLabel("WhatsApp", { exact: true }).fill("3110000000");
  await formulario.getByLabel("Aún no tengo fecha").check();
  await formulario.getByRole("button", { name: "Enviar por WhatsApp" }).click();

  const texto = new URL(await page.evaluate(() => (window as unknown as { abierta: string }).abierta)).searchParams.get("text")!;
  expect(texto).toContain('Mi diseño: color azul cielo, sillas Tiffany blancas con moño, bases blancas con rosas, luz azul, letras luminosas "ANA&LUI"');
  const enlace = new URL(texto.match(/Ver mi diseño: (\S+)/)![1]);

  const salon = await context.newPage();
  await salon.goto(enlace.pathname + enlace.search);
  await expect(salon.getByText("Estás viendo un diseño compartido")).toBeInViewport();
  await expect(salon.locator('#disena input[value="blanca"]')).toBeChecked();
  await expect(salon.getByLabel("Letras luminosas")).toHaveValue("ANA&LUI");
});

test("cada página de evento abre su diseño sin borrar lo elegido", async ({ page }) => {
  await sinEntrada(page);
  await page.goto("/bodas");
  await page.getByRole("link", { name: "Diseñar en 3D" }).click();
  await expect(page.locator('#disena input[value="boda"]')).toBeChecked();
  await expect(page.locator('#disena input[value="florero"]')).toBeChecked();
  await expect(page.getByText("Estás viendo un diseño compartido")).toBeHidden();
  await expect(page.locator("#disena")).toBeInViewport();

  await page.locator('#disena input[value="esmeralda"]').focus();
  await page.keyboard.press("Space");
  await expect(page.locator('#disena input[value="esmeralda"]')).toBeChecked();
  await page.locator("#eventos").getByRole("link", { name: /Bautizos/ }).click();
  await page.getByRole("link", { name: "Diseñar en 3D" }).click();
  await expect(page.locator('#disena input[value="bautizo"]')).toBeChecked();
  await expect(page.locator('#disena input[value="esmeralda"]')).toBeChecked();
});

test("el diseñador se usa con teclado", async ({ page }) => {
  await sinEntrada(page);
  await page.goto("/");
  await page.locator('#disena input[name="color"]:checked').focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator('#disena input[value="esmeralda"]')).toBeChecked();
  await expect(page.locator('#disena input[value="esmeralda"]')).toBeFocused();
});

test("sin WebGL se avisa y el diseño se puede cotizar", async ({ page }) => {
  await sinEntrada(page);
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeInViewport();
  await page.locator("#disena").scrollIntoViewIfNeeded();
  await expect(page.getByText("no puede mostrar el salón en 3D")).toBeVisible();
  await tocar(page, page.getByRole("button", { name: "Cotizar este diseño" }));
  await expect(page.locator("#cotizar form")).toContainText("Tu diseño va incluido");
  await page.locator("#cotizar").getByRole("button", { name: "Quitarlo" }).click();
  await expect(page.locator("#cotizar form")).not.toContainText("Tu diseño va incluido");
});

test("el mobiliario se explora y pasa al diseño", async ({ page }) => {
  await sinEntrada(page);
  await page.goto("/");
  const seccion = page.locator("#mobiliario");
  await seccion.scrollIntoViewIfNeeded();
  await seccion.getByRole("tab", { name: "Silla dorada de aros" }).focus();
  await page.keyboard.press("ArrowDown");
  await expect(seccion.getByRole("tab", { name: "Silla Tiffany con moño" })).toBeFocused();
  await expect(seccion.getByRole("tabpanel")).toContainText("la banda en el color de tu fiesta");
  await seccion.getByRole("button", { name: "Ponerla en mi diseño" }).click();
  await expect(page.locator('#disena input[value="blanca"]')).toBeChecked();
});

test("los códigos de diseño se validan", () => {
  for (const d of Object.values(sugeridos)) expect(descifrar(codificar(d))).toEqual(d);
  for (const malo of ["", "x", "xv~rosa", "xv~rojo~dorada~alto~violeta~120~1~0~", "xv~rosa~dorada~alto~violeta~9999~1~0~", "toString~rosa~dorada~alto~violeta~120~1~0~"])
    expect(descifrar(malo), malo).toBeNull();
  expect(limpiarLetras("<b>niña</b>!")).toBe("BNIÑAB");
});
