import { DoubleSide, MeshPhysicalMaterial, MeshStandardMaterial } from "three";
import { lentejuela } from "./texturas";

/** Acabados del mobiliario. Los comparten el salón y la vitrina de piezas. */
export function crearMateriales() {
  const s = (p: ConstructorParameters<typeof MeshStandardMaterial>[0]) => new MeshStandardMaterial(p);
  return {
    oro: s({ color: "#d9a243", metalness: 0.92, roughness: 0.3, envMapIntensity: 2.4 }),
    blanco: s({ color: "#f6f3ee", roughness: 0.42 }),
    cojin: s({ color: "#f8f4ec", roughness: 0.8 }),
    mono: s({ color: "#7a1230", roughness: 0.6, side: DoubleSide }),
    mantel: s({ color: "#f3eee7", roughness: 0.92, side: DoubleSide }),
    camino: s({ color: "#7a1230", roughness: 0.75 }),
    caminoBrillo: s({ color: "#c98f55", roughness: 0.38, metalness: 0, map: lentejuela(), envMapIntensity: 2 }),
    servilleta: s({ color: "#7a1230", roughness: 0.85, flatShading: true }),
    loza: s({ color: "#fffdf8", roughness: 0.18, envMapIntensity: 1.3 }),
    vidrio: new MeshPhysicalMaterial({ color: "#ffffff", roughness: 0.05, transparent: true, opacity: 0.3, envMapIntensity: 3, depthWrite: false }),
    hojas: s({ color: "#4f7a3c", roughness: 0.75, side: DoubleSide }),
    flor0: s({ color: "#f08fb3", roughness: 0.8 }),
    flor1: s({ color: "#f9cbdb", roughness: 0.8 }),
    flor2: s({ color: "#e06a98", roughness: 0.8 }),
    globo: s({ color: "#ffffff", roughness: 0.22, envMapIntensity: 1.5 }),
    letra: s({ color: "#fff7ea", roughness: 0.4, emissive: "#ffca85", emissiveIntensity: 0.22 }),
    luminoso: s({ color: "#dffaff", roughness: 0.5, emissive: "#35d3e8", emissiveIntensity: 0.6, side: DoubleSide }),
    concreto: s({ color: "#a9a5a2", roughness: 0.8 }),
    viga: s({ color: "#e9e6e2", roughness: 0.9 }),
    plafon: s({ color: "#77737a", roughness: 0.9 }),
    negro: s({ color: "#17131a", roughness: 0.16, envMapIntensity: 1.6 }),
  };
}

export type Materiales = ReturnType<typeof crearMateriales>;
