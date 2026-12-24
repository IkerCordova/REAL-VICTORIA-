import { expect, type Page, test } from "@playwright/test";

test.beforeEach(async ({ context, page }) => {
  await context.route(/google\.com\/maps|maps\.google/, (ruta) => ruta.abort());
  await page.addInitScript(() => {
    // La entrada animada tiene sus propias pruebas en experiencia.spec.ts.
    sessionStorage.setItem("rv-entrada", "1");
    const abiertas: string[] = [];
    Object.assign(window, { abiertas });
    window.open = (url) => {
      abiertas.push(String(url));
      return null;
    };
  });
});

const abiertas = (page: Page) => page.evaluate(() => (window as unknown as { abiertas: string[] }).abiertas);
const esMovil = (page: Page) => page.viewportSize()!.width < 1024;

test("el menú móvil abre, navega y se cierra", async ({ page }) => {
  await page.goto("/");
  test.skip(!esMovil(page), "Solo en pantallas con menú móvil");
  const abrir = page.getByRole("button", { name: "Abrir menú" });
  const menu = page.getByRole("dialog", { name: "Menú" });

  await abrir.click();
  await expect(menu).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(abrir).toBeFocused();

  await abrir.click();
  await menu.getByRole("link", { name: "Galería" }).click();
  await expect(menu).toBeHidden();
  await expect(page.getByRole("heading", { name: "Galería" })).toBeInViewport();
  await expect(page.locator("html")).not.toHaveCSS("overflow", "hidden");
});

test("la galería filtra, amplía y navega", async ({ page }) => {
  await page.goto("/");
  const fotos = page.locator("#galeria .mosaico li");
  await expect(fotos).toHaveCount(10);
  await page.getByRole("button", { name: "Ver las 18 fotos" }).click();
  await expect(fotos).toHaveCount(18);
  await page.getByRole("group", { name: "Filtrar fotos" }).getByRole("button", { name: "Patio" }).click();
  await expect(fotos).toHaveCount(5);

  const primera = fotos.first().getByRole("button");
  await primera.click();
  const visor = page.getByRole("dialog", { name: "Foto ampliada" });
  await expect(visor).toContainText("1 de 5");
  await page.keyboard.press("ArrowLeft");
  await expect(visor).toContainText("5 de 5");
  await visor.getByRole("button", { name: "Foto siguiente" }).click();
  await expect(visor).toContainText("1 de 5");
  await page.keyboard.press("Escape");
  await expect(visor).toBeHidden();
  await expect(primera).toBeFocused();
});

test("la barra móvil no estorba en la portada ni en el formulario", async ({ page }) => {
  await page.goto("/");
  test.skip(!esMovil(page), "Solo en móvil y tableta");
  const barra = page.getByRole("link", { name: "Cotizar", exact: true });
  await expect(barra).not.toBeInViewport();
  await page.locator("#eventos").scrollIntoViewIfNeeded();
  await expect(barra).toBeInViewport();
  await page.locator("#cotizacion-nombre").scrollIntoViewIfNeeded();
  await expect(barra).not.toBeInViewport();
});

test("el formulario señala cada error y lleva al primero", async ({ page }) => {
  await page.goto("/");
  const formulario = page.locator("#cotizar form");
  await formulario.getByRole("button", { name: "Enviar por WhatsApp" }).click();
  await expect(page.getByText("Escribe tu nombre.")).toBeVisible();
  await expect(page.getByText("Escribe los 10 dígitos")).toBeVisible();
  await expect(page.getByText("Elige el tipo de evento.")).toBeVisible();
  await expect(page.getByText("Elige una fecha o marca")).toBeVisible();
  await expect(page.getByText("Escribe un número aproximado")).toBeVisible();
  await expect(page.getByLabel("Nombre")).toBeFocused();
  expect(await abiertas(page)).toEqual([]);

  await page.getByLabel("Nombre").fill("Ana");
  await expect(page.getByText("Escribe tu nombre.")).toBeHidden();
  await page.locator("#cotizacion-fecha").fill("2020-01-01");
  await expect(page.getByText("a partir de hoy")).toBeVisible();
});

test("el formulario entrega por WhatsApp y no afirma que ya se envió", async ({ page }) => {
  await page.goto("/xv-anos");
  await expect(page.getByLabel("Tipo de evento")).toHaveValue("XV años");
  await page.getByLabel("Nombre").fill("Ana Prueba");
  await page.getByLabel("WhatsApp", { exact: true }).fill("+52 311 000 0000");
  await page.getByLabel("Invitados aproximados").fill("150");
  await page.locator("#cotizacion-fecha").fill("2030-05-18");
  await page.getByLabel("Comentarios").fill("Color lila & plata, ¿hay #música?");
  await page.getByRole("button", { name: "Enviar por WhatsApp" }).click();

  await expect(page.getByRole("heading", { name: "Falta un paso" })).toBeVisible();
  await expect(page.getByText("Recibimos tu solicitud")).toHaveCount(0);

  const [enlace] = await abiertas(page);
  const url = new URL(enlace);
  expect(url.origin + url.pathname).toBe("https://wa.me/523114131984");
  const texto = url.searchParams.get("text")!;
  for (const dato of ["Ana Prueba", "3110000000", "XV años", "18 de mayo de 2030", "150", "lila & plata, ¿hay #música?"])
    expect(texto).toContain(dato);

  await page.getByRole("button", { name: "Corregir mis datos" }).click();
  await expect(page.getByLabel("Nombre")).toHaveValue("Ana Prueba");
});

test("la API rechaza solicitudes si no hay canal de entrega", async ({ request }) => {
  const respuesta = await request.post("/api/cotizacion", { data: { nombre: "Ana" } });
  expect(respuesta.status()).toBe(503);
  expect(await respuesta.json()).toEqual({ codigo: "sin-canal" });
});

test.describe("sin JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("el menú se lee arriba y al entrar a media página", async ({ page }) => {
    const encabezado = page.locator("header").first();
    await page.goto("/");
    await expect(encabezado).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    await page.goto("/aviso-de-privacidad");
    await page.goto("/#ubicacion");
    await expect(encabezado).toHaveCSS("background-color", "rgb(42, 10, 16)");
  });
});
