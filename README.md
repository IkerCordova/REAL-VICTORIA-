# Real Victoria

Sitio web de Salón de Eventos Real Victoria, en Tepic, Nayarit. Desarrollado por VANTIA.

El sitio está terminado. Hay una **versión de revisión** en https://ikercordova.github.io/REAL-VICTORIA-/ para verla en el teléfono y confirmar datos con el salón; pide a los buscadores que no la muestren. El lanzamiento definitivo está pendiente: antes, revisa [Pendientes por confirmar con el cliente](#pendientes-por-confirmar-con-el-cliente).

Al entrar, el escudo del salón se arma y se abre como una puerta hacia el patio. Después se recorre el lugar, se diseña el evento en 3D y ese diseño se va con la cotización.

La investigación, la dirección creativa y las fuentes están en `PROJECT_PLAN.md`, un documento interno que no se sube al repositorio.

## Ejecutar en local

Requiere Node.js 20.9 o posterior. La primera compilación necesita internet para descargar las fuentes de Google; después se sirven desde el propio sitio.

```bash
npm install
```

```bash
npm run dev
```

Abre http://localhost:3000.

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Compila la versión de producción |
| `npm run start` | Sirve la versión compilada |
| `npm run lint` | Revisa el código |
| `npm run tipos` | Revisa los tipos de TypeScript |
| `npm run pruebas` | Pruebas automáticas; antes hay que compilar |
| `npm run revision` | Genera la versión de revisión en `out/` |
| `npm run imagenes` | Regenera las fotos del sitio a partir de `assets/originales` y `assets/alta` |

Las pruebas usan Chromium. Si no lo tienes, instálalo con `npx playwright install chromium`, o indica uno ya instalado con la variable `CHROMIUM_PATH`.

## Tecnologías

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, three.js, Lucide y Sharp. El recorrido por las fotos usa WebGL directo, sin librerías. Las pruebas usan Playwright y axe.

No hay base de datos, gestor de contenidos ni servicios de pago.

## Páginas

| Ruta | Contenido |
| --- | --- |
| `/` | Entrada, recorrido, diseñador 3D, mobiliario, eventos, galería, opinión, cotización y ubicación |
| `/?d=…` | La misma página con un diseño compartido ya abierto |
| `/xv-anos`, `/bodas`, `/bautizos`, `/cumpleanos` | Una página por evento, con sus fotos y el formulario ya preparado |
| `/aviso-de-privacidad` | Aviso de privacidad (borrador, requiere revisión legal) |
| `/api/cotizacion` | Recibe el formulario cuando hay un canal configurado |

## Estructura

```
assets/originales/    Fotos tal como están en la página de Facebook del salón
assets/alta/          Las mismas fotos ampliadas al doble, de donde salen las del sitio
pruebas/              Pruebas automáticas
scripts/              Preparación de imágenes
src/app/              Rutas, metadatos, sitemap y robots
src/components/       Secciones y piezas de interfaz
src/experiencia/      Entrada, recorrido, diseñador 3D y mobiliario
src/content/          Datos del negocio, eventos, mobiliario, montajes y fotos
src/lib/              WhatsApp, diseño, validación y entrega de cotizaciones
```

### Dónde cambiar cada cosa

| Quiero cambiar | Archivo |
| --- | --- |
| Teléfono, dirección, enlaces, calificación de Google | `src/content/negocio.ts` |
| Textos y fotos de cada evento | `src/content/eventos.ts` |
| Fotos, textos alternativos y orden de la galería | `src/content/fotos.ts` |
| Foto real que acompaña a cada color del diseñador | `src/content/montajes.ts` |
| Piezas de mobiliario y sus textos | `src/content/mobiliario.ts` |
| Colores, sillas, centros, luces, invitados y diseño sugerido por evento | `src/lib/diseno.ts` |
| Forma de las piezas y del salón en 3D | `src/experiencia/salon/` |
| Mensajes de WhatsApp | `src/lib/whatsapp.ts` |
| Colores y tipografía | `src/app/globals.css` |

### Cómo se comporta la experiencia

- **Entrada:** dura unos 4.5 segundos, sale una vez por visita y se puede saltar con un toque, el botón o Escape. No aparece si se llega a una sección, con un diseño compartido o con movimiento reducido.
- **Recorrido:** tres fotos reales convertidas en espacios por los que se avanza al desplazarse.
- **Diseñador:** recreación del salón hecha a partir de las fotos, **con medidas aproximadas**. No es un plano ni confirma cuántas personas caben. El sitio lo aclara y pide preguntar qué mobiliario incluye la renta.
- **Equipos modestos:** la calidad del 3D baja sola si el equipo se esfuerza. Sin WebGL, el recorrido queda en fotos y el diseño se puede elegir y cotizar igual.

Si cambias el diseño sugerido de un evento, vuelve a sacar su imagen con "Guardar imagen" en el diseñador y reemplázala en `src/assets/salon/vistas/`.

