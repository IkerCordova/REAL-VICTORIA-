/**
 * Convierte una foto con perspectiva en un espacio por el que se puede avanzar.
 *
 * Cada foto se describe como una caja (piso, techo, muros y fondo) a partir de
 * su punto de fuga. La foto se proyecta sobre esa caja desde el lugar en que se
 * tomó, así que al mover la cámara aparece el paralaje real. WebGL directo, sin
 * librerías.
 */
export type Espacio = {
  aspecto: number;
  /** Punto de fuga, en fracciones de la foto. */
  fuga: [number, number];
  /** Distancia focal, en alturas de foto. */
  focal: number;
  /** Metros desde la cámara: piso, techo, muros y fondo. */
  piso: number;
  techo: number;
  izquierda: number;
  derecha: number;
  fondo: number;
  /** Avance de la cámara en metros. */
  avance: [number, number];
  /** Acercamiento óptico al final: suma avance sin doblar lo que está de pie. */
  acerca?: number;
  /** En pantallas verticales, qué parte de la foto se mira al inicio y al final. */
  mirada: [number, number];
};

const COLUMNAS = 120;
const FILAS = 88;
const SANGRE = 0.16;
const CERCA = 0.05;

const vertice = `#version 300 es
in vec3 p; uniform mat4 proy; uniform vec3 cam; uniform vec2 giro; out vec3 vP;
void main(){ vP=p; vec3 q=p-cam; float c=cos(giro.x),s=sin(giro.x); q.xz=vec2(c*q.x+s*q.z,-s*q.x+c*q.z);
c=cos(giro.y); s=sin(giro.y); q.yz=vec2(c*q.y-s*q.z,s*q.y+c*q.z); gl_Position=proy*vec4(q,1.); }`;

const fragmento = `#version 300 es
precision highp float; in vec3 vP; out vec4 color;
uniform sampler2D foto; uniform vec2 fuga,res; uniform float focal,aspecto,fondo,luz,sale,entra,t;
float azar(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
void main(){
  vec2 r=vP.xy/-vP.z*focal; vec2 uv=vec2(fuga.x+r.x/aspecto,fuga.y-r.y);
  vec3 c=texture(foto,uv).rgb; float m=max(c.r,max(c.g,c.b)), l=dot(c,vec3(.3,.59,.11));
  // Un foco es un punto brillante sobre algo más oscuro; un muro blanco no.
  vec3 cerca=textureLod(foto,uv,4.5).rgb;
  float foco=smoothstep(.6,.92,m)*smoothstep(.16,.42,m-max(cerca.r,max(cerca.g,cerca.b)));
  float frente=luz*1.45-clamp(-vP.z/fondo,0.,1.15); float on=smoothstep(0.,.3,frente);
  vec3 noche=c*vec3(.05,.036,.05);
  float chispa=foco*exp(-pow((frente-.07)/.08,2.))*(1.-smoothstep(1.,1.12,luz));
  vec3 halo=max(textureLod(foto,uv,5.5).rgb-.42,0.)*vec3(.62,.5,.42);
  vec3 f=mix(noche,c+halo,on)+c*chispa*vec3(1.5,1.1,.6);
  float h=azar(floor(uv*vec2(300.,210.)));
  f*=1.+foco*on*.16*sin(t*(1.2+3.4*h)+h*40.);
  f*=(1.+sale*.35)*mix(.28,1.,entra);
  vec2 v=gl_FragCoord.xy/res-.5; f*=1.-dot(v,v)*.62;
  f+=(azar(gl_FragCoord.xy*.0137+fract(t*.37))-.5)*.032;
  float a=clamp(1.02+l*.7-sale*1.75,0.,1.); a*=a;
  color=vec4(f*a,a);
}`;

type Malla = { espacio: Espacio; textura: WebGLTexture; vao: WebGLVertexArrayObject };

export type Estado = {
  escena: number;
  /** De 0 a 1, cuánto se ha avanzado dentro de cada escena. */
  avances: number[];
  /** De 0 a 1, cuánto se disuelve la escena actual en la siguiente. */
  mezcla: number;
  luz: number;
  puntero: [number, number];
  tiempo: number;
};

