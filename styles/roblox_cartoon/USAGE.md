# Roblox cartoon (`styles/roblox_cartoon`)

Estilo de caricaturas con **personajes de bloques articulados**: cabeza redondeada tipo cilindro, cara simple y amigable,
colores vivos y sombras limpias. Los personajes se dibujan como cartas iluminadas dentro del escenario 3D del estilo
`3d` (el mismo motor de `styles/2.5d_cartoon`, que **no se modifica**).

## Archivos del video (`videos/<tema>/`)

| archivo | qué es |
|---|---|
| `cast.json` | El reparto: personaje principal (`main`) y amigos/secundarios. Cada uno con su ropa, peinado y accesorio. |
| `script.json` | La narración (voz latina `es-MX-JorgeNeural`, `rate: "-5%"`, pausas). La usa `core/narrate.py`. |
| `scenes.json` | Escenas con `"style": "roblox_cartoon"`, títulos, `highlight`, `mood` y tiempos (`from` en palabras). |
| `world-roblox.ts` | El escenario de bloques (se dibuja una vez). |
| `visuals-roblox.ts` | Las escenas: cámara, poses y expresiones de los personajes (`RB.character(...)`). |

## `cast.json`

```json
{
  "title": "Emprender en equipo",
  "main": "valentin",
  "characters": [
    {
      "id": "valentin", "name": "Valentín", "role": "Emprendedor",
      "skin": "#e8ae82",
      "hair": { "style": "gentleman", "color": "#35251b" },
      "jacket": "#2b3a67", "topStyle": "suit", "shirt": "#f7f4ec", "tie": "#c0394b",
      "buttons": "#e3b84f", "cuff": "#f7f4ec", "pants": "#22315c", "shoes": "#3a2a20",
      "build": "adult", "sleeve": "long"
    }
  ]
}
```

- `hair.style`: `gentleman` (raya y onda), `short`, `curly`, `bun`, `long`, `ponytail`, `bald`, `buzz`.
- `topStyle`: `suit` (saco + camisa + corbata), `blazer` (saco sin corbata), `hoodie` (sudadera con capucha y bolsa),
  `shirt` (camisa con botones).
- `build`: `adult`, `slim`, `stout`, `kid`.
- Opcionales: `glasses`, `moustache` (color), `freckles`, `earrings`, `accent`, `cuff`, `sleeve: "short" | "long"`.

## Personajes en escena

```ts
st.person({ id: 1, who: RB.character("valentin", { pose: "idea", expr: "grin", blink: RB.blinkAt(t, 1) }), at: [0, 0.02, -1.2] });
```

- `RB.character(id?, opts)` usa `cast.main` si no pasas id. El `key` incluye pose, expresión, parpadeo, mirada e
  inclinación, así que se puede animar desde `t` (mismo `t`, misma imagen).
- `expr`: `smile`, `grin`, `laugh`, `wonder`, `determined`, `neutral`, `worried`, `relief`, `smile_closed`, `talk`.
- `pose`: `stand`, `wave`, `cheer`, `idea`, `think`, `point`, `present`, `hips`, `clap`.
- `wave` (0..1) mueve el brazo en `wave`/`cheer`/`clap`; `blink` (0..1) cierra los ojos; `look` (-1..1) mira a los lados;
  `tilt` y `headTilt` inclinan el cuerpo y la cabeza en grados.
- `RB.blinkAt(t, seed)` da un parpadeo natural y determinista.

## Flujo en GitHub Actions

`.github/workflows/render-roblox.yml` (Actions → "Roblox cartoon (todo en GitHub)"):

1. `preparar` (siempre): voz con `edge-tts` (o respeta `audio.mp3`), alineación con `faster-whisper`, validación de
   `scenes.json`, `npm run typecheck` y `storyboard.png` con los personajes. Deja el artefacto
   `roblox-<tema>-storyboard` (storyboard, voz, palabras, análisis y escenas fechadas).
2. `render` y `entregar`: solo si se marca `render_video`. Un runner por escena, unión, música, revisión y publicación
   de `final.mp4` + `storyboard.png` en Releases.

## Probar en local

```bash
cd styles/roblox_cartoon && npm install
cd ../.. && npm run typecheck
```
