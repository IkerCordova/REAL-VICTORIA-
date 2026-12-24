/**
 * Recreación del salón y su patio, con el mobiliario que aparece en las fotos
 * de eventos reales. Las medidas son aproximadas: sirve para imaginar el
 * evento, no como plano.
 */
import {
  ACESFilmicToneMapping,
  AdditiveBlending,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CircleGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DoubleSide,
  Euler,
  Fog,
  Group,
  HemisphereLight,
  IcosahedronGeometry,
  InstancedMesh,
  LineBasicMaterial,
  LineSegments,
  type Material,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  type Object3D,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  PointLight,
  Points,
  PointsMaterial,
  Quaternion,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  SpotLight,
  SRGBColorSpace,
  type Texture,
  TextureLoader,
  Vector3,
  WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
import marmol from "@/assets/salon/marmol.jpg";
import muroVerde from "@/assets/salon/muro-verde.jpg";
import { type Centro, colores, type Diseno, type Luz, type Silla } from "@/lib/diseno";
import { crearMateriales, type Materiales } from "./materiales";
import * as piezas from "./mobiliario";
import * as texturas from "./texturas";

export type Vista = "general" | "mesa" | "pista" | "patio";

const ANCHO = 18;
const LARGO = 22;
const ALTO = 5.2;
const PATIO = -0.45;

/** `gira`: la cámara rodea un punto. Si no, se queda en su lugar y mira. */
const vistas: Record<Vista, { desde: [number, number, number]; hacia: [number, number, number]; fov: number; gira: boolean; giro: number; altura: [number, number] }> = {
  general: { desde: [8.6, 15, 26.4], hacia: [-1.1, -1.5, 1.3], fov: 40, gira: true, giro: 0.75, altura: [-0.24, 0.42] },
  mesa: { desde: [-8.2, 1.78, -0.75], hacia: [-5.75, 0.9, -3.2], fov: 50, gira: true, giro: 0.5, altura: [-0.12, 0.45] },
  pista: { desde: [0, 1.6, 2.1], hacia: [0, 1.75, -11], fov: 58, gira: false, giro: 1.35, altura: [-0.22, 0.4] },
  patio: { desde: [-1.6, 1.25, 25.4], hacia: [0.5, 2.1, 10], fov: 56, gira: false, giro: 0.6, altura: [-0.2, 0.35] },
};

const ambientes: Record<Luz, { sol: string; fuerza: number; cielo: string; suelo: string; base: number; muro: string; acento: string; acentoFuerza: number; foco: string; entorno: number }> = {
  calida: { sol: "#ffd9a6", fuerza: 1.75, cielo: "#ffcf9a", suelo: "#5a3020", base: 0.34, muro: "#ff9f45", acento: "#ff8a35", acentoFuerza: 15, foco: "#ffd9a0", entorno: 0.3 },
  violeta: { sol: "#f1d3ff", fuerza: 0.98, cielo: "#8b4dff", suelo: "#3c1258", base: 0.42, muro: "#9a45ff", acento: "#b02bff", acentoFuerza: 26, foco: "#dcb0ff", entorno: 0.2 },
  azul: { sol: "#f3ecff", fuerza: 1.15, cielo: "#5f82ff", suelo: "#16235c", base: 0.4, muro: "#2f55ff", acento: "#2450ff", acentoFuerza: 27, foco: "#cfdcff", entorno: 0.24 },
  fiesta: { sol: "#fff0f2", fuerza: 0.78, cielo: "#7a55ff", suelo: "#3a0c38", base: 0.36, muro: "#ff2f8f", acento: "#ff2478", acentoFuerza: 24, foco: "#ffc4e4", entorno: 0.18 },
};

type Grupo = { mallas: InstancedMesh[]; base: Matrix4[]; retraso: number[]; desde: number };

const m4 = new Matrix4();
const v1 = new Vector3();
const v2 = new Vector3();
const q1 = new Quaternion();
const uno = new Vector3(1, 1, 1);
const c1 = new Color();

const matriz = (x: number, y: number, z: number, giro = 0, escala = 1) =>
  new Matrix4().compose(new Vector3(x, y, z), new Quaternion().setFromEuler(new Euler(0, giro, 0)), new Vector3(escala, escala, escala));

/** Veinte lugares para mesas, primero los más cercanos a la pista. */
const lugares: [number, number][] = [
  [6.3, -2.75], [-6.3, -2.75], [6.3, -5.6], [-6.3, -5.6], [6.3, 0.1], [-6.3, 0.1],
  [2.1, 3.55], [-2.1, 3.55], [6.3, 3.55], [-6.3, 3.55], [6.3, -8.45], [-6.3, -8.45],
  [2.1, 6.4], [-2.1, 6.4], [6.3, 6.4], [-6.3, 6.4], [2.1, 9.2], [-2.1, 9.2], [6.3, 9.2], [-6.3, 9.2],
];

const reflejo = {
  name: "PisoPulido",
  uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, fuerza: { value: 1 } },
  vertexShader: `uniform mat4 textureMatrix; varying vec4 vUv; varying vec3 vM;
void main(){ vUv=textureMatrix*vec4(position,1.); vM=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform vec3 color; uniform sampler2D tDiffuse; uniform float fuerza; varying vec4 vUv; varying vec3 vM;
float azar(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
void main(){
  vec2 p=vUv.xy/vUv.w; vec3 v=normalize(cameraPosition-vM); float f=.05+.62*pow(1.-clamp(v.y,0.,1.),2.6);
  float a=azar(gl_FragCoord.xy)*6.283; vec3 s=vec3(0.);
  for(int i=0;i<10;i++){ float k=float(i)+.5; float r=sqrt(k/10.)*.013; float t=a+k*2.4; s+=min(texture2D(tDiffuse,p+vec2(cos(t)*r*.55,sin(t)*r*1.5)).rgb,vec3(1.3)); }
  vec2 l=fract(vM.xz/.6); float junta=step(.012,l.x)*step(.012,l.y);
  gl_FragColor=vec4(s/10.*f*fuerza*.62*color*mix(.35,1.,junta),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,
};

export class SalonVirtual {
  private motor: WebGLRenderer;
  private escena = new Scene();
  private camara = new PerspectiveCamera(40, 1, 0.1, 90);
  private mat: Materiales;
  private luces: { sol: SpotLight; cielo: HemisphereLight; acentos: PointLight[]; robots: SpotLight[]; patio: PointLight };
  private brillos: MeshBasicMaterial[] = [];
  private puntosTecho!: PointsMaterial;
  private esfera!: Mesh;
  private destellos!: Points;
  private rayos: Mesh[] = [];
  private espejo?: Reflector;
  private grupos: Record<string, Grupo | undefined> = {};
  private letras = new Group();
  private techo: Object3D[] = [];
  private halo: Texture;
  private sala!: Mesh;
  private resplandorSala!: Mesh;
  private metas = new Map<Color, Color>();
  private diseno?: Diseno;
  private vista: Vista = "general";
  private desde = new Vector3();
  private hacia = new Vector3();
  private fov = 40;
  private origen = { desde: new Vector3(), hacia: new Vector3(), fov: 40, t: 1 };
  private giro = { x: 0, y: 0, mx: 0, my: 0 };
  private cuadro = 0;
  private anterior = 0;
  private hasta = 0;
  private visible = false;
  private viva = true;
  private sombras = 3;
  private lentos = 0;
  private densidad: number;

  constructor(
    private lienzo: HTMLCanvasElement,
    private op: { modesto: boolean; calma: boolean },
  ) {
    const motor = new WebGLRenderer({ canvas: lienzo, antialias: true, powerPreference: "high-performance" });
    this.motor = motor;
    this.densidad = Math.min(devicePixelRatio, op.modesto ? 1.5 : 2);
    motor.setPixelRatio(this.densidad);
    motor.toneMapping = ACESFilmicToneMapping;
    motor.toneMappingExposure = 1.02;
    motor.shadowMap.enabled = true;
    motor.shadowMap.type = PCFShadowMap;
    motor.shadowMap.autoUpdate = false;

    const pmrem = new PMREMGenerator(motor);
    this.escena.environment = pmrem.fromScene(new RoomEnvironment(), 0.05).texture;
    pmrem.dispose();
    this.escena.background = new Color("#12060a");
    this.escena.fog = new Fog("#12060a", 34, 62);

    const sol = new SpotLight("#fff", 2, 0, 0.86, 0.55, 0);
    sol.position.set(2.5, 14.5, 1.5);
    sol.target.position.set(0, 0, -0.5);
    sol.castShadow = true;
    sol.shadow.mapSize.setScalar(op.modesto ? 1536 : 2560);
    sol.shadow.camera.near = 6;
    sol.shadow.camera.far = 22;
    sol.shadow.bias = -0.0004;
    sol.shadow.normalBias = 0.025;
    sol.shadow.radius = 4;
    const cielo = new HemisphereLight("#fff", "#000", 0.5);
    const acentos = (
      [
        [-3.4, 2.2, -8.8],
        [3.4, 2.2, -8.8],
        [-7.6, 3.6, 4],
        [7.6, 3.6, 4],
      ] as const
    ).map(([x, y, z]) => {
      const l = new PointLight("#fff", 10, 13, 1.7);
      l.position.set(x, y, z);
      return l;
    });
    const patio = new PointLight("#ffbe78", 78, 30, 1.45);
    patio.position.set(-2.5, 4.4, 17.5);
    const robots = [0, 1, 2].map((i) => {
      const l = new SpotLight(["#ff2f86", "#4d5bff", "#22d3b4"][i], 0, 16, 0.3, 0.7, 1);
      l.position.set((i - 1) * 3.4, 4.9, -2.5);
      this.escena.add(l.target);
      return l;
    });
    this.escena.add(sol, sol.target, cielo, ...acentos, patio, ...robots);
    this.luces = { sol, cielo, acentos, robots, patio };

    this.halo = texturas.halo();
    this.mat = crearMateriales();
    this.arquitectura();
    this.patio();
    this.fiesta();
    this.escena.add(this.letras);
    this.irA("general", true);
    lienzo.addEventListener("webglcontextlost", this.alPerder);
  }

  private alPerder = (e: Event) => {
    e.preventDefault();
    this.viva = false;
    this.lienzo.dispatchEvent(new Event("salon:perdido"));
  };

  private malla(g: BufferGeometry, mat: Material, sombra: "echa" | "recibe" | "ambas" | "no" = "ambas") {
    const malla = new Mesh(g, mat);
    malla.castShadow = sombra === "echa" || sombra === "ambas";
    malla.receiveShadow = sombra === "recibe" || sombra === "ambas";
    malla.matrixAutoUpdate = false;
    malla.updateMatrix();
    this.escena.add(malla);
    return malla;
  }

  private resplandor(w: number, h: number, x: number, y: number, z: number, color: string, opacidad: number, giro: [number, number, number] = [0, 0, 0]) {
    const mat = new MeshBasicMaterial({ map: this.suave, color, transparent: true, opacity: opacidad, blending: AdditiveBlending, depthWrite: false, fog: false });
    const malla = new Mesh(new PlaneGeometry(w, h), mat);
    malla.position.set(x, y, z);
    malla.rotation.set(...giro);
    this.escena.add(malla);
    return malla;
  }

  private suave!: Texture;

  // -------------------------------------------------------------- arquitectura

  private arquitectura() {
    this.suave = texturas.resplandor();
    const cargar = new TextureLoader();
    const alLlegar = () => this.pedir(1500);
    const real = (src: string) => {
      const t = cargar.load(src, alLlegar);
      t.colorSpace = SRGBColorSpace;
      t.anisotropy = 8;
      return t;
    };

    const piso = texturas.piso();
    piso.repeat.set(ANCHO / 2.4, LARGO / 2.4);
    this.malla(
      new PlaneGeometry(ANCHO, LARGO).rotateX(-Math.PI / 2),
      new MeshStandardMaterial({ map: piso, color: "#d6cabb", roughness: 0.48, envMapIntensity: 0.5 }),
      "recibe",
    );
    if (!this.op.modesto) {
      const espejo = new Reflector(new PlaneGeometry(ANCHO, LARGO), { textureWidth: 1024, textureHeight: 768, color: 0xffffff, multisample: 0, shader: reflejo });
      const mat = espejo.material as ShaderMaterial;
      mat.transparent = true;
      mat.blending = AdditiveBlending;
      mat.depthWrite = false;
      espejo.rotation.x = -Math.PI / 2;
      espejo.position.y = 0.004;
      this.escena.add(espejo);
      this.espejo = espejo;
    }

    // Muro principal con nicho de mármol y luz por detrás.
    const claro = texturas.muroClaro();
    claro.repeat.set(9, 3.4);
    const muroClaro = new MeshStandardMaterial({ map: claro, color: "#cfcac6", roughness: 0.85 });
    const fondo = -LARGO / 2;
    this.malla(new PlaneGeometry(ANCHO, ALTO).translate(0, ALTO / 2, fondo), new MeshStandardMaterial({ color: "#8d8790", roughness: 0.9 }), "recibe");
    const tMarmol = real(marmol.src);
    this.malla(new PlaneGeometry(7.4, 3.1).translate(0, 1.6, fondo + 0.09), new MeshStandardMaterial({ map: tMarmol, roughness: 0.16, envMapIntensity: 0.8 }), "recibe");
    for (const [w, h, x, y] of [[7.7, 0.07, 0, 3.22], [0.07, 3.2, -3.82, 1.62], [0.07, 3.2, 3.82, 1.62]]) {
      const mat = new MeshBasicMaterial({ color: "#fff" });
      this.brillos.push(mat);
      this.malla(new BoxGeometry(w, h, 0.06).translate(x, y, fondo + 0.1), mat, "no");
    }
    for (const [w, h, x, y, o] of [[11.5, 3.6, 0, 3.3, 0.75], [4.6, 6, -4, 1.7, 0.6], [4.6, 6, 4, 1.7, 0.6]]) {
      const r = this.resplandor(w, h, x, y, fondo + 0.05, "#fff", o);
      this.brillos.push(r.material as MeshBasicMaterial);
    }
    const charco = this.resplandor(10, 4.4, 0, 0.012, fondo + 2.1, "#fff", 0.12, [-Math.PI / 2, 0, 0]);
    this.brillos.push(charco.material as MeshBasicMaterial);

    // Muros laterales: piezas claras de un lado, madera y mármol negro del otro.
    this.malla(new PlaneGeometry(LARGO, ALTO).rotateY(Math.PI / 2).translate(-ANCHO / 2, ALTO / 2, 0), muroClaro, "recibe");
    const madera = texturas.madera();
    madera.repeat.set(3, 1);
    const tablones = new MeshStandardMaterial({ map: madera, color: "#d8b79a", roughness: 0.6 });
    for (let i = 0; i < 4; i++) {
      const z = fondo + 2.75 + i * 5.5;
      this.malla(new PlaneGeometry(3.4, ALTO).rotateY(-Math.PI / 2).translate(ANCHO / 2, ALTO / 2, z - 1.05), tablones, "recibe");
      this.malla(new PlaneGeometry(2.1, ALTO).rotateY(-Math.PI / 2).translate(ANCHO / 2, ALTO / 2, z + 1.7), this.mat.negro, "recibe");
      for (const lado of [-1, 1]) {
        const x = lado * (ANCHO / 2 - 0.03);
        const r = this.resplandor(1.9, 4.4, x, 2.5, z - 1, "#ffb469", 0.62, [0, (-lado * Math.PI) / 2, 0]);
        r.renderOrder = 1;
        this.malla(new CylinderGeometry(0.055, 0.055, 0.26, 12).translate(x - lado * 0.06, 2.5, z - 1), new MeshBasicMaterial({ color: "#ffdba6" }), "no");
      }
    }

    // Columnas redondas.
    const columna = new CylinderGeometry(0.2, 0.2, ALTO, 24).translate(0, ALTO / 2, 0);
    const columnas = new InstancedMesh(columna, this.mat.concreto, 8);
    [-7.05, -1.3, 4.95, 10.75].forEach((z, i) => {
      columnas.setMatrixAt(i * 2, matriz(-4.2, 0, z));
      columnas.setMatrixAt(i * 2 + 1, matriz(4.2, 0, z));
    });
    columnas.castShadow = columnas.receiveShadow = true;
    this.escena.add(columnas);

    // Techo: solo se ve desde adentro. Vigas claras y plafones con focos.
    this.techo.push(this.malla(new PlaneGeometry(ANCHO, LARGO).rotateX(Math.PI / 2).translate(0, ALTO, 0), this.mat.viga, "no"));
    const focos: number[] = [];
    for (const x of [-6.3, 0, 6.3])
      for (let k = 0; k < 4; k++) {
        const z = fondo + 2.75 + k * 5.5;
        const w = x ? 3.7 : 6.6;
        this.techo.push(
          this.malla(new PlaneGeometry(w, 4.5).rotateX(Math.PI / 2).translate(x, ALTO - 0.34, z), this.mat.plafon, "no"),
          this.malla(cantos(w, 0.34, 4.5).translate(x, ALTO - 0.17, z), this.mat.viga, "no"),
        );
        for (const sx of [-1, 1]) for (const sz of [-1, 0, 1]) focos.push(x + sx * (w / 2 - 0.5), ALTO - 0.35, z + sz * 1.7);
      }
    const discos = new InstancedMesh(new CircleGeometry(0.085, 16).rotateX(Math.PI / 2), new MeshBasicMaterial({ color: "#fff3dc" }), focos.length / 3);
    for (let i = 0; i < focos.length / 3; i++) discos.setMatrixAt(i, matriz(focos[i * 3], focos[i * 3 + 1] - 0.005, focos[i * 3 + 2]));
    const interior = new BufferGeometry();
    interior.setAttribute("position", new BufferAttribute(new Float32Array(focos), 3));
    this.puntosTecho = new PointsMaterial({ map: this.halo, size: 1.15, transparent: true, opacity: 0.85, blending: AdditiveBlending, depthWrite: false });
    const techo = new Points(interior, this.puntosTecho);
    this.techo.push(discos, techo);
    this.escena.add(discos, techo);

    // Remate de la fachada hacia el patio.
    this.techo.push(this.malla(new BoxGeometry(ANCHO + 0.4, 0.62, 0.3).translate(0, ALTO + 0.05, LARGO / 2), this.mat.viga, "no"));

    // Escalinata iluminada hacia el patio.
    const led = new MeshBasicMaterial({ color: "#ffd08a" });
    for (let i = 0; i < 3; i++) {
      const y = -0.15 * (i + 1);
      this.malla(new BoxGeometry(ANCHO, 0.15, 0.42).translate(0, y + 0.075 - 0.001, LARGO / 2 + 0.21 + i * 0.4), this.mat.viga, "recibe");
      this.malla(new BoxGeometry(ANCHO - 0.4, 0.02, 0.02).translate(0, y + 0.12, LARGO / 2 + 0.43 + i * 0.4), led, "no");
    }
    this.resplandor(ANCHO, 2.6, 0, PATIO + 0.02, LARGO / 2 + 1.9, "#ffae5a", 0.42, [-Math.PI / 2, 0, 0]);
  }

  // --------------------------------------------------------------------- patio

  private patio() {
    const z0 = LARGO / 2 + 1.2;
    const fondo = 16;
    const centro = z0 + fondo / 2;
    const adoquin = texturas.adoquin();
    adoquin.repeat.set(9, 8);
    this.malla(new PlaneGeometry(ANCHO, fondo).rotateX(-Math.PI / 2).translate(0, PATIO, centro), new MeshStandardMaterial({ map: adoquin, color: "#b9a797", roughness: 0.95 }), "recibe");
    const cesped = texturas.cesped();
    cesped.repeat.set(5, 6);
    this.malla(new BoxGeometry(9.4, 0.05, 12.6).translate(-1.4, PATIO + 0.025, centro + 0.6), new MeshStandardMaterial({ map: cesped, color: "#dcebd2", roughness: 1 }), "recibe");

    const piedra = texturas.piedra();
    piedra.repeat.set(6, 2);
    const muro = new MeshStandardMaterial({ map: piedra, color: "#cfc8c2", roughness: 0.95 });
    this.malla(new PlaneGeometry(fondo, 4.4).rotateY(Math.PI / 2).translate(-ANCHO / 2, PATIO + 2.2, centro), muro, "no");
    this.malla(new PlaneGeometry(fondo, 4.4).rotateY(-Math.PI / 2).translate(ANCHO / 2, PATIO + 2.2, centro), muro, "no");
    this.malla(new PlaneGeometry(ANCHO, 4.4).rotateY(Math.PI).translate(0, PATIO + 2.2, z0 + fondo), muro, "no");

    // El muro verde es una foto real del patio.
    const t = new TextureLoader().load(muroVerde.src, () => this.pedir(1500));
    t.colorSpace = SRGBColorSpace;
    this.malla(new PlaneGeometry(3.75, 4.1).rotateY(Math.PI / 2).translate(-ANCHO / 2 + 0.06, PATIO + 2.05, z0 + 4.2), new MeshBasicMaterial({ map: t, color: "#d5cdc6" }), "no");
    this.resplandor(7, 5.4, -ANCHO / 2 + 0.09, PATIO + 3.1, z0 + 4.2, "#ff9c45", 0.3, [0, Math.PI / 2, 0]);

    // Luces colgantes en zigzag.
    const focos: number[] = [];
    const cable: number[] = [];
    const tramos = 13;
    for (let i = 0; i < tramos; i++) {
      const za = z0 + 0.3 + (i / tramos) * (fondo - 0.8);
      const zb = za + fondo / tramos;
      const a = new Vector3(i % 2 ? ANCHO / 2 : -ANCHO / 2, 4.5, za);
      const b = new Vector3(i % 2 ? -ANCHO / 2 : ANCHO / 2, 4.5, zb);
      for (let k = 0; k <= 34; k++) {
        const s = k / 34;
        const p = a.clone().lerp(b, s);
        p.y -= Math.sin(s * Math.PI) * 0.75;
        focos.push(p.x, p.y, p.z);
        if (k) cable.push(...focos.slice(-6));
      }
    }
    const g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(new Float32Array(focos), 3));
    const mat = new PointsMaterial({ map: this.halo, color: "#ffc67a", size: 0.62, transparent: true, blending: AdditiveBlending, depthWrite: false });
    this.escena.add(new Points(g, mat));
    const hilo = new BufferGeometry();
    hilo.setAttribute("position", new BufferAttribute(new Float32Array(cable), 3));
    this.escena.add(new LineSegments(hilo, new LineBasicMaterial({ color: "#2a1c16" })));

    this.sala = this.malla(piezas.salaLuminosa().rotateY(-0.25).translate(-1.6, PATIO + 0.05, centro - 1.4), this.mat.luminoso, "no");
    this.resplandorSala = this.resplandor(7.5, 7, -1.6, PATIO + 0.06, centro - 1.4, "#3fdcef", 0.5, [-Math.PI / 2, 0, 0]);
  }

  // -------------------------------------------------------------------- fiesta

  private fiesta() {
    this.esfera = new Mesh(new IcosahedronGeometry(0.42, 5), new MeshStandardMaterial({ color: "#ffffff", metalness: 1, roughness: 0.08, flatShading: true, envMapIntensity: 5 }));
    this.esfera.position.set(0, 4.05, -3.6);
    const hilo = new Mesh(new CylinderGeometry(0.008, 0.008, 0.8, 5), this.mat.concreto);
    hilo.position.set(0, 4.8, -3.6);
    this.escena.add(this.esfera, hilo);

    const g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(new Float32Array(260 * 3), 3));
    this.destellos = new Points(g, new PointsMaterial({ map: this.halo, color: "#ffffff", size: 0.62, transparent: true, opacity: 0.75, blending: AdditiveBlending, depthWrite: false }));
    this.destellos.frustumCulled = false;
    this.escena.add(this.destellos);

    for (const luz of this.luces.robots) {
      const mat = new ShaderMaterial({
        uniforms: { color: { value: luz.color }, fuerza: { value: 0 } },
        vertexShader: "varying float v; void main(){ v=uv.y; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
        fragmentShader: "uniform vec3 color; uniform float fuerza; varying float v; void main(){ gl_FragColor=vec4(color*pow(v,2.2)*fuerza,1.); }",
        transparent: true,
        blending: AdditiveBlending,
        depthWrite: false,
        side: DoubleSide,
      });
      const rayo = new Mesh(new ConeGeometry(1.35, 5.4, 28, 1, true).translate(0, -2.7, 0).rotateX(-Math.PI / 2), mat);
      rayo.position.copy(luz.position);
      this.rayos.push(rayo);
      this.escena.add(rayo);
    }
  }

  private animarFiesta(t: number) {
    const pos = this.destellos.geometry.getAttribute("position") as BufferAttribute;
    const e = this.esfera.position;
    this.esfera.rotation.y = t * 0.35;
    for (let i = 0; i < pos.count; i++) {
      const y = 1 - (2 * (i + 0.5)) / pos.count;
      const a = i * 2.39996 + t * 0.35;
      const r = Math.sqrt(1 - y * y);
      const dx = Math.cos(a) * r;
      const dz = Math.sin(a) * r;
      const s = Math.min(
        (dx > 0 ? ANCHO / 2 - e.x : -ANCHO / 2 - e.x) / dx,
        (dz > 0 ? LARGO / 2 - e.z : -LARGO / 2 - e.z) / dz,
        (y > 0 ? ALTO - 0.36 - e.y : -e.y + 0.03) / y,
      );
      pos.setXYZ(i, e.x + dx * s * 0.99, e.y + y * s * 0.99, e.z + dz * s * 0.99);
    }
    pos.needsUpdate = true;
    this.luces.robots.forEach((luz, i) => {
      luz.target.position.set(Math.sin(t * 0.7 + i * 2.1) * 3.4, 0, -3.4 + Math.cos(t * 0.53 + i * 1.7) * 3.2);
      luz.target.updateMatrixWorld();
      this.rayos[i].lookAt(luz.target.position);
      this.rayos[i].rotateY(Math.PI);
    });
  }

  // ---------------------------------------------------------------- mobiliario

  private grupo(clave: string, partes: [BufferGeometry, Material, boolean][], base: Matrix4[], retraso: number[]) {
    const previo = this.grupos[clave];
    previo?.mallas.forEach((m) => {
      this.escena.remove(m);
      m.geometry.dispose();
      m.dispose();
    });
    const mallas = partes.map(([g, mat, sombra]) => {
      const malla = new InstancedMesh(g, mat, base.length);
      malla.castShadow = sombra;
      malla.receiveShadow = true;
      malla.frustumCulled = false;
      this.escena.add(malla);
      return malla;
    });
    const grupo: Grupo = { mallas, base, retraso, desde: this.op.calma ? -1e9 : performance.now() };
    this.grupos[clave] = grupo;
    this.asentar(grupo, performance.now());
  }

  /** Las piezas bajan y se acomodan una tras otra. Devuelve si ya terminó. */
  private asentar(g: Grupo, ahora: number) {
    let quieto = true;
    g.base.forEach((base, i) => {
      const t = Math.min(1, Math.max(0, (ahora - g.desde) / 1000 - g.retraso[i]) / 0.55);
      if (t < 1) quieto = false;
      const e = 1 - (1 - t) ** 4;
      base.decompose(v1, q1, v2);
      v1.y += (1 - e) * 0.9;
      m4.compose(v1, q1, v2.copy(uno).multiplyScalar(Math.max(0.0001, Math.min(1, t * 3))));
      if (t >= 1) m4.copy(base);
      for (const malla of g.mallas) malla.setMatrixAt(i, m4);
    });
    for (const malla of g.mallas) malla.instanceMatrix.needsUpdate = true;
    return quieto;
  }

  private acomodar(mesas: number, que: { mesas: boolean; silla?: Silla; centro?: Centro }) {
    const azar = piezas.sorteo(99);
    const puestos: { mesa: number; x: number; z: number; giro: number }[] = [];
    for (let i = 0; i < mesas; i++) {
      const [mx, mz] = lugares[i];
      for (const dx of [-0.87, -0.29, 0.29, 0.87]) puestos.push({ mesa: i, x: mx + dx, z: mz + 0.86, giro: 0 }, { mesa: i, x: mx + dx, z: mz - 0.86, giro: Math.PI });
      puestos.push({ mesa: i, x: mx + 1.46, z: mz, giro: Math.PI / 2 }, { mesa: i, x: mx - 1.46, z: mz, giro: -Math.PI / 2 });
    }
    const porMesa = lugares.slice(0, mesas).map(([x, z]) => matriz(x, 0, z));
    const demora = (i: number, extra: number) => i * 0.035 + extra;
    const m = this.mat;

    if (que.mesas) {
      this.grupo("mantel", [[piezas.mantel(), m.mantel, true]], porMesa, porMesa.map((_, i) => demora(i, 0)));
      const lugar = (haciaMesa: number, alLado: number) =>
        puestos.map(({ x, z, giro }) => matriz(x - Math.sin(giro) * haciaMesa + Math.cos(giro) * alLado, piezas.MESA.alto + 0.004, z - Math.cos(giro) * haciaMesa - Math.sin(giro) * alLado, giro));
      const tarde = puestos.map((p) => demora(p.mesa, 0.3));
      this.grupo("loza", [[piezas.plato(), m.loza, false], [piezas.servilleta(), m.servilleta, false]], lugar(0.44, 0), tarde);
      this.grupo("vasos", [[piezas.vaso(), m.vidrio, false]], lugar(0.58, 0.16), tarde);
    }
    if (que.mesas || !this.grupos.camino) this.ponerCamino(porMesa, porMesa.map((_, i) => demora(i, 0.12)));
    if (que.silla) {
      const partes = que.silla === "dorada" ? piezas.sillaDorada() : piezas.sillaTiffany();
      const lista: [BufferGeometry, Material, boolean][] = [
        [partes.marco, que.silla === "dorada" ? m.oro : m.blanco, true],
        [partes.cojin, m.cojin, true],
      ];
      if (partes.mono) lista.push([partes.mono, m.mono, true]);
      this.grupo("sillas", lista, puestos.map((p) => matriz(p.x, 0, p.z, p.giro + (azar() - 0.5) * 0.12)), puestos.map((p, i) => demora(p.mesa, 0.2 + (i % 10) * 0.012)));
    }
    if (que.centro) {
      const c = piezas.centroDeMesa(que.centro);
      this.grupo(
        "centros",
        [
          [c.base, c.acabado === "oro" ? m.oro : c.acabado === "vidrio" ? m.vidrio : m.blanco, true],
          [c.hojas, m.hojas, true],
          ...c.flores.map((g, i): [BufferGeometry, Material, boolean] => [g, m[`flor${i as 0 | 1 | 2}`], true]),
        ],
        lugares.slice(0, mesas).map(([x, z], i) => matriz(x, 0, z, i * 1.3)),
        porMesa.map((_, i) => demora(i, 0.34)),
      );
    }
  }

  private ponerCamino(base: Matrix4[], retraso: number[]) {
    const brillo = this.diseno ? colores[this.diseno.color].brillo : false;
    this.grupo("camino", [[piezas.camino(), brillo ? this.mat.caminoBrillo : this.mat.camino, false]], base, retraso);
  }

  private ponerLetras(texto: string) {
    this.letras.traverse((o) => {
      if (o instanceof Mesh || o instanceof Points) o.geometry.dispose();
    });
    this.letras.clear();
    const l = piezas.letrasGigantes(texto);
    if (!l) return;
    const cuerpo = new Mesh(l.cuerpo, this.mat.letra);
    cuerpo.castShadow = true;
    const g = new BufferGeometry().setFromPoints(l.focos);
    const focos = new Points(g, new PointsMaterial({ map: this.halo, color: "#ffd28f", size: 0.42, transparent: true, blending: AdditiveBlending, depthWrite: false }));
    const suelo = new Mesh(
      new PlaneGeometry(l.ancho + 2.4, 3).rotateX(-Math.PI / 2).translate(0, 0.014, 0.7),
      new MeshBasicMaterial({ map: this.suave, color: "#ffb765", transparent: true, opacity: 0.26, blending: AdditiveBlending, depthWrite: false }),
    );
    this.letras.add(cuerpo, focos, suelo);
    this.letras.scale.setScalar(Math.min(1, 7.2 / l.ancho));
    this.letras.position.set(0, 0, -8.3);
  }

  private ponerGlobos(d: Diseno) {
    const previo = this.grupos.globos;
    if (previo) {
      previo.mallas.forEach((m) => {
        this.escena.remove(m);
        m.geometry.dispose();
        m.dispose();
      });
      this.grupos.globos = undefined;
    }
    if (!d.globos) return;
    const c = colores[d.color];
    const tonos = [c.muestra, c.flores[1], "#ffffff", c.flores[0], "#d9a94f"];
    const arco = piezas.arcoDeGlobos();
    this.grupo(
      "globos",
      [[new SphereGeometry(1, 18, 14).scale(1, 1.1, 1), this.mat.globo, true]],
      arco.map(({ p, r }) => new Matrix4().compose(new Vector3(p.x, p.y, p.z - LARGO / 2 + 0.45), new Quaternion(), new Vector3(r, r, r))),
      arco.map((_, i) => 0.2 + i * 0.006),
    );
    arco.forEach(({ color }, i) => this.grupos.globos!.mallas[0].setColorAt(i, c1.set(tonos[color])));
  }

  // ------------------------------------------------------------------- control

  aplicar(d: Diseno) {
    const a = this.diseno;
    this.diseno = d;
    const c = colores[d.color];
    const mesas = Math.ceil(d.invitados / 10);
    const cambioMesas = !a || Math.ceil(a.invitados / 10) !== mesas;

    if (!a || a.color !== d.color) {
      const tela = c.camino;
      this.teñir(this.mat.mantel.color, c.mantel);
      this.teñir(this.mat.camino.color, tela);
      this.teñir(this.mat.caminoBrillo.color, tela);
      this.teñir(this.mat.servilleta.color, tela);
      this.teñir(this.mat.mono.color, c.muestra);
      c.flores.forEach((f, i) => this.teñir(this.mat[`flor${i as 0 | 1 | 2}`].color, f));
      if (a && !cambioMesas && colores[a.color].brillo !== c.brillo) {
        const g = this.grupos.camino!;
        this.ponerCamino(g.base, g.base.map((_, i) => i * 0.02));
      }
    }
    if (cambioMesas || !a || a.silla !== d.silla || a.centro !== d.centro)
      this.acomodar(mesas, {
        mesas: cambioMesas,
        silla: cambioMesas || a?.silla !== d.silla ? d.silla : undefined,
        centro: cambioMesas || a?.centro !== d.centro ? d.centro : undefined,
      });
    if (!a || a.letras.trim() !== d.letras.trim()) this.ponerLetras(d.letras.trim());
    if (!a || a.globos !== d.globos || (d.globos && a.color !== d.color)) this.ponerGlobos(d);
    this.sala.visible = this.resplandorSala.visible = d.lounge;
    if (!a || a.luz !== d.luz) this.iluminar(d.luz, !a);
    this.sombras = Math.max(this.sombras, 2);
    this.pedir(2600);
  }

  private teñir(color: Color, meta: string) {
    if (this.op.calma || !this.cuadro) color.set(meta);
    this.metas.set(color, new Color(meta));
  }

  private iluminar(luz: Luz, directo: boolean) {
    const a = ambientes[luz];
    const { sol, cielo, acentos, robots } = this.luces;
    this.teñir(sol.color, a.sol);
    this.teñir(cielo.color, a.cielo);
    this.teñir(cielo.groundColor, a.suelo);
    for (const l of acentos) this.teñir(l.color, a.acento);
    for (const b of this.brillos) this.teñir(b.color, a.muro);
    this.teñir(this.puntosTecho.color, a.foco);
    this.potencias = { sol: a.fuerza, cielo: a.base, acento: a.acentoFuerza, robot: luz === "fiesta" ? 120 : 0, destello: luz === "fiesta" ? 0.85 : luz === "violeta" ? 0.3 : 0, entorno: a.entorno };
    if (directo || this.op.calma) {
      for (const [c, meta] of this.metas) c.copy(meta);
      this.metas.clear();
      Object.assign(this.actual, this.potencias);
    }
    robots.forEach((r) => (r.visible = luz === "fiesta"));
  }

  private potencias = { sol: 0, cielo: 0, acento: 0, robot: 0, destello: 0, entorno: 0 };
  private actual = { ...this.potencias };

  irA(vista: Vista, directo = false) {
    this.vista = vista;
    this.origen = { desde: this.desde.clone(), hacia: this.hacia.clone(), fov: this.fov, t: directo || this.op.calma ? 1 : 0 };
    this.giro = { x: 0, y: 0, mx: 0, my: 0 };
    this.pedir(2600);
  }

  girar(dx: number, dy: number) {
    const v = vistas[this.vista];
    const g = this.giro;
    g.mx = Math.max(-v.giro, Math.min(v.giro, g.mx + dx));
    g.my = Math.max(v.altura[0], Math.min(v.altura[1], g.my + dy));
    this.pedir(1200);
  }

  private encuadrar(dt: number) {
    const v = vistas[this.vista];
    const g = this.giro;
    const k = 1 - Math.exp(-dt * 10);
    g.x += (g.mx - g.x) * k;
    g.y += (g.my - g.y) * k;
    const vertical = this.camara.aspect < 1.25;
    const d = v1.set(...v.desde);
    const h = v2.set(...v.hacia);
    const rel = v.gira ? d.clone().sub(h) : h.clone().sub(d);
    const largo = rel.length() * (v.gira && vertical ? Math.min(1.5, 1.25 / this.camara.aspect) ** (this.vista === "mesa" ? 0.5 : 0.85) : 1);
    const az = Math.atan2(rel.x, rel.z) + (v.gira ? -g.x : g.x);
    const al = Math.asin(rel.y / rel.length()) + g.y;
    rel.set(Math.sin(az) * Math.cos(al), Math.sin(al), Math.cos(az) * Math.cos(al)).multiplyScalar(largo);
    const meta = v.gira ? { d: h.clone().add(rel), h: h.clone() } : { d: d.clone(), h: d.clone().add(rel) };
    const fov = v.fov + (vertical && !v.gira ? 10 : 0);

    const o = this.origen;
    o.t = Math.min(1, o.t + dt / 1.9);
    const e = o.t < 0.5 ? 4 * o.t ** 3 : 1 - (-2 * o.t + 2) ** 3 / 2;
    this.desde.lerpVectors(o.desde, meta.d, e);
    this.hacia.lerpVectors(o.hacia, meta.h, e);
    this.fov = o.fov + (fov - o.fov) * e;
    this.camara.position.copy(this.desde);
    this.camara.lookAt(this.hacia);
    this.camara.fov = this.fov;
    this.camara.updateProjectionMatrix();
    return o.t < 1 || Math.abs(g.mx - g.x) + Math.abs(g.my - g.y) > 0.0005;
  }

  medir() {
    const { clientWidth: w, clientHeight: h } = this.lienzo;
    if (!w || !h) return;
    this.motor.setSize(w, h, false);
    this.camara.aspect = w / h;
    this.pedir(400);
  }

  mostrar(si: boolean) {
    this.visible = si;
    if (si) this.pedir(800);
  }

  /** Mantiene la escena en movimiento durante un rato; después descansa. */
  pedir(ms: number) {
    this.hasta = Math.max(this.hasta, performance.now() + ms);
    if (!this.cuadro && this.viva && this.visible) {
      this.anterior = performance.now();
      this.cuadro = requestAnimationFrame(this.pintar);
    }
  }

  private pintar = (ahora: number) => {
    this.cuadro = 0;
    if (!this.viva || !this.visible) return;
    const crudo = (ahora - this.anterior) / 1000;
    const dt = Math.min(0.05, Math.max(0.001, crudo));
    this.anterior = ahora;

    let activo = this.encuadrar(dt);
    for (const g of Object.values(this.grupos)) {
      if (!g || g.desde < 0) continue;
      if (this.asentar(g, ahora)) g.desde = -1;
      else activo = true;
      this.sombras = Math.max(this.sombras, this.op.modesto && g.desde > 0 ? 1 : 2);
    }
    const k = 1 - Math.exp(-dt * 5);
    for (const [c, meta] of this.metas) {
      c.lerp(meta, k);
      if (Math.abs(c.r - meta.r) + Math.abs(c.g - meta.g) + Math.abs(c.b - meta.b) < 0.002) {
        c.copy(meta);
        this.metas.delete(c);
      }
    }
    if (this.metas.size) activo = true;

    const p = this.actual;
    for (const n of Object.keys(p) as (keyof typeof p)[]) p[n] += (this.potencias[n] - p[n]) * k;
    const { sol, cielo, acentos, robots } = this.luces;
    sol.intensity = p.sol;
    cielo.intensity = p.cielo;
    acentos.forEach((l, i) => (l.intensity = p.acento * (i < 2 ? 1 : 0.55)));
    this.escena.environmentIntensity = p.entorno;
    const fiesta = this.diseno?.luz === "fiesta";
    const t = this.op.calma ? 2.4 : ahora / 1000;
    robots.forEach((l, i) => {
      l.intensity = p.robot;
      (this.rayos[i].material as ShaderMaterial).uniforms.fuerza.value = (p.robot / 120) * 0.34;
      this.rayos[i].visible = p.robot > 1;
    });
    (this.destellos.material as PointsMaterial).opacity = p.destello;
    this.destellos.visible = p.destello > 0.02;
    this.animarFiesta(t);

    // Desde arriba el salón se ve abierto, como maqueta.
    const adentro = this.camara.position.y < ALTO - 0.4;
    for (const o of this.techo) o.visible = adentro;

    if (this.sombras > 0) {
      this.motor.shadowMap.needsUpdate = true;
      this.sombras--;
    }
    this.motor.render(this.escena, this.camara);

    // Si el equipo no alcanza, primero se va el reflejo y luego la densidad.
    if (activo && crudo > 0.034) this.lentos++;
    else this.lentos = Math.max(0, this.lentos - 0.5);
    if (this.lentos > 24) {
      this.lentos = 0;
      if (this.espejo?.visible) this.espejo.visible = false;
      else if (this.densidad > 1) {
        this.densidad = Math.max(1, this.densidad - 0.5);
        this.motor.setPixelRatio(this.densidad);
        this.medir();
      }
    }
    const enMovimiento = (fiesta || this.diseno?.luz === "violeta") && !this.op.calma;
    if (activo || enMovimiento || ahora < this.hasta) this.cuadro = requestAnimationFrame(this.pintar);
  };

  /** Imagen de la vista actual, lista para guardar o adjuntar. */
  async foto(ancho = 1600, alto = 1000) {
    const { aspect } = this.camara;
    this.motor.setPixelRatio(1);
    this.motor.setSize(ancho, alto, false);
    this.camara.aspect = ancho / alto;
    this.camara.updateProjectionMatrix();
    this.motor.render(this.escena, this.camara);
    const listo = new Promise<Blob | null>((ok) => this.lienzo.toBlob(ok, "image/jpeg", 0.9));
    this.camara.aspect = aspect;
    const blob = await listo;
    this.motor.setPixelRatio(this.densidad);
    this.medir();
    return blob;
  }

  datos() {
    return { ...this.motor.info.render, densidad: this.densidad, espejo: Boolean(this.espejo?.visible) };
  }

  soltar() {
    this.viva = false;
    cancelAnimationFrame(this.cuadro);
    this.lienzo.removeEventListener("webglcontextlost", this.alPerder);
    this.escena.traverse((o) => {
      if (o instanceof Mesh || o instanceof Points || o instanceof LineSegments) {
        o.geometry.dispose();
        for (const mat of [o.material].flat() as Material[]) {
          (mat as MeshStandardMaterial).map?.dispose();
          mat.dispose();
        }
      }
    });
    this.espejo?.dispose();
    this.motor.dispose();
    this.motor.forceContextLoss();
  }
}

/** Los cuatro cantos de un plafón que cuelga del techo. */
function cantos(w: number, h: number, l: number) {
  return piezas.unir([
    new PlaneGeometry(l, h).rotateY(Math.PI / 2).translate(w / 2, 0, 0),
    new PlaneGeometry(l, h).rotateY(-Math.PI / 2).translate(-w / 2, 0, 0),
    new PlaneGeometry(w, h).translate(0, 0, l / 2),
    new PlaneGeometry(w, h).rotateY(Math.PI).translate(0, 0, -l / 2),
  ]);
}
