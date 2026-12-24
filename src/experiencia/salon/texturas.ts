import { CanvasTexture, RepeatWrapping, SRGBColorSpace, type Texture } from "three";
import { sorteo } from "./mobiliario";

function lienzo(w: number, h: number, pintar: (c: CanvasRenderingContext2D, azar: () => number) => void, semilla = 7): Texture {
  const nodo = document.createElement("canvas");
  nodo.width = w;
  nodo.height = h;
  pintar(nodo.getContext("2d")!, sorteo(semilla));
  const t = new CanvasTexture(nodo);
  t.colorSpace = SRGBColorSpace;
  t.wrapS = t.wrapT = RepeatWrapping;
  t.anisotropy = 8;
  return t;
}

/** Loseta beige del salón: cuatro por cuatro piezas con junta fina. */
export const piso = () =>
  lienzo(512, 512, (c, azar) => {
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++) {
        const v = 196 + azar() * 16;
        c.fillStyle = `rgb(${v} ${v * 0.93} ${v * 0.84})`;
        c.fillRect(i * 128, j * 128, 128, 128);
        for (let k = 0; k < 90; k++) {
          c.fillStyle = `rgb(${azar() > 0.5 ? "255 250 240" : "120 100 80"} / ${azar() * 0.06})`;
          c.fillRect(i * 128 + azar() * 118, j * 128 + azar() * 126, 6 + azar() * 30, 1 + azar() * 2);
        }
      }
    c.fillStyle = "rgb(128 116 102)";
    for (let i = 0; i < 4; i++) {
      c.fillRect(i * 128, 0, 1.6, 512);
      c.fillRect(0, i * 128, 512, 1.6);
    }
  });

/** Muro claro de piezas en relieve. */
export const muroClaro = () =>
  lienzo(512, 512, (c, azar) => {
    c.fillStyle = "#cfcbc6";
    c.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 16; y++)
      for (let x = 0; x < 11; x++) {
        const v = 186 + azar() * 58;
        const px = x * 51.2 - (y % 2) * 25;
        const g = c.createLinearGradient(px, y * 32, px + 50, y * 32 + 30);
        g.addColorStop(0, `rgb(${v} ${v * 0.99} ${v * 0.97})`);
        g.addColorStop(1, `rgb(${v * 0.86} ${v * 0.85} ${v * 0.84})`);
        c.fillStyle = g;
        c.fillRect(px, y * 32, 50, 31);
      }
  });

export const madera = () =>
  lienzo(512, 256, (c, azar) => {
    for (let i = 0; i < 16; i++) {
      const v = 0.75 + azar() * 0.4;
      const g = c.createLinearGradient(i * 32, 0, i * 32 + 32, 0);
      g.addColorStop(0, "#1c0d07");
      g.addColorStop(0.14, `rgb(${116 * v} ${66 * v} ${36 * v})`);
      g.addColorStop(0.75, `rgb(${98 * v} ${54 * v} ${29 * v})`);
      g.addColorStop(1, "#1c0d07");
      c.fillStyle = g;
      c.fillRect(i * 32, 0, 32, 256);
      for (let k = 0; k < 14; k++) {
        c.fillStyle = `rgb(40 18 8 / ${azar() * 0.22})`;
        c.fillRect(i * 32 + 5 + azar() * 20, azar() * 200, 1, 40 + azar() * 90);
      }
    }
  });

export const cesped = () =>
  lienzo(512, 512, (c, azar) => {
    c.fillStyle = "#27512a";
    c.fillRect(0, 0, 512, 512);
    for (let k = 0; k < 15000; k++) {
      const v = 0.55 + azar() * 0.8;
      c.fillStyle = `rgb(${48 * v} ${104 * v} ${44 * v} / 0.75)`;
      c.fillRect(azar() * 512, azar() * 512, 1.2, 2 + azar() * 6);
    }
  });

export const adoquin = () =>
  lienzo(512, 512, (c, azar) => {
    c.fillStyle = "#5e544c";
    c.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 16; y++)
      for (let x = -1; x < 8; x++) {
        const v = 0.8 + azar() * 0.35;
        c.fillStyle = `rgb(${156 * v} ${138 * v} ${120 * v})`;
        c.fillRect(x * 64 + (y % 2) * 32 + 1.5, y * 32 + 1.5, 61, 29);
      }
  });

export const piedra = () =>
  lienzo(512, 512, (c, azar) => {
    c.fillStyle = "#57524e";
    c.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 14; y++) {
      let x = -azar() * 60;
      while (x < 512) {
        const w = 44 + azar() * 74;
        const v = 0.72 + azar() * 0.5;
        c.fillStyle = `rgb(${150 * v} ${144 * v} ${138 * v})`;
        c.fillRect(x, y * 36.6, w - 2, 34.5);
        c.fillStyle = "rgb(255 255 255 / 0.09)";
        c.fillRect(x, y * 36.6, w - 2, 5);
        x += w;
      }
    }
  });

/** Tela con lentejuela: puntos claros y oscuros muy juntos. */
export const lentejuela = () =>
  lienzo(256, 256, (c, azar) => {
    c.fillStyle = "#c4c4c4";
    c.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 64; y++)
      for (let x = 0; x < 64; x++) {
        const v = azar();
        const l = v > 0.9 ? 255 : 158 + v * 74;
        c.fillStyle = `rgb(${l} ${l} ${l})`;
        c.beginPath();
        c.arc(x * 4 + 2 + (y % 2) * 2, y * 4 + 2, 2.1, 0, 7);
        c.fill();
      }
  });

/** Halo redondo para focos, letras y reflejos de la esfera. */
export const halo = () =>
  lienzo(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgb(255 255 255 / 1)");
    g.addColorStop(0.08, "rgb(255 255 255 / 0.95)");
    g.addColorStop(0.18, "rgb(255 255 255 / 0.32)");
    g.addColorStop(0.45, "rgb(255 255 255 / 0.08)");
    g.addColorStop(1, "rgb(255 255 255 / 0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });

/** Resplandor suave para muros y piso. */
export const resplandor = () =>
  lienzo(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgb(255 255 255 / 0.9)");
    g.addColorStop(0.4, "rgb(255 255 255 / 0.36)");
    g.addColorStop(1, "rgb(255 255 255 / 0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