function profundidad(e: Espacio, u: number, v: number) {
  const x = ((u - e.fuga[0]) * e.aspecto) / e.focal;
  const y = (e.fuga[1] - v) / e.focal;
  let z = e.fondo;
  if (y < 0) z = Math.min(z, e.piso / -y);
  if (y > 0) z = Math.min(z, e.techo / y);
  if (x < 0) z = Math.min(z, e.izquierda / -x);
  if (x > 0) z = Math.min(z, e.derecha / x);
  return [x * z, y * z, -z] as const;
}

/** Cede el turno para que la página responda entre un paso y otro. */
const pausa = () => new Promise<void>((listo) => setTimeout(listo, 0));

export class VisorDeFotos {
  private gl: WebGL2RenderingContext;
  private programa: WebGLProgram;
  private u: Record<string, WebGLUniformLocation | null> = {};
  private mallas: (Malla | undefined)[] = [];
  private indices = 0;
  private bufferIndices: WebGLBuffer | null;

  /** Compila sin detener la página: el resultado se consulta cuando está listo. */
  static async crear(lienzo: HTMLCanvasElement) {
    const visor = new VisorDeFotos(lienzo);
    const { gl, programa } = visor;
    const paralelo = gl.getExtension("KHR_parallel_shader_compile");
    for (let i = 0; paralelo && i < 200 && !gl.getProgramParameter(programa, paralelo.COMPLETION_STATUS_KHR); i++)
      await new Promise((listo) => setTimeout(listo, 16));
    if (!gl.getProgramParameter(programa, gl.LINK_STATUS)) throw new Error("No se pudo preparar el recorrido");
    visor.preparar();
    return visor;
  }

