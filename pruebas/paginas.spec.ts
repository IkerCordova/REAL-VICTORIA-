import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";

const rutas = ["/", "/xv-anos", "/bodas", "/bautizos", "/cumpleanos", "/aviso-de-privacidad"];

/** El mapa es de Google: se bloquea para que la prueba no dependa de su red. */
test.beforeEach(async ({ context }) => {
  await context.route(/google\.com\/maps|maps\.google/, (ruta) => ruta.abort());
  await context.addInitScript(() => void (window === top && sessionStorage.setItem("rv-entrada", "1")));
});

async function recorrer(page: Page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight * 0.8) {
      window.scrollTo({ top: y, behavior: "instant" });
      await new Promise((listo) => setTimeout(listo, 60));
    }
  });
}

for (const ruta of rutas) {
  test(`${ruta} carga completa y sin errores`, async ({ page }) => {
    const errores: string[] = [];
    page.on("pageerror", (error) => errores.push(error.message));
    page.on("console", (mensaje) => {
      if (mensaje.type() === "error" && !/ERR_FAILED/.test(mensaje.text())) errores.push(mensaje.text());
    });
    page.on("response", (respuesta) => {
      if (respuesta.status() >= 400) errores.push(`${respuesta.status()} ${respuesta.url()}`);
    });

    await page.goto(ruta);
    await expect(page.locator("h1")).toHaveCount(1);
    await recorrer(page);

    const desborde = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(desborde).toBeLessThanOrEqual(0);

    await expect
      .poll(() =>
        page.evaluate(() =>
          [...document.images].filter((img) => img.checkVisibility() && !(img.complete && img.naturalWidth)).map((img) => img.alt),
        ),
      )
      .toEqual([]);
    expect(errores).toEqual([]);
  });

  test(`${ruta} cumple accesibilidad WCAG AA`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(ruta);
    await recorrer(page);
    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .exclude("iframe")
      .analyze();
    expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map((n) => n.target).join(", ")}`)).toEqual([]);
  });
}

test("SEO: cada página tiene título, descripción y canónica propios", async ({ page }, info) => {
  test.skip(info.project.name !== "laptop", "No depende del tamaño de pantalla");
  const vistos = new Set<string>();
  for (const ruta of rutas) {
    await page.goto(ruta);
    const titulo = await page.title();
    const descripcion = (await page.locator('meta[name="description"]').getAttribute("content")) ?? "";
    expect(titulo.length, titulo).toBeLessThanOrEqual(65);
    expect(descripcion.length, descripcion).toBeGreaterThan(50);
    expect(descripcion.length, descripcion).toBeLessThanOrEqual(165);
    expect(vistos.has(titulo) || vistos.has(descripcion)).toBe(false);
    vistos.add(titulo).add(descripcion);
    const canonica = await page.locator('link[rel="canonical"]').getAttribute("href");
    expect(new URL(canonica!).pathname).toBe(ruta);
    for (const json of await page.locator('script[type="application/ld+json"]').allTextContents()) {
      expect(JSON.parse(json)["@context"]).toBe("https://schema.org");
      expect(json).not.toMatch(/aggregateRating|openingHours|maximumAttendeeCapacity/);
    }
  }
});

test("enlaces internos, anclas y WhatsApp funcionan", async ({ page, request }, info) => {
  test.skip(info.project.name !== "laptop", "No depende del tamaño de pantalla");
  const revisados = new Map<string, string>();
  for (const ruta of rutas) {
    await page.goto(ruta);
    const enlaces = await page.locator("a[href]").evaluateAll((nodos) => nodos.map((a) => (a as HTMLAnchorElement).href));
    for (const enlace of new Set(enlaces)) {
      const url = new URL(enlace);
      if (url.hostname === "wa.me") {
        expect(url.pathname).toBe("/523114131984");
        expect(url.searchParams.get("text")).toMatch(/^Hola, .+/);
      } else if (url.hostname === "localhost") {
        if (!revisados.has(url.pathname)) {
          const respuesta = await request.get(url.pathname);
          expect(respuesta.status(), url.pathname).toBe(200);
          revisados.set(url.pathname, await respuesta.text());
        }
        if (url.hash) expect(revisados.get(url.pathname), enlace).toContain(`id="${url.hash.slice(1)}"`);
      }
    }
  }
  expect([...revisados.keys()].sort()).toEqual([...rutas].sort());
});

test("sitemap, robots y páginas sin publicar", async ({ request }, info) => {
  test.skip(info.project.name !== "laptop", "No depende del tamaño de pantalla");
  const mapa = await (await request.get("/sitemap.xml")).text();
  for (const ruta of rutas.slice(1)) expect(mapa).toContain(`${ruta}</loc>`);
  expect(mapa).not.toMatch(/graduaciones|empresariales/);
  expect(await (await request.get("/robots.txt")).text()).toContain("Sitemap:");
  for (const ruta of ["/graduaciones", "/eventos-empresariales", "/no-existe"])
    expect((await request.get(ruta)).status(), ruta).toBe(404);
});
