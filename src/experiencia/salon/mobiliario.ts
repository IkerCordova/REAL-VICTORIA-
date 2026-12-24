/**
 * Mobiliario modelado a partir de las fotos de eventos en el salón. Todo son
 * formas básicas combinadas: pesa lo que pesa este archivo.
 */
import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CatmullRomCurve3,
  ConeGeometry,
  CylinderGeometry,
  IcosahedronGeometry,
  LatheGeometry,
  Shape,
  ShapeGeometry,
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { anchoGlifo, glifos } from "./glifos";

export function unir(piezas: BufferGeometry[]) {
  const planas = piezas.map((g) => {
    const plana = g.index ? g.toNonIndexed() : g;
    for (const n of Object.keys(plana.attributes)) if (!["position", "normal", "uv"].includes(n)) plana.deleteAttribute(n);
    return plana;
  });
  return mergeGeometries(planas)!;
}

/** Azar repetible: el mismo ramo se ve igual en cada visita. */
export function sorteo(semilla: number) {
  let s = semilla;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const barra = (a: [number, number, number], b: [number, number, number], radio: number, lados = 6) => {
  const p = new Vector3(...a);
  const q = new Vector3(...b);
  const largo = p.distanceTo(q);
  const g = new CylinderGeometry(radio, radio, largo, lados, 1);
  g.rotateX(Math.PI / 2);
  g.lookAt(q.clone().sub(p));
  return g.translate((p.x + q.x) / 2, (p.y + q.y) / 2, (p.z + q.z) / 2);
};

const arco = (r: number, tubo: number, angulo: number, giro: number, escalaY: number, x: number, y: number) =>
  new TorusGeometry(r, tubo, 6, 22, angulo).rotateZ(giro).scale(1, escalaY, 1.25).translate(x, y, 0);

/** El asiento mira hacia -Z: el respaldo queda en +Z. */
export function sillaDorada() {
  const respaldo = [
    new TorusGeometry(0.2, 0.0145, 7, 34).scale(1, 1.2, 1.25).translate(0, 0.76, 0),
    arco(0.155, 0.0115, Math.PI * 1.12, -0.18, 1.35, -0.062, 0.655),
    arco(0.155, 0.0115, Math.PI * 1.12, -0.18, 1.35, 0.062, 0.655),
    barra([-0.13, 0.46, 0], [-0.15, 0.58, 0], 0.013),
    barra([0.13, 0.46, 0], [0.15, 0.58, 0], 0.013),
  ].map((g) => g.rotateX(0.11).translate(0, -0.005, 0.12));
  const marco = [
    ...respaldo,
    new TorusGeometry(0.2, 0.02, 6, 26).rotateX(Math.PI / 2).translate(0, 0.44, 0),
    new TorusGeometry(0.15, 0.009, 5, 22).rotateX(Math.PI / 2).translate(0, 0.2, 0),
    barra([-0.14, 0.44, -0.13], [-0.17, 0, -0.17], 0.015),
    barra([0.14, 0.44, -0.13], [0.17, 0, -0.17], 0.015),
    barra([-0.14, 0.44, 0.14], [-0.17, 0, 0.2], 0.015),
    barra([0.14, 0.44, 0.14], [0.17, 0, 0.2], 0.015),
  ];
  const cojin = new SphereGeometry(0.2, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.28, 1).translate(0, 0.45, 0);
  return { marco: unir(marco), cojin: unir([cojin]), mono: null };
}

export function sillaTiffany() {
  const x = 0.185;
  const marco: BufferGeometry[] = [];
  for (const s of [-1, 1]) {
    marco.push(barra([s * x, 0, 0.2], [s * x, 0.46, 0.17], 0.014), barra([s * x, 0.46, 0.17], [s * x * 0.94, 0.92, 0.235], 0.0135));
    marco.push(barra([s * x, 0, -0.19], [s * x, 0.45, -0.17], 0.014));
    marco.push(barra([s * x, 0.2, -0.18], [s * x, 0.2, 0.19], 0.009), barra([s * x, 0.3, -0.175], [s * x, 0.3, 0.185], 0.009));
  }
  for (const [y, z] of [[0.9, 0.232], [0.82, 0.22], [0.56, 0.184]]) marco.push(barra([-x, y, z], [x, y, z], 0.0125));
  for (let i = -2; i <= 2; i++) marco.push(barra([i * 0.062, 0.56, 0.184], [i * 0.06, 0.82, 0.22], 0.0075, 5));
  marco.push(barra([-x, 0.22, -0.18], [x, 0.22, -0.18], 0.009), barra([-x, 0.22, 0.19], [x, 0.22, 0.19], 0.009));
  marco.push(new BoxGeometry(0.4, 0.03, 0.38).translate(0, 0.445, 0));
  const cojin = new SphereGeometry(0.2, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(0.98, 0.26, 0.94).translate(0, 0.46, 0);
  // Banda y moño por detrás del respaldo, como en las fotos.
  const banda = new CylinderGeometry(0.2, 0.2, 0.17, 18, 1, true).scale(1, 1, 0.16).translate(0, 0.75, 0.212);
  const lazo = (s: number) => new SphereGeometry(0.07, 10, 7).scale(1.15, 0.72, 0.34).rotateZ(s * 0.32).translate(s * 0.075, 0.765, 0.262);
  const cola = (s: number) => new ConeGeometry(0.042, 0.25, 4).scale(1, 1, 0.22).rotateZ(s * 0.24).translate(s * 0.045, 0.64, 0.255);
  const nudo = new SphereGeometry(0.027, 8, 6).translate(0, 0.76, 0.275);
  return { marco: unir(marco), cojin: unir([cojin]), mono: unir([banda, lazo(-1), lazo(1), cola(-1), cola(1), nudo]) };
}

export const MESA = { largo: 2.4, ancho: 1.25, alto: 0.76 };

/** Mantel hasta el piso, con pliegues que se abren hacia abajo. */
export function mantel() {
  const { largo, ancho, alto } = MESA;
  const r = 0.09;
  const contorno: [number, number, number, number][] = [];
  const esquinas: [number, number, number][] = [
    [largo / 2 - r, ancho / 2 - r, 0],
    [-largo / 2 + r, ancho / 2 - r, 90],
    [-largo / 2 + r, -ancho / 2 + r, 180],
    [largo / 2 - r, -ancho / 2 + r, 270],
  ];
  const lados = [34, 18, 34, 18];
  esquinas.forEach(([cx, cz, a0], e) => {
    for (let i = 0; i <= 6; i++) {
      const a = ((a0 + (i * 90) / 6) * Math.PI) / 180;
      contorno.push([cx + r * Math.cos(a), cz + r * Math.sin(a), Math.cos(a), Math.sin(a)]);
    }
    const [nx, nz] = esquinas[(e + 1) % 4];
    const a = ((a0 + 90) * Math.PI) / 180;
    for (let i = 1; i < lados[e]; i++) {
      const t = i / lados[e];
      contorno.push([cx + (nx - cx) * t + r * Math.cos(a), cz + (nz - cz) * t + r * Math.sin(a), Math.cos(a), Math.sin(a)]);
    }
  });
  const n = contorno.length;
  const niveles = 6;
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  let s = 0;
  const avance = contorno.map((p, i) => {
    if (i) s += Math.hypot(p[0] - contorno[i - 1][0], p[1] - contorno[i - 1][1]);
    return s;
  });
  for (let k = 0; k <= niveles; k++) {
    const t = k / niveles;
    for (let i = 0; i <= n; i++) {
      const j = i % n;
      const [x, z, nx, nz] = contorno[j];
      const esquina = Math.abs(nx * nz) * 2;
      const pliegue = Math.sin((avance[j] / s) * Math.PI * 2 * 44) * 0.021 + Math.sin((avance[j] / s) * Math.PI * 2 * 17 + 1.7) * 0.016;
      const fuera = (0.006 + 0.052 * t + esquina * 0.075 * t + pliegue * t ** 0.8) * (k ? 1 : 0);
      pos.push(x + nx * fuera, alto - t * (alto - 0.012), z + nz * fuera);
      uv.push(avance[j], t);
    }
  }
  for (let k = 0; k < niveles; k++)
    for (let i = 0; i < n; i++) {
      const a = k * (n + 1) + i;
      const b = a + n + 1;
      idx.push(a, a + 1, b, a + 1, b + 1, b);
    }
  const falda = new BufferGeometry();
  falda.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  falda.setAttribute("uv", new BufferAttribute(new Float32Array(uv), 2));
  falda.setIndex(idx);
  falda.computeVertexNormals();
  const tapa = new ShapeGeometry(new Shape(contorno.map(([x, z]) => new Vector2(x, -z)))).rotateX(-Math.PI / 2).translate(0, alto, 0);
  return unir([falda, tapa]);
}

/** Camino de mesa que cuelga por los dos extremos. */
export function camino() {
  const { largo, alto } = MESA;
  const w = 0.4;
  const x = largo / 2 + 0.02;
  return unir([
    new BoxGeometry(largo + 0.05, 0.005, w, 1, 1, 1).translate(0, alto + 0.0055, 0),
    new BoxGeometry(0.006, 0.4, w).rotateZ(0.05).translate(x + 0.02, alto - 0.195, 0),
    new BoxGeometry(0.006, 0.4, w).rotateZ(-0.05).translate(-x - 0.02, alto - 0.195, 0),
  ]);
}

const torno = (puntos: [number, number][], lados = 18) => new LatheGeometry(puntos.map(([r, y]) => new Vector2(r, y)), lados);

export const plato = () =>
  torno([[0.0001, 0.004], [0.085, 0.004], [0.128, 0.016], [0.134, 0.018], [0.13, 0.012], [0.08, 0]], 22);
export const vaso = () => torno([[0.026, 0], [0.034, 0.145], [0.0325, 0.145], [0.025, 0.012], [0.0001, 0.012]], 12);
export const servilleta = () => new ConeGeometry(0.058, 0.12, 4, 1).scale(1, 1, 0.55).translate(0, 0.07, 0);

const flor = (x: number, y: number, z: number, r: number) =>
  new IcosahedronGeometry(r, 0).scale(1, 0.8, 1).rotateX(x * 40).rotateY(z * 50).translate(x, y, z);

/** Reparte puntos sobre una esfera de forma pareja. */
const esfera = (n: number) =>
  Array.from({ length: n }, (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / n;
    const a = i * Math.PI * (3 - Math.sqrt(5));
    const r = Math.sqrt(1 - y * y);
    return [Math.cos(a) * r, y, Math.sin(a) * r] as const;
  });

export type PiezasCentro = {
  base: BufferGeometry;
  /** Material de la base. */
  acabado: "oro" | "blanco" | "vidrio";
  hojas: BufferGeometry;
  /** Una geometría por cada color de flor. */
  flores: BufferGeometry[];
};

export function centroDeMesa(tipo: "alto" | "base" | "florero" | "bajo"): PiezasCentro {
  const y0 = MESA.alto + 0.008;
  const azar = sorteo(tipo.length * 977 + tipo.charCodeAt(0));
  const flores: BufferGeometry[][] = [[], [], []];
  const hojas: BufferGeometry[] = [];
  const poner = (x: number, y: number, z: number, r: number) => flores[Math.floor(azar() * 3)].push(flor(x, y0 + y, z, r));
  const hoja = (x: number, y: number, z: number, r: number, giro: number) =>
    hojas.push(new SphereGeometry(r, 6, 4).scale(0.42, 0.12, 1).rotateX(-0.6 + azar() * 0.8).rotateY(giro).translate(x, y0 + y, z));

  if (tipo === "alto") {
    const base = torno([[0.0001, 0], [0.085, 0], [0.08, 0.018], [0.02, 0.045], [0.016, 0.16], [0.027, 0.185], [0.016, 0.21], [0.02, 0.34], [0.062, 0.52], [0.055, 0.52], [0.0001, 0.44]], 16).translate(0, y0, 0);
    for (let i = 0; i < 15; i++) {
      const a = (i / 15) * Math.PI * 2 + azar() * 0.4;
      const abre = 0.16 + azar() * 0.26;
      const sube = 0.86 + azar() * 0.24 - abre * 0.35;
      const c = new CatmullRomCurve3([
        new Vector3(0, y0 + 0.48, 0),
        new Vector3(Math.cos(a) * abre * 0.4, y0 + 0.64, Math.sin(a) * abre * 0.4),
        new Vector3(Math.cos(a) * abre, y0 + sube, Math.sin(a) * abre),
      ]);
      hojas.push(new TubeGeometry(c, 4, 0.0035, 3));
      for (let k = 0; k < 11; k++) {
        const p = c.getPoint(0.42 + (k / 10) * 0.58);
        const d = 0.042;
        poner(p.x + (azar() - 0.5) * d * 2, p.y - y0 + (azar() - 0.5) * d, p.z + (azar() - 0.5) * d * 2, 0.02 + azar() * 0.017);
      }
    }
    for (let i = 0; i < 12; i++) hoja(Math.cos(i) * 0.075, 0.53 + azar() * 0.05, Math.sin(i) * 0.075, 0.075, i);
    return { base: unir([base]), acabado: "oro", hojas: unir(hojas), flores: flores.map(unir) };
  }

  if (tipo === "base") {
    const l = 0.075;
    const alto = 0.42;
    const marco: BufferGeometry[] = [];
    for (const x of [-l, l]) for (const z of [-l, l]) marco.push(new BoxGeometry(0.014, alto, 0.014).translate(x, alto / 2, z));
    for (const y of [0.01, alto]) {
      for (const s of [-l, l]) marco.push(new BoxGeometry(2 * l, 0.014, 0.014).translate(0, y, s), new BoxGeometry(0.014, 0.014, 2 * l).translate(s, y, 0));
    }
    marco.push(new BoxGeometry(2 * l, 0.008, 2 * l).translate(0, alto, 0));
    for (const [x, y, z] of esfera(46)) if (y > -0.45) poner(x * 0.15, alto + 0.11 + y * 0.11, z * 0.15, 0.036 + azar() * 0.012);
    for (let i = 0; i < 16; i++) hoja(Math.cos(i * 0.4) * 0.16, alto + 0.05 + azar() * 0.05, Math.sin(i * 0.4) * 0.16, 0.08, i * 0.4);
    return { base: unir(marco).translate(0, y0, 0), acabado: "blanco", hojas: unir(hojas), flores: flores.map(unir) };
  }

  if (tipo === "florero") {
    const base = torno([[0.0001, 0], [0.045, 0], [0.047, 0.21], [0.043, 0.21], [0.041, 0.015], [0.0001, 0.015]], 16).translate(0, y0, 0);
    for (let i = 0; i < 16; i++) {
      const a = azar() * Math.PI * 2;
      const r = 0.05 + azar() * 0.13;
      const h = 0.27 + azar() * 0.17;
      hojas.push(barra([Math.cos(a + 2) * 0.025, y0 + 0.02, Math.sin(a + 2) * 0.025], [Math.cos(a) * r, y0 + h, Math.sin(a) * r], 0.0035, 4));
      for (let k = 0; k < 3; k++) poner(Math.cos(a) * r + (azar() - 0.5) * 0.05, h + (azar() - 0.5) * 0.05, Math.sin(a) * r + (azar() - 0.5) * 0.05, 0.018 + azar() * 0.02);
      hoja(Math.cos(a) * r * 0.9, h - 0.06, Math.sin(a) * r * 0.9, 0.09, a);
      hoja(Math.cos(a + 1) * 0.1, 0.24, Math.sin(a + 1) * 0.1, 0.085, a + 1);
    }
    return { base: unir([base]), acabado: "vidrio", hojas: unir(hojas), flores: flores.map(unir) };
  }

  const base = torno([[0.0001, 0], [0.1, 0], [0.12, 0.05], [0.0001, 0.05]], 18).translate(0, y0, 0);
  for (const [x, y, z] of esfera(74)) if (y > -0.1) poner(x * 0.21, 0.05 + y * 0.12, z * 0.17, 0.028 + azar() * 0.016);
  for (let i = 0; i < 20; i++) hoja(Math.cos(i * 0.315) * 0.22, 0.05 + azar() * 0.03, Math.sin(i * 0.315) * 0.19, 0.085, i * 0.315);
  return { base: unir([base]), acabado: "oro", hojas: unir(hojas), flores: flores.map(unir) };
}

/** Letras luminosas de 1.25 m. Devuelve el cuerpo y dónde va cada foco. */
export function letrasGigantes(texto: string) {
  const alto = 1.25;
  const k = alto / 6;
  const grueso = 0.2;
  const fondo = 0.17;
  const cuerpo: BufferGeometry[] = [];
  const focos: Vector3[] = [];
  let x = 0;
  for (const letra of texto) {
    const trazos = glifos[letra];
    if (!trazos) {
      x += 0.45;
      continue;
    }
    for (const trazo of trazos) {
      let resto = 0;
      trazo.forEach(([px, py], i) => {
        const bx = x + px * k;
        const by = py * k + grueso / 2;
        const redondo = trazo.length > 5;
        cuerpo.push(new CylinderGeometry(grueso / 2, grueso / 2, fondo, redondo ? 10 : 4, 1).rotateY(redondo ? 0 : Math.PI / 4).scale(redondo ? 1 : 1.35, 1, redondo ? 1 : 1.35).rotateX(Math.PI / 2).translate(bx, by, 0));
        if (!i) return;
        const ax = x + trazo[i - 1][0] * k;
        const ay = trazo[i - 1][1] * k + grueso / 2;
        const largo = Math.hypot(bx - ax, by - ay);
        const g = new BoxGeometry(largo, grueso, fondo - 0.002);
        g.rotateZ(Math.atan2(by - ay, bx - ax));
        cuerpo.push(g.translate((ax + bx) / 2, (ay + by) / 2, 0));
        for (let d = resto; d <= largo; d += 0.155) {
          focos.push(new Vector3(ax + ((bx - ax) * d) / largo, ay + ((by - ay) * d) / largo, fondo / 2 + 0.012));
          resto = d + 0.155 - largo;
        }
      });
    }
    x += anchoGlifo(letra) * k + grueso + 0.16;
  }
  if (!cuerpo.length) return null;
  const ancho = x - 0.16 - grueso;
  const g = unir(cuerpo).translate(-ancho / 2, 0, 0);
  focos.forEach((f) => (f.x -= ancho / 2));
  return { cuerpo: g, focos, ancho: ancho + grueso };
}

/** Sala luminosa del patio: banca curva, dos sillones y cubos. */
export function salaLuminosa() {
  const cubo = (s: number, x: number, z: number, giro = 0) => new BoxGeometry(s, s, s).rotateY(giro).translate(x, s / 2 + 0.01, z);
  const huevo = (x: number, z: number, giro: number) =>
    new SphereGeometry(0.5, 26, 16, 0.55, Math.PI * 2 - 1.1, 0.75, Math.PI - 1.15).scale(1, 0.92, 1).rotateY(giro).translate(x, 0.42, z);
  const banca = new TorusGeometry(1.25, 0.25, 4, 18, Math.PI * 0.55).rotateZ(Math.PI * 0.225).rotateX(Math.PI / 2).scale(1, 0.95, 1).translate(0, 0.24, 0.2);
  const asiento = (x: number, z: number) => [
    new BoxGeometry(1.05, 0.42, 0.62).translate(x, 0.22, z),
    new BoxGeometry(1.05, 0.5, 0.16).translate(x, 0.62, z - 0.26),
  ];
  return unir([
    ...asiento(0, -1.35),
    huevo(-1.75, -0.55, Math.PI * 0.6),
    huevo(1.75, -0.55, Math.PI * 0.4),
    ...[-1.75, 1.75].map((x) => new CylinderGeometry(0.4, 0.3, 0.3, 20).translate(x, 0.19, -0.5)),
    banca,
    cubo(0.46, 0, -0.1, 0.1),
    cubo(0.44, 1.2, 1.05, -0.35),
  ]);
}

/** Posiciones del arco de globos alrededor del muro principal. */
export function arcoDeGlobos() {
  const azar = sorteo(4242);
  const curva = new CatmullRomCurve3([
    new Vector3(-2.35, 0.15, 0.25),
    new Vector3(-2.55, 1.3, 0.2),
    new Vector3(-2.05, 2.55, 0.15),
    new Vector3(-0.7, 3.12, 0.1),
    new Vector3(0.9, 3.05, 0.1),
    new Vector3(2.1, 2.5, 0.15),
    new Vector3(2.5, 1.55, 0.2),
  ]);
  return Array.from({ length: 150 }, (_, i) => {
    const t = (i + azar()) / 150;
    const p = curva.getPoint(Math.min(1, t));
    const grosor = 0.3 * (1.15 - t * 0.55);
    const a = azar() * Math.PI * 2;
    const r = Math.sqrt(azar()) * grosor;
    return {
      p: new Vector3(p.x + Math.cos(a) * r, Math.max(0.12, p.y + Math.sin(a) * r), p.z + (azar() - 0.35) * 0.32),
      r: 0.07 + azar() ** 2 * 0.13,
      color: Math.floor(azar() * 5),
    };
  });
}
