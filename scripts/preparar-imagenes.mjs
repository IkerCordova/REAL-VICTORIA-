/**
 * Prepara las fotos originales para la web.
 *
 * Lee `assets/originales/` y su versión aumentada en `assets/alta/`, recorta,
 * corrige luz y color, y guarda el resultado en `src/assets/fotos/`. Next.js genera después las versiones AVIF
 * y WebP en cada tamaño.
 *
 * Uso: npm run imagenes
 */
import { existsSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const origen = path.join(raiz, "assets/originales");
const destino = path.join(raiz, "src/assets/fotos");

/**
 * recorte: [izquierda, arriba, ancho, alto] en fracciones de 0 a 1.
 * luz: exponente de la curva. Menor que 1 aclara las sombras.
 * color: multiplicador de saturación.
 */
const fotos = [
  { id: "1134315912036821", nombre: "patio-noche", recorte: [0, 0, 1, 0.94], luz: 0.92 },
  { id: "1398370968964646", nombre: "salon-desde-patio", luz: 0.96 },
  { id: "1134315858703493", nombre: "patio-dia" },
  { id: "1275336201268124", nombre: "patio-atardecer", recorte: [0, 0, 1, 0.92] },
  { id: "1782549790546760", nombre: "salon-dia", luz: 0.74, color: 1.06 },
  { id: "1782549847213421", nombre: "salon-dia-patio", luz: 0.72, color: 1.06 },
  { id: "1437167895084953", nombre: "salon-noche", recorte: [0.04, 0, 0.96, 1] },
  { id: "1437167931751616", nombre: "salon-dorado" },
  { id: "1782549907213415", nombre: "montaje-vino", luz: 0.9 },
  { id: "1521247570010318", nombre: "montaje-rosa" },
  { id: "1521247453343663", nombre: "montaje-rosa-vertical" },
  { id: "1521247560010319", nombre: "muro-madera" },
  { id: "1521247463343662", nombre: "xv-letras", recorte: [0, 0.14, 1, 0.8] },
  { id: "1398371115631298", nombre: "montaje-esmeralda" },
  { id: "1782549727213433", nombre: "montaje-azul", luz: 0.86 },
  { id: "1398370878964655", nombre: "xv-violeta" },
  { id: "1398371102297966", nombre: "xv-mesas" },
  { id: "1782549860546753", nombre: "pista-letras", recorte: [0, 0.1, 1, 0.78], luz: 0.84 },
  { id: "1398371175631292", nombre: "escenario-corazon", luz: 0.94 },
  { id: "1134315788703500", nombre: "cumpleanos-50" },
  { id: "1437167881751621", nombre: "patio-infantil" },
  { id: "1134316112036801", nombre: "lounge-luminoso" },
  { id: "1398371048964638", nombre: "lounge-patio", recorte: [0, 0.18, 1, 0.66] },
  { id: "1134315838703495", nombre: "muro-verde", recorte: [0, 0.02, 1, 0.9] },
  { id: "1275336247934786", nombre: "sanitarios" },
];

const suave = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/**
 * Una sola gradación para todas las fotos: sombras hacia el tinto de la marca,
 * luces cálidas y el pasto sintético sin verde neón. No cambia lo que se ve.
 */
function gradar(datos, canales, exponente) {
  const tabla = Array.from({ length: 256 }, (_, v) => {
    const x = (v / 255) ** exponente;
    return x + 0.1 * (x * x * (3 - 2 * x) - x); // contraste leve
  });
  for (let i = 0; i < datos.length; i += canales) {
    let r = tabla[datos[i]];
    let g = tabla[datos[i + 1]];
    let b = tabla[datos[i + 2]];
    const verde = suave(0.04, 0.22, g - Math.max(r, b));
    if (verde > 0) {
      const gris = 0.3 * r + 0.59 * g + 0.11 * b;
      r += (gris * 0.9 - r) * 0.22 * verde;
      g += (gris * 0.96 - g) * 0.34 * verde;
      b += (gris * 0.72 - b) * 0.22 * verde;
    }
    const luma = 0.3 * r + 0.59 * g + 0.11 * b;
    const sombra = 1 - suave(0, 0.42, luma);
    const claro = suave(0.55, 1, luma);
    r += 0.016 * sombra + 0.012 * claro;
    g += -0.005 * sombra + 0.002 * claro;
    b += 0.004 * sombra - 0.022 * claro;
    datos[i] = Math.max(0, Math.min(255, r * 255));
    datos[i + 1] = Math.max(0, Math.min(255, g * 255));
    datos[i + 2] = Math.max(0, Math.min(255, b * 255));
  }
}

/** Combina la versión aumentada con la original: nitidez sin artefactos. */
async function abrir(id) {
  const original = path.join(origen, `${id}.jpg`);
  const aumentada = path.join(raiz, "assets/alta", `${id}.jpg`);
  if (!existsSync(aumentada)) return sharp(original).rotate();
  const { width, height } = await sharp(aumentada).metadata();
  const base = await sharp(original).rotate().resize(width, height, { fit: "fill", kernel: "lanczos3" }).ensureAlpha(0.34).png({ compressionLevel: 0 }).toBuffer();
  return sharp(await sharp(aumentada).composite([{ input: base }]).removeAlpha().png({ compressionLevel: 0 }).toBuffer());
}

async function preparar({ id, nombre, recorte, luz = 1, color = 1 }) {
  let imagen = await abrir(id);
  const { width, height } = await imagen.metadata();

  if (recorte) {
    const [x, y, w, h] = recorte;
    imagen = imagen.extract({
      left: Math.round(x * width),
      top: Math.round(y * height),
      width: Math.floor(w * width),
      height: Math.floor(h * height),
    });
  }

  const { data, info } = await imagen.modulate({ saturation: color }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  gradar(data, info.channels, luz);

  await sharp(data, { raw: { width: info.width, height: info.height, channels: info.channels } })
    .sharpen({ sigma: 0.8, m1: 0.3, m2: 0.9 })
    .jpeg({ quality: 86, mozjpeg: true })
    .toFile(path.join(destino, `${nombre}.jpg`));

  return `${nombre}.jpg  ${info.width}x${info.height}`;
}

await mkdir(destino, { recursive: true });
for (let i = 0; i < fotos.length; i += 5) {
  console.log((await Promise.all(fotos.slice(i, i + 5).map(preparar))).join("\n"));
}
