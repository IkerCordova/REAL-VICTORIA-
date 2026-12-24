/** Vitrina giratoria: muestra una pieza de mobiliario a la vez. */
import {
  ACESFilmicToneMapping,
  AdditiveBlending,
  Box3,
  BufferGeometry,
  Color,
  Group,
  HemisphereLight,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  PCFShadowMap,
  PerspectiveCamera,
  PMREMGenerator,
  PlaneGeometry,
  Points,
  PointsMaterial,
  Scene,
  ShadowMaterial,
  SphereGeometry,
  SpotLight,
  type Material,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import type { ClavePieza } from "@/content/mobiliario";
import { type Color as ColorFiesta, colores } from "@/lib/diseno";
import { crearMateriales } from "./materiales";
import * as piezas from "./mobiliario";
import { halo, resplandor } from "./texturas";

export class Vitrina {
  private motor: WebGLRenderer;
  private escena = new Scene();
  private camara = new PerspectiveCamera(30, 1, 0.05, 40);
  private mat = crearMateriales();
  private halo = halo();
  private plato = new Group();
  private suelo = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ map: resplandor(), color: "#8a3346", transparent: true, opacity: 0.8, depthWrite: false }));
  private sale?: Group;
  private entra = 1;
  private giro = 0.5;
  private impulso = 0;
  private sujeto = false;
  private cuadro = 0;
  private anterior = 0;
  private visible = false;
  private viva = true;
  /** Medio alto y medio ancho de la pieza, en metros. */
  private meta = new Vector2(1, 1);
  private medida = new Vector2(1, 1);
  private centro = new Vector3(0, 0.5, 0);
  private camaraCentro = new Vector3(0, 0.5, 0);

  constructor(
    private lienzo: HTMLCanvasElement,
    private op: { modesto: boolean; calma: boolean },
  ) {
    const motor = new WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true });
    this.motor = motor;
    motor.setPixelRatio(Math.min(devicePixelRatio, op.modesto ? 1.5 : 2));
    motor.toneMapping = ACESFilmicToneMapping;
    motor.toneMappingExposure = 1.1;
    motor.shadowMap.enabled = true;
    motor.shadowMap.type = PCFShadowMap;
    const pmrem = new PMREMGenerator(motor);
    this.escena.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.escena.environmentIntensity = 0.5;
    pmrem.dispose();

    const luz = new SpotLight("#ffe2b8", 3.4, 0, 0.5, 0.7, 0);
    luz.position.set(2.6, 6, 3.4);
    luz.castShadow = true;
    luz.shadow.mapSize.setScalar(1536);
    luz.shadow.normalBias = 0.012;
    luz.shadow.bias = -0.0003;
    luz.shadow.radius = 5;
    const contra = new SpotLight("#c04a6a", 3, 0, 0.6, 0.8, 0);
    contra.position.set(-4, 3, -4);
    this.escena.add(luz, luz.target, contra, contra.target, new HemisphereLight("#ffe9d2", "#3a1420", 0.5));

    // Solo se ven la sombra y un resplandor: la pieza flota en el fondo de la página.
    const piso = new Mesh(new PlaneGeometry(14, 14).rotateX(-Math.PI / 2), new ShadowMaterial({ color: "#060103", opacity: 0.62 }));
    piso.receiveShadow = true;
    piso.position.y = 0.002;
    this.suelo.rotation.x = -Math.PI / 2;
    this.escena.add(this.suelo, piso, this.plato);
  }

  private pieza(clave: ClavePieza, color: ColorFiesta): Group {
    const m = this.mat;
    const c = colores[color];
    m.mantel.color.set(c.mantel);
    m.camino.color.set(c.camino);
    m.caminoBrillo.color.set(c.camino);
    m.servilleta.color.set(c.camino);
    m.mono.color.set(c.muestra);
    c.flores.forEach((f, i) => m[`flor${i as 0 | 1 | 2}`].color.set(f));

    const g = new Group();
    const poner = (geo: BufferGeometry, mat: Material, y = 0) => {
      const malla = new Mesh(geo, mat);
      malla.castShadow = malla.receiveShadow = true;
      malla.position.y = y;
      g.add(malla);
      return malla;
    };
    const centro = (tipo: "alto" | "base" | "florero") => {
      const p = piezas.centroDeMesa(tipo);
      const y = -piezas.MESA.alto - 0.008;
      poner(p.base, p.acabado === "oro" ? m.oro : p.acabado === "vidrio" ? m.vidrio : m.blanco, y);
      poner(p.hojas, m.hojas, y);
      p.flores.forEach((f, i) => poner(f, m[`flor${i as 0 | 1 | 2}`], y));
    };

    if (clave === "sillaDorada" || clave === "sillaTiffany") {
      const s = clave === "sillaDorada" ? piezas.sillaDorada() : piezas.sillaTiffany();
      poner(s.marco, clave === "sillaDorada" ? m.oro : m.blanco);
      poner(s.cojin, m.cojin);
      if (s.mono) poner(s.mono, m.mono);
    } else if (clave === "arbol") centro("alto");
    else if (clave === "base") centro("base");
    else if (clave === "florero") centro("florero");
    else if (clave === "mesa") {
      poner(piezas.mantel(), m.mantel);
      poner(piezas.camino(), c.brillo ? m.caminoBrillo : m.camino);
      const puestos = [-0.87, -0.29, 0.29, 0.87].flatMap((x) => [
        [x, 0.42, 0],
        [x, -0.42, Math.PI],
      ]);
      for (const [x, z, giro] of puestos) {
        const en = new Matrix4().makeRotationY(giro).setPosition(x, piezas.MESA.alto + 0.004, z);
        poner(piezas.plato().applyMatrix4(en), m.loza);
        poner(piezas.servilleta().applyMatrix4(en), m.servilleta);
        poner(piezas.vaso().applyMatrix4(en).translate(giro ? -0.16 : 0.16, 0, giro ? 0.14 : -0.14), m.vidrio);
      }
      const p = piezas.centroDeMesa("bajo");
      poner(p.base, m.oro);
      poner(p.hojas, m.hojas);
      p.flores.forEach((f, i) => poner(f, m[`flor${i as 0 | 1 | 2}`]));
    } else if (clave === "letras") {
      const l = piezas.letrasGigantes("XV")!;
      poner(l.cuerpo, m.letra);
      g.add(new Points(new BufferGeometry().setFromPoints(l.focos), new PointsMaterial({ map: this.halo, color: "#ffd28f", size: 0.36, transparent: true, blending: AdditiveBlending, depthWrite: false })));
    } else if (clave === "lounge") poner(piezas.salaLuminosa(), m.luminoso);
    else {
      const tonos = [c.muestra, c.flores[1], "#ffffff", c.flores[0], "#d9a94f"];
      const mats = tonos.map((t) => {
        const mat = m.globo.clone();
        mat.color = new Color(t);
        return mat;
      });
      const grupos: BufferGeometry[][] = tonos.map(() => []);
      for (const { p, r, color: i } of piezas.arcoDeGlobos()) grupos[i].push(new SphereGeometry(r, 16, 12).scale(1, 1.1, 1).translate(p.x, p.y, p.z));
      grupos.forEach((lista, i) => lista.length && poner(piezas.unir(lista), mats[i]));
    }
    return g;
  }

  mostrar(clave: ClavePieza, color: ColorFiesta) {
    this.limpiar(this.sale);
    this.sale = undefined;
    const previa = this.plato.children[0] as Group | undefined;
    const g = this.pieza(clave, color);
    if (previa) this.limpiar(previa);
    this.plato.add(g);
    const caja = new Box3().setFromObject(g);
    const t = caja.getSize(new Vector3());
    this.centro.set(0, t.y / 2, 0);
    this.meta.set(t.y / 2, Math.hypot(t.x, t.z) / 2);
    if (!previa || this.op.calma) {
      this.medida.copy(this.meta);
      this.camaraCentro.copy(this.centro);
    }
    this.entra = this.op.calma ? 1 : 0;
    this.giro = clave === "letras" || clave === "globos" ? -0.35 : clave === "sillaTiffany" || clave === "sillaDorada" ? 3.75 : 0.5;
    this.impulso = 0;
    this.pedir();
  }

  private limpiar(g?: Group) {
    if (!g) return;
    g.removeFromParent();
    g.traverse((o) => {
      if (o instanceof Mesh || o instanceof Points) o.geometry.dispose();
    });
  }

  sujetar(si: boolean) {
    this.sujeto = si;
    this.pedir();
  }

  girar(dx: number) {
    this.giro += dx;
    this.impulso = dx * 40;
    this.pedir();
  }

  medir() {
    const { clientWidth: w, clientHeight: h } = this.lienzo;
    if (!w || !h) return;
    this.motor.setSize(w, h, false);
    this.camara.aspect = w / h;
    this.pedir();
  }

  activar(si: boolean) {
    this.visible = si;
    if (si) this.pedir();
  }

  private pedir() {
    if (this.cuadro || !this.viva || !this.visible) return;
    this.anterior = performance.now();
    this.cuadro = requestAnimationFrame(this.pintar);
  }

  private pintar = (ahora: number) => {
    this.cuadro = 0;
    if (!this.viva || !this.visible) return;
    const dt = Math.min(0.05, (ahora - this.anterior) / 1000);
    this.anterior = ahora;
    const ritmo = this.op.calma ? 0 : 0.32;
    if (!this.sujeto) {
      this.impulso += (ritmo - this.impulso) * (1 - Math.exp(-dt * 2.2));
      this.giro += this.impulso * dt;
    }
    this.entra = Math.min(1, this.entra + dt / 0.8);
    const e = 1 - (1 - this.entra) ** 4;
    this.plato.rotation.y = this.giro - (1 - e) * 1.6;
    this.plato.scale.setScalar(0.82 + 0.18 * e);
    const k = 1 - Math.exp(-dt * 6);
    this.medida.lerp(this.meta, k);
    this.camaraCentro.lerp(this.centro, k);
    const { x: alto, y: ancho } = this.medida;
    const lejos = Math.max(alto * 1.22 + ancho * 0.32, (ancho * 1.1) / this.camara.aspect) / Math.tan((15 * Math.PI) / 180) + ancho * 0.5;
    this.suelo.scale.setScalar(ancho * 6.5);
    this.camara.position.set(0, this.camaraCentro.y + lejos * 0.24, lejos * 0.97);
    this.camara.lookAt(this.camaraCentro);
    this.camara.updateProjectionMatrix();
    this.motor.render(this.escena, this.camara);
    if (!this.op.calma || this.entra < 1 || this.sujeto) this.cuadro = requestAnimationFrame(this.pintar);
  };

  soltar() {
    this.viva = false;
    cancelAnimationFrame(this.cuadro);
    this.limpiar(this.plato.children[0] as Group | undefined);
    for (const mat of Object.values(this.mat)) mat.dispose();
    this.motor.dispose();
    this.motor.forceContextLoss();
  }
}