### Publicar graduaciones y eventos de empresa

Las dos páginas ya están escritas, pero ocultas: no encontré evidencia de que el salón ofrezca esos eventos. Cuando el cliente lo confirme, cambia `publicado: false` a `true` en `src/content/eventos.ts`. La página, el menú y el sitemap se actualizan solos.

## Cómo llegan las cotizaciones

El formulario funciona de dos maneras, según las variables de entorno.

**Sin configurar nada (estado actual).** Al enviarlo se abre WhatsApp con la solicitud ya escrita, dirigida al 311 413 1984. Si la persona armó un diseño, el mensaje lo describe y lleva un enlace que lo abre en 3D. La persona todavía debe pulsar enviar en WhatsApp, y el sitio se lo dice. Si no lo hace, la solicitud no llega y el salón no se entera.

**Con un canal en el servidor.** El sitio envía la solicitud a un webhook, por correo o a ambos. Solo confirma "Recibimos tu solicitud" cuando al menos un canal la aceptó. Si falla, conserva lo escrito y ofrece mandarla por WhatsApp.

El modo se decide al compilar. **Después de cambiar estas variables hay que volver a compilar o desplegar.**

### Variables de entorno

Copia `.env.example` como `.env.local`.

| Variable | Obligatoria | Uso |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | En producción | Dirección pública, sin diagonal final. La usan el sitemap, las etiquetas para compartir, los datos estructurados y el enlace al diseño en las cotizaciones por servidor |
| `COTIZACIONES_WEBHOOK_URL` | No | Webhook de Make, n8n, Zapier o un CRM. Recibe un POST con JSON |
| `RESEND_API_KEY` | No | Envío por correo con Resend. Requiere también las dos siguientes |
| `COTIZACIONES_CORREO_DESTINO` | No | Correo que recibe las solicitudes |
| `COTIZACIONES_CORREO_REMITENTE` | No | Remitente de un dominio verificado en Resend |

### Protección contra spam

Campo trampa, tiempo mínimo de llenado, comprobación de origen, límite de tamaño y máximo de cinco envíos por IP cada diez minutos.

El límite por IP vive en la memoria del servidor. En un alojamiento sin servidor fijo, como Vercel, cada instancia lleva su propia cuenta. Si llega spam, conviene añadir Cloudflare Turnstile o un contador compartido.

## Integraciones pendientes

- **Recepción en el servidor:** elegir webhook o correo y configurar sus variables. El webhook está probado contra un receptor local; el envío por Resend está programado, pero no se ha probado con una cuenta real.
- **Medición:** los clics en WhatsApp, llamadas y envíos ya generan eventos en `dataLayer`, pero solo si existe Google Tag Manager. No hay ninguna cuenta conectada. Al conectarla, hay que actualizar el aviso de privacidad.
- **Ficha de Google:** agregar la dirección del sitio cuando esté publicado y dar de alta el sitemap en Search Console.

## Versión de revisión

Es el mismo sitio sin servidor, alojado en GitHub Pages. Se publica en la rama `gh-pages`, que solo guarda el resultado compilado y se reemplaza cada vez.

```bash
npm run revision -- --publicar
```

Diferencias con la versión completa: no recibe cotizaciones por webhook ni correo, solo por WhatsApp; no manda las cabeceras de seguridad de `next.config.ts`; y las fotos se generan al compilar, en WebP. Los archivos que terminan en `.servidor.ts` no se incluyen.

Cualquiera con el enlace puede verla. Al lanzar el sitio definitivo, desactiva GitHub Pages en la configuración del repositorio.

## Publicar

Publicar el sitio, comprar el dominio y contratar el alojamiento requieren autorización.

1. Resuelve los pendientes marcados como "Antes de publicar".
2. Sube los últimos cambios al repositorio de GitHub.
3. Impórtalo en Vercel u otro alojamiento compatible con Next.js. Revisa que el plan permita uso comercial.
4. Configura `NEXT_PUBLIC_SITE_URL` y, si aplica, el canal de cotizaciones.
5. Despliega, conecta el dominio y manda una cotización de prueba de principio a fin.

En un servidor propio con Node.js, ejecuta `npm ci`, `npm run build` y `npm run start` detrás de un proxy con HTTPS.

## Resultados de las pruebas

Medidos el 24 de diciembre de 2026 sobre la versión de producción, en local.

### Lighthouse 13

| Página | Dispositivo | Rendimiento | Accesibilidad | Buenas prácticas | SEO | LCP |
| --- | --- | --- | --- | --- | --- | --- |
| Inicio | Móvil | 97–98 | 100 | 100 | 100 | 2.4–2.5 s |
| XV años | Móvil | 100 | 100 | 100 | 100 | 1.7 s |
| Bodas | Móvil | 99 | 100 | 100 | 100 | 2.0 s |
| Bautizos | Móvil | 98 | 100 | 100 | 100 | 2.5 s |
| Cumpleaños | Móvil | 100 | 100 | 100 | 100 | 1.7 s |
| Aviso de privacidad | Móvil | 100 | 100 | 100 | 100 | 0.8 s |
| Inicio | Escritorio | 100 | 100 | 100 | 100 | 0.6 s |
| XV años | Escritorio | 100 | 100 | 100 | 100 | 0.4 s |

