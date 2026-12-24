/**
 * Genera en `out/` la versión de revisión para GitHub Pages.
 *
 *   npm run revision              la compila
 *   npm run revision -- --publicar  la compila y la publica en la rama gh-pages
 *
 * Es el mismo sitio sin servidor: las cotizaciones salen por WhatsApp, las
 * fotos se generan aquí en todos sus tamaños y se pide a los buscadores que no
 * la muestren. RUTA_BASE cambia la subcarpeta; vacía, sirve en la raíz.
 */
import { execFileSync } from "node:child_process";
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const REPOSITORIO = "https://github.com/IkerCordova/REAL-VICTORIA-.git";
const SITIO = "https://ikercordova.github.io/REAL-VICTORIA-";
const ANCHOS = [96, 160, 256, 340, 420, 640, 828, 1080, 1280, 1600, 2048, 2560];

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const salida = path.join(raiz, "out");
const correr = (programa, argumentos, opciones = {}) =>
  execFileSync(programa, argumentos, { cwd: raiz, stdio: "inherit", ...opciones });

const rutaBase = process.env.RUTA_BASE ?? new URL(SITIO).pathname;
await rm(salida, { recursive: true, force: true });
correr("npx", ["next", "build"], {
  env: {
    ...process.env,
    NEXT_PUBLIC_REVISION: "1",
    NEXT_PUBLIC_RUTA_BASE: rutaBase,
    NEXT_PUBLIC_SITE_URL: process.env.SITIO_REVISION ?? SITIO,
    // Sin servidor no hay quien entregue: se cotiza por WhatsApp.
    COTIZACIONES_WEBHOOK_URL: "",
    RESEND_API_KEY: "",
  },
});

const medios = path.join(salida, "_next/static/media");
const fotos = (await readdir(medios)).filter((archivo) => /\.(jpe?g|png)$/.test(archivo));
await mkdir(path.join(salida, "imagenes"), { recursive: true });
for (const foto of fotos)
  await Promise.all(
    ANCHOS.map((width) =>
      sharp(path.join(medios, foto))
        .resize({ width, withoutEnlargement: true })
        .webp({ quality: 72 })
        .toFile(path.join(salida, "imagenes", `${foto.replace(/\.\w+$/, "")}-${width}.webp`)),
    ),
  );
console.log(`${fotos.length} fotos en ${ANCHOS.length} tamaños`);

// Next.js repite la subcarpeta en la imagen para compartir de la portada.
if (rutaBase)
  for (const archivo of await readdir(salida, { recursive: true }))
    if (/\.(html|txt)$/.test(archivo)) {
      const ruta = path.join(salida, archivo);
      const texto = await readFile(ruta, "utf8");
      if (texto.includes(rutaBase + rutaBase)) await writeFile(ruta, texto.replaceAll(rutaBase + rutaBase, rutaBase));
    }

// GitHub ignora las carpetas que empiezan con guion bajo si falta este archivo.
await writeFile(path.join(salida, ".nojekyll"), "");
await rm(path.join(salida, "sitemap.xml"), { force: true });
await rm(path.join(salida, "robots.txt"), { force: true });

if (process.argv.includes("--publicar")) {
  if (rutaBase !== new URL(SITIO).pathname) throw new Error("Para publicar, no cambies RUTA_BASE");
  const autor = ["-c", "user.name=VANTIA", "-c", "user.email=337129687+IkerCordova@users.noreply.github.com"];
  const git = (...argumentos) => correr("git", argumentos, { cwd: salida });
  git("init", "-q", "-b", "gh-pages");
  git("add", "-A");
  git(...autor, "commit", "-q", "-m", "Versión de revisión");
  // La rama solo guarda el resultado compilado: cada publicación la reemplaza.
  git("-c", "credential.helper=!gh auth git-credential", "push", "-f", REPOSITORIO, "gh-pages");
  await rm(path.join(salida, ".git"), { recursive: true, force: true });
  console.log(`Publicada en ${SITIO}/ (tarda uno o dos minutos en verse)`);
}
