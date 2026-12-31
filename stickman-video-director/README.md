# Stickman Video Director — reseña y storyboards

Revisión del repositorio **[doorlessai/stickman-video-director](https://github.com/doorlessai/stickman-video-director)**
(licencia MIT, gratis y de código abierto) con **storyboards de muestra** de cómo se ven sus videos.

> **¿Buscas estilo para una marca de emprendimiento y persistencia?** Mira **[`para-tu-marca/`](para-tu-marca/README.md)**: guía de los 8 estilos gratis, propuesta de marca propia «El Tercer Intento» con Teo y storyboard del episodio 1.

- **Qué es:** una *skill* para agentes de IA (Claude Code, Codex, etc.). No es una web ni un programa con botones: es un paquete de instrucciones, referencias, ejemplos y scripts que tu agente lee y ejecuta para escribir el guion, preparar imágenes, animar, poner voz/subtítulos y renderizar el video.
- **Cuántos estilos trae:** 25 estilos oficiales (A1–A10 y B1–B15) en dos motores:

| Motor | Cómo hace el video | Coste real |
|---|---|---|
| **A · Motor Modelo** (A1–A10) | Pide clips a modelos de video (el recomendado es Google Flow) y los une. | La skill es gratis, pero **los créditos del modelo de video se pagan**. |
| **B · Motor Código** (B1–B15) | El agente escribe código, dibuja/arma los recursos y **renderiza en tu computadora** con FFmpeg. | **Sin créditos de video.** Necesitas un agente con el que ya cuentes y, según el estilo, imágenes y voz (pueden ser gratis o pagas). |

> **Conclusión honesta:** el repositorio es gratis (MIT), pero no todo su catálogo es gratis de producir.
> El Motor A y varios estilos del Motor B usan herramientas externas que pueden costar.
> Los estilos **B3, B7, B9 y B11–B15** son de código puro y **no necesitan ninguna API de pago** para renderizar.

---

## 1. Vista general: los 25 estilos

![Vista general de los 25 estilos](storyboards/00-vista-general-25-estilos.jpg)

*Imágenes oficiales de la galería del repositorio (MIT). Las etiquetas moradas/ámbar son del Motor A; las verdes, del Motor B.*

## 2. Un storyboard por estilo (25 hojas)

Cada hoja muestra **6 fotogramas** de un video de ejemplo oficial, con el segundo exacto de cada uno.
Las muestras oficiales están en **inglés** y en formato **16:9 horizontal** (el repo también crea verticales 9:16).

### Motor A · Modelo (IA de video; requiere créditos)

| ID | Estilo | Nombre original | Ejemplo oficial | Storyboard |
|---|---|---|---|---|
| A1 | Clásico blanco y negro | Classic Black & White | Tema claro: tinta negra sobre blanco | [Ver](storyboards/A1-classic-black-y-white.jpg) |
| A2 | Pop moderno | Modern Pop | Minimal Tech: interfaz y luz cian | [Ver](storyboards/A2-modern-pop.jpg) |
| A3 | Cueva prehistórica | Prehistoric Cave | La fogata de la comunidad | [Ver](storyboards/A3-prehistoric-cave.jpg) |
| A4 | Narración acogedora | Cozy Storytelling | Un café acogedor | [Ver](storyboards/A4-cozy-storytelling.jpg) |
| A5 | Dibujo histórico | Historical Cartoon | Japón Edo: la vida de un samurái | [Ver](storyboards/A5-historical-cartoon.jpg) |
| A6 | Noir ámbar | Amber Noir | Ciudad en tonos ámbar | [Ver](storyboards/A6-amber-noir.jpg) |
| A7 | Rubber Hose (años 30) | Rubber Hose Animation | Personajes de contorno fino y tinta | [Ver](storyboards/A7-rubber-hose-animation.jpg) |
| A8 | Estilo Studio Ghibli | Studio Ghibli | Paisaje pintado a la acuarela | [Ver](storyboards/A8-studio-ghibli.jpg) |
| A9 | Voxel Sandbox | Voxel Sandbox | Mundo de bloques y cubos | [Ver](storyboards/A9-voxel-sandbox.jpg) |
| A10 | Stop motion de papel | Paper Stop Motion | Una carta de papel cobra vida | [Ver](storyboards/A10-paper-stop-motion.jpg) |

### Motor B · Código (render local)

| ID | Estilo | Nombre original | Ejemplo oficial | Storyboard |
|---|---|---|---|---|
| B1 | Línea mínima | Minimal Line Art | Tu canal, no tu cara | [Ver](storyboards/B1-minimal-line-art.jpg) |
| B2 | Dibujo a color a mano | Colorful Hand-Drawn | ¿Por qué no puedes dormir? | [Ver](storyboards/B2-colorful-hand-drawn.jpg) |
| B3 | Televisión retro | Retro TV | La señal de las 3 a.m. | [Ver](storyboards/B3-retro-tv.jpg) |
| B4 | Thriller de supervivencia | Survival Thriller | ¿Y si vieras venir a la muerte? | [Ver](storyboards/B4-survival-thriller.jpg) |
| B5 | Explicador con avatar | Avatar Explainer | ¿Por qué cuesta pedir ayuda? | [Ver](storyboards/B5-avatar-explainer.jpg) |
| B6 | Animación de memes | Meme Story Animation | Un deseo de diente de león | [Ver](storyboards/B6-meme-story-animation.jpg) |
| B7 | Teatro pixel | Pixel Theater | Di «no me importa» | [Ver](storyboards/B7-pixel-theater.jpg) |
| B8 | Mitología griega | Greek Mythology | Midas y el toque de oro | [Ver](storyboards/B8-greek-mythology.jpg) |
| B9 | Pizarra (whiteboard) | Whiteboard Animation | Tender un puente | [Ver](storyboards/B9-whiteboard-animation.jpg) |
| B10 | Retazos de vida | Slice of Life | Noche oscura | [Ver](storyboards/B10-slice-of-life.jpg) |
| B11 | Juegos mentales | Mind Games | Todos ganan | [Ver](storyboards/B11-mind-games.jpg) |
| B12 | Animación con parallax | Parallax Animation | El reparto del despertador | [Ver](storyboards/B12-parallax-animation.jpg) |
| B13 | Humor seco histórico | Deadpan History | El impuesto a las ventanas | [Ver](storyboards/B13-deadpan-history.jpg) |
| B14 | Supervivencia día a día | Day-by-Day Survival | Fuera de horario en el acuario | [Ver](storyboards/B14-day-by-day-survival.jpg) |
| B15 | Economía ilustrada | Storybook Economics | La impresora de $9 | [Ver](storyboards/B15-storybook-economics.jpg) |

## 3. Prueba real del motor gratuito (B11, B12 y B13)

No son solo videos oficiales: también **ejecuté el código gratuito del repositorio en mi computadora** (Node + `@napi-rs/canvas`), sin API de pago, usando sus ejemplos incluidos. Estas son las hojas de prueba que produjo su propio motor:

| Estilo | Ejemplo del repo | Qué se ve | Hoja |
|---|---|---|---|
| B11 · Juegos mentales | «Two Coins» (30 s, vertical 9:16) | Un café; el cliente y las monedas en la propina. | [Ver prueba](storyboards/B11-prueba-motor-gratis.jpg) |
| B12 · Parallax | «The Last Car» (20 s, horizontal) | Un revisor de tren y una sombra en la ventana. | [Ver prueba](storyboards/B12-prueba-motor-gratis.jpg) |
| B13 · Humor seco | «El rey firmó un decreto» (5 s, horizontal) | El rey con su decreto sin tinta y la reacción del escriba. | [Ver prueba](storyboards/B13-prueba-motor-gratis.jpg) |

![Prueba real B11](storyboards/B11-prueba-motor-gratis.jpg)

Son **hojas de imagen** (12–13 fotogramas), sin voz ni música: así las genera el modo `--proof` del repo para revisar la animación antes de producir el video completo. El video final con voz, subtítulos y sonido es el paso siguiente del flujo del repositorio.

## 4. Cómo se hicieron estos storyboards (coste: $0)

1. Se descargaron los videos de ejemplo y las imágenes de la galería del propio repositorio (MIT).
2. Con **FFmpeg** se sacaron 6 fotogramas por video (en momentos repartidos, evitando negros y créditos).
3. Con **Python + Pillow** se armaron las hojas con título, número de estilo, motor, tiempo de cada fotograma y crédito al repo.
4. Las 3 hojas de prueba real se generaron ejecutando los ejemplos B11, B12 y B13 del repo con **Node.js + @napi-rs/canvas**; luego se les puso el mismo marco.
5. **No se usó ninguna API de pago ni créditos de IA de video.** Todo corrió en la PC local.

## 5. Lo que cuesta si quieres producir tu propio video

| Concepto | ¿Gratis? |
|---|---|
| La skill y su código (MIT) | Sí, siempre. |
| Hojas de muestra de esta carpeta | Sí, $0. |
| Motor A (A1–A10) | No: los clips con modelo de video (Google Flow, etc.) se pagan con créditos. |
| Motor B (B1–B15) | El render local es gratis. Puede requerir un agente de código (Codex, Claude Code u otro con plan), generación de imágenes y voz. |
| B3, B7, B9 y B11–B15 | Solo imagen: **sin API de pago** (Node/Python + FFmpeg). |
| Voz | El repo acepta voces locales/gratuitas (por ejemplo Edge TTS) o servicios pagos; tú eliges. |

Según la propia documentación del repo, sus muestras y voces están validadas primero en inglés; para español hay que revisar acentos, fuentes y pronunciación.

## 6. Cómo probarlo tú (sin gastar)

1. Instala o abre un agente que pueda leer archivos, escribir código y ejecutar comandos (por ejemplo Claude Code o Codex).
2. Mándale este texto (el que recomienda el README del repo):

   ```text
   Ayúdame a instalar esta skill:
   https://github.com/doorlessai/stickman-video-director
   Cuando esté instalada, lee SKILL.md y dime que estás listo.
   ```

3. Pídele un estilo del Motor B y aclárale que **no gaste dinero**:

   ```text
   Usa el Motor Código (B), estilo B11 «Juegos mentales», vertical 9:16, 20 segundos, en español.
   Tema: por qué copiamos lo que hacen los demás.
   No uses ninguna API de pago: solo herramientas locales y voz gratuita (Edge TTS).
   Primero muéstrame el guion y una hoja de prueba; espera mi aprobación antes de renderizar.
   ```

4. Revisa el guion y la hoja de prueba; si te gusta, pide el render final. Si no, pide cambios por número de escena.

**Ojo:** el agente ejecuta código en tu computadora. Usa solo el código oficial del repo y lee antes de aprobar cualquier gasto.

## 7. Enlaces útiles

- Repositorio: <https://github.com/doorlessai/stickman-video-director>
- Licencia MIT: <https://github.com/doorlessai/stickman-video-director/blob/main/LICENSE>
- Galería oficial: <https://doorlessai.github.io/stickman-video-director/>
- Instrucciones de la skill: <https://github.com/doorlessai/stickman-video-director/blob/main/skills/directing-stickman-videos/SKILL.md>
- Preguntas frecuentes y costes (Q1): <https://github.com/doorlessai/stickman-video-director#frequently-asked-questions>

---

*Trabajo de revisión sin afiliación con doorlessai. Las muestras oficiales pertenecen a sus autores bajo licencia MIT; aquí solo se recopilaron fotogramas para mostrar cómo se ven. Las hojas «prueba real» son salidas de los ejemplos públicos del repositorio ejecutados localmente sin modificar su código.*
