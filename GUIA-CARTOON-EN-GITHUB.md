# Cómo hacer videos 2.5D (cartoon) 100 % en GitHub

Todo pasa en GitHub Actions: no hace falta instalar nada en tu computadora para la voz, el storyboard ni el render.

## Piezas

| Pieza | Para qué sirve |
|---|---|
| `.github/workflows/render-cartoon.yml` | Flujo completo: **preparar** (herramientas, voz, alineación, escenas, tipos, storyboard) → **render** (un runner por escena, en paralelo) → **entregar** (une, mezcla voz + música, revisa, sube artefactos y publica la Release). |
| `.github/scripts/cartoon-voice.sh` | Decide de dónde sale la voz y luego alinea las palabras. |
| `core/narrate.py` | Narrador con `edge-tts` y pausas para cualquier `videos/<tema>/` que tenga `script.json` o un guion de texto. |
| `videos/hello-cartoon/narration.py` | Ejemplo propio de la prueba: dos líneas y una pausa de 0.6 s entre escenas. |
| `videos/hello-cartoon/script.json` | Guion de la prueba (lo usa `narration.py` y sirve de pista para `faster-whisper`). |

## Cómo se prepara la voz de `videos/<tema>/`

1. **Si ya hay audio** (`audio.wav`, `audio.mp3` o `audio.m4a`), se respeta tal cual: no se regenera ni se recorta.
2. **Si no hay audio y existe `narration.py`** en la carpeta, se ejecuta para crear el audio (voz neuronal con `edge-tts`).
3. **Si no hay audio y hay `script.json`** (líneas con `text`, `voice`, `rate`, `pitch`, `pause`) **o un guion de texto** (`guion.txt`, `texto.txt` o `narracion.txt`, un párrafo por línea en blanco), `core/narrate.py` crea `audio.mp3` con `edge-tts`: respeta comas, puntos y puntos suspensivos, y agrega el silencio exacto de `pause` entre líneas.
4. Después `core/transcribe.py` (`faster-whisper`) marca el tiempo de cada palabra en `words.json` sobre el audio completo, sin cortar respiraciones. `core/scenes.ts` fecha las escenas (`from` = palabra donde empieza) y los momentos (`at` = palabra de cada `key`).

Voz por defecto: `es-MX-JorgeNeural`, `rate="-5%"`, pausa entre líneas de 0.6 s (también funciona `es-GT-AndresNeural`).
Para cambiar voz, velocidad o pausas: edita `voice`, `rate`, `pitch` y `pause` en `script.json` (o en el `narration.py` de la carpeta).

## Lanzar un video

1. En GitHub abre **Actions → Cartoon 2.5D (todo en GitHub) → Run workflow**.
2. `video`: la carpeta dentro de `videos/` (por ejemplo `hello-cartoon`).
3. `tag`: etiqueta única para la versión (por ejemplo `hello-cartoon-v1`).
4. Al terminar, descarga **`final.mp4`** (con voz y música) y **`storyboard.png`** desde:
   - la pestaña **Artifacts** del run (artefacto `hello-cartoon-final`), o
   - **Releases** con la etiqueta que pusiste.

El render se reparte en un runner por escena; la escena de la hora dorada con desenfoque de lente tarda más que la de día (en GitHub gratis, el total suele rondar 15–20 min).

## Enviar el video a Telegram (opcional)

Cuando el workflow termine, en `Proyecto-studio/proyecto-studio-shorts` se puede lanzar **Actions → Enviar video a Telegram** con:
- `repo`: `Proyecto-studio/viral-claude-shorts`
- `tag`: la etiqueta de la Release (por ejemplo `hello-cartoon-v1`)
- `caption`: el texto que acompaña al video
- `duration`: la duración en segundos

Ese envío manda **solo el video** (sin storyboard ni informe).