  private constructor(private lienzo: HTMLCanvasElement) {
    const gl = lienzo.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "high-performance" });
    if (!gl) throw new Error("Sin WebGL2");
    this.gl = gl;
    const compilar = (tipo: number, fuente: string) => {
      const s = gl.createShader(tipo)!;
      gl.shaderSource(s, fuente);
      gl.compileShader(s);
      return s;
    };
    const programa = gl.createProgram()!;
    gl.attachShader(programa, compilar(gl.VERTEX_SHADER, vertice));
    gl.attachShader(programa, compilar(gl.FRAGMENT_SHADER, fragmento));
    gl.linkProgram(programa);
    this.programa = programa;
    this.bufferIndices = gl.createBuffer();
  }

  private preparar() {
    const { gl, programa } = this;
    gl.useProgram(programa);
    for (const n of ["proy", "cam", "giro", "fuga", "res", "focal", "aspecto", "fondo", "luz", "sale", "entra", "t"])
      this.u[n] = gl.getUniformLocation(programa, n);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    const indices = new Uint16Array(COLUMNAS * FILAS * 6);
    let k = 0;
    for (let j = 0; j < FILAS; j++)
      for (let i = 0; i < COLUMNAS; i++) {
        const a = j * (COLUMNAS + 1) + i;
        const b = a + COLUMNAS + 1;
        indices.set([a, b, a + 1, a + 1, b, b + 1], k);
        k += 6;
      }
    this.indices = k;
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.bufferIndices);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
  }

  async cargar(i: number, espacio: Espacio, imagen: ImageBitmap) {
    const { gl } = this;
    const puntos = new Float32Array((COLUMNAS + 1) * (FILAS + 1) * 3);
    let k = 0;
    for (let j = 0; j <= FILAS; j++)
      for (let c = 0; c <= COLUMNAS; c++) {
        const u = -SANGRE + (c / COLUMNAS) * (1 + 2 * SANGRE);
        const v = -SANGRE + (j / FILAS) * (1 + 2 * SANGRE);
        puntos.set(profundidad(espacio, u, v), k);
        k += 3;
      }
    await pausa();
    const vao = gl.createVertexArray()!;
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, puntos, gl.STATIC_DRAW);
    const lugar = gl.getAttribLocation(this.programa, "p");
    gl.enableVertexAttribArray(lugar);
    gl.vertexAttribPointer(lugar, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.bufferIndices);

    await pausa();
    const textura = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, textura);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, imagen);
    imagen.close();
    await pausa();
    gl.bindTexture(gl.TEXTURE_2D, textura);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const anisotropia = gl.getExtension("EXT_texture_filter_anisotropic");
    if (anisotropia) gl.texParameteri(gl.TEXTURE_2D, anisotropia.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    this.mallas[i] = { espacio, textura, vao };
  }

  lista(i: number) {
    return Boolean(this.mallas[i]);
  }

  medir(densidad: number) {
    const { clientWidth, clientHeight } = this.lienzo;
    const w = Math.round(clientWidth * densidad);
    const h = Math.round(clientHeight * densidad);
    if (this.lienzo.width !== w || this.lienzo.height !== h) {
      this.lienzo.width = w;
      this.lienzo.height = h;
    }
  }

  private dibujar(i: number, estado: Estado, sale: number, entra: number) {
    const malla = this.mallas[i];
    if (!malla) return false;
    const { gl, u, lienzo } = this;
    const e = malla.espacio;
    const avance = estado.avances[i];
    const pantalla = lienzo.width / lienzo.height;

    // Encuadre equivalente a object-cover, con un margen para el paralaje.
    const margen = 0.95;
    const ancho = pantalla > e.aspecto ? margen : (pantalla / e.aspecto) * margen;
    const alto = pantalla > e.aspecto ? (e.aspecto / pantalla) * margen : margen;
    const holgura = (1 - ancho) / 2;
    const miraX = 0.5 + Math.max(-holgura, Math.min(holgura, e.mirada[0] + (e.mirada[1] - e.mirada[0]) * avance - 0.5));
    const n = CERCA / (1 + (e.acerca ?? 0) * avance);
    const izq = (((miraX - ancho / 2 - e.fuga[0]) * e.aspecto) / e.focal) * n;
    const der = (((miraX + ancho / 2 - e.fuga[0]) * e.aspecto) / e.focal) * n;
    const arr = ((e.fuga[1] - (0.5 - alto / 2)) / e.focal) * n;
    const aba = ((e.fuga[1] - (0.5 + alto / 2)) / e.focal) * n;
    const f = 200;
    // prettier-ignore
    const proy = new Float32Array([
      (2 * CERCA) / (der - izq), 0, 0, 0,
      0, (2 * CERCA) / (arr - aba), 0, 0,
      (der + izq) / (der - izq), (arr + aba) / (arr - aba), -(f + CERCA) / (f - CERCA), -1,
      0, 0, (-2 * f * CERCA) / (f - CERCA), 0,
    ]);
    const [px, py] = estado.puntero;
    const z = e.avance[0] + (e.avance[1] - e.avance[0]) * avance;
    const vaiven = Math.sin(estado.tiempo * 0.35) * 0.05;

    gl.uniformMatrix4fv(u.proy, false, proy);
    gl.uniform3f(u.cam, px * 0.32 + vaiven, -py * 0.12, -z);
    gl.uniform2f(u.giro, px * 0.012, py * 0.008);
    gl.uniform2f(u.fuga, e.fuga[0], e.fuga[1]);
    gl.uniform2f(u.res, lienzo.width, lienzo.height);
    gl.uniform1f(u.focal, e.focal);
    gl.uniform1f(u.aspecto, e.aspecto);
    gl.uniform1f(u.fondo, e.fondo);
    gl.uniform1f(u.luz, estado.luz);
    gl.uniform1f(u.sale, sale);
    gl.uniform1f(u.entra, entra);
    gl.uniform1f(u.t, estado.tiempo);
    gl.bindTexture(gl.TEXTURE_2D, malla.textura);
    gl.bindVertexArray(malla.vao);
    gl.drawElements(gl.TRIANGLES, this.indices, gl.UNSIGNED_SHORT, 0);
    return true;
  }

  pintar(estado: Estado) {
    const { gl, lienzo } = this;
    gl.viewport(0, 0, lienzo.width, lienzo.height);
    gl.clearColor(0.07, 0.024, 0.04, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    const siguiente = estado.mezcla > 0 && this.dibujar(estado.escena + 1, estado, 0, estado.mezcla);
    this.dibujar(estado.escena, estado, siguiente ? estado.mezcla : 0, 1);
  }

  soltar() {
    this.gl.getExtension("WEBGL_lose_context")?.loseContext();
  }
}