CLS de 0 en todas. El inicio en móvil se midió tres veces, con el 3D encendido. En producción el rendimiento depende también del alojamiento y de la red, así que hay que medirlo de nuevo.

### Pruebas automáticas

144 pruebas aprobadas en cinco tamaños: iPhone, Android, tablet, laptop de 1366 px y monitor de 1920 px. Algunas se ejecutan en un solo tamaño porque su resultado no depende de la pantalla. Cubren:

- carga sin errores de consola, sin imágenes rotas y sin desbordes horizontales;
- accesibilidad WCAG 2 AA con axe;
- títulos, descripciones, direcciones canónicas, sitemap y página 404;
- enlaces internos, anclas y enlaces de WhatsApp;
- entrada: que se arma, se puede saltar, no se repite y respeta el movimiento reducido;
- recorrido, diseñador 3D, enlace compartido, uso con teclado y equipos sin WebGL;
- mobiliario, menú móvil, filtros, galería ampliada y barra fija;
- validación y envío del formulario por WhatsApp, con y sin diseño;
- paso de cada página de evento al diseñador.

Otras 3 pruebas cubren el envío por servidor contra un webhook local: confirmación, diseño adjunto, falla del canal, spam, datos inválidos, otros orígenes y límite de envíos. Solo corren si el sitio se compiló con ese webhook; las instrucciones están en `pruebas/entrega.spec.ts`.

También se revisó en un navegador real que el mapa marca el salón y que el enlace de WhatsApp abre el chat con el número correcto y el mensaje escrito. No se envió ningún mensaje.

### Lo que falta probar

- **Teléfonos físicos y Safari.** Las pruebas de iPhone y iPad imitan su pantalla con Chromium, no usan el motor de Safari. La fluidez del 3D (60 cuadros por segundo) se midió en una Mac con chip M3, no en un teléfono. Revisa la entrada, el recorrido y el diseñador en un iPhone y un Android reales antes de publicar.
- **Una cotización completa** que llegue al WhatsApp del salón.

## Pendientes por confirmar con el cliente

### Antes de publicar

- **WhatsApp 311 413 1984.** Es el que publica el salón en Facebook. Confirmar que sigue activo y quién responde. En directorios aparece otro, 311 220 2592, que el sitio no usa.
- **Dirección oficial.** Facebook dice Prolongación Sabino s/n, Col. Peñita. Google Maps dice Sabino 212, Labores de Godínez. Otra fuente dice 77.
- **Permiso para usar las fotos.** Salieron de su página de Facebook. Confirmar también las que muestran invitados a lo lejos, iniciales o nombres.
- **Bodas.** El salón las anuncia en Facebook, pero no hay fotos de una boda real. La página usa fotos del lugar, sin afirmar que sean de una boda.
- **Aviso de privacidad.** Falta la razón social y la revisión de un abogado.

### Para completar el sitio

- **Capacidad.** El sitio no la menciona. Las reseñas se contradicen: unas hablan de 50 a 100 personas y otras de un lugar muy grande.
- **Qué incluye la renta:** mobiliario, mantelería, decoración, banquete, música, horas. Es el más importante para el diseñador: si una silla o un arreglo no se ofrece, hay que quitarlo de `src/lib/diseno.ts` y `src/content/mobiliario.ts`.
- **Medidas del salón.** Con un plano, la recreación 3D y el acomodo de mesas serían exactos.
- **Horario de atención.** Facebook y Google indican 24 horas, probablemente por omisión. No se publica.
- **Estacionamiento.** Solo lo menciona una reseña de hace cuatro años.
- **Graduaciones y eventos de empresa:** si los reciben.
- **Instagram oficial.** No encontré ninguno.
- **Precios o paquetes,** si quieren mostrarlos.

### Material que mejoraría el sitio

- Logotipo original en vectores. El actual lo vectoricé a partir de la imagen de Facebook.
- Sesión de fotos profesional: portada horizontal de noche, salón vacío de día, una boda y detalles de mesa. Las actuales miden 2048 px como máximo y varias son de celular.
- Testimonios con permiso para publicarlos.

### Cuidado con un homónimo

El "Salón Real Victoria" de bodas.com.mx, con banquete y de 100 a 450 invitados, está en **Durango**. No es este negocio y nada de esa ficha se usó aquí.

## Mantenimiento

La calificación de Google (4.3 con 245 opiniones) está escrita a mano junto con la fecha en que se consultó. Actualízala de vez en cuando en `src/content/negocio.ts`.
