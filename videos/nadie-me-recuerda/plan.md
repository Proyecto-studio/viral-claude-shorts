# Nadie me recuerda — plan (2.5D cartoon, español, ~73 s)

Mini-serie, episodio 1. Valentina despierta y nadie la recuerda: su mamá cree que es una extraña, su
hermanito se asusta y su mejor amigo no sabe quién es. Su celular no tiene fotos suyas ni su nombre.
Cuando aparece Don Julián con una foto vieja, todo se vuelve más raro: en la foto está ella, con su
familia y Tomás… pero la foto tiene veinte años. Gancho final para la parte 2.

## Reparto y voces (edge-tts, una voz por personaje)
- **Valentina** (protagonista) — `es-CO-SalomeNeural`, tono suave, pasa de confundida a triste y luego a aterrada.
- **Mamá** — `es-ES-ElviraNeural`, seca y enojada.
- **Lucas** (hermanito) — `es-MX-JorgeNeural`, asustado.
- **Tomás** (mejor amigo) — `es-AR-TomasNeural`, incómodo.
- **Don Julián** (fotógrafo viejo) — `es-PE-AlexNeural`, grave y lento.

Audio más humano: pausas y puntuación natural por línea, `rate`/`pitch` distintos por personaje,
respiraciones suaves antes de las líneas marcadas, EQ cálido + compresión suave + reverb corta.
El guion está en `script.json`; `voice/generar_voz.py` genera `audio.wav` + `words.json`.

## Caras y emociones (estilo 2.5d_cartoon)
Se amplió el motor de caras (`styles/2.5d_cartoon/src/toon.ts`) con emociones completas (cejas, ojos,
boca y lágrimas/sudor): `angry`, `furious`, `sad`, `cry`, `scared`, `worried`, `suspicious`, `tender`,
`wonder`, `determined`, además de las 14 originales. La opción `talk` (0..1) cambia la boca por una
boca abierta que se mueve al ritmo de cada línea (redonda, grito, llanto, sorpresa), manteniendo la
emoción. En las visuales se usa `nmTalk(t, t0, t1, seed)` que devuelve 0 / 0.45 / 0.8 / 1 según la sílaba.

## Caminata
Pasos cortos y rápidos: `nmStep(t, speed, stepLen=0.32)` con `stride ≈ 0.42`, y en vista de frente
`stroll` con `phase` rápida. Valentina entra caminando a la plaza en pasos cortos.

## Escenografía (un mundo, tres zonas)
- **Casa de Valentina** (`x ≈ +62`): cuarto + cocina en diorama abierto. Cama con cobija, ventana con
  cortinas, mesita con lámpara, mesa y sillas, cocina, cuadros. Día cálido.
- **Plaza** (`x ≈ 0`): la plaza de pan-duro (puesto de pan, casas, árboles) con banca nueva. Día claro
  para Tomás, luz fría/azulada para la duda, dorada para la llegada de Don Julián.
- **Estudio de fotos de Don Julián** (`x ≈ -62`): local antiguo con pared de fotos enmarcadas, mostrador,
  cámara vieja con trípode, lámpara sepia. Luz dorada/tenue.

## Escenas (16, 2–7 s; música y ambiente por escena)
1. **despierta** — Valentina despierta en su cama: «Mamá… soy yo, Valentina.» (título: ¿Nadie me recuerda?)
2. **mama** — Mamá furiosa: «¿Valentina? ¿Quién eres? ¡Yo no tengo ninguna hija!»
3. **hermanito** — Valentina suplica a Lucas; Lucas se esconde.
4. **senora_rara** — Lucas asustado: «¡Mamá! ¿Quién es esta señora rara?»
5. **tomas** — Plaza: Valentina entra con pasos cortos y saluda a Tomás.
6. **lo_siento** — Tomás: «¿Valentina?… Lo siento… yo no sé quién eres.»
7. **celular** — Primer plano del celular: galería vacía, contactos sin su nombre.
8. **existo** — Plaza fría y azulada; la gente pasa sin mirarla: «¿entonces yo existo?»
9. **te_recuerdo** — Luz dorada; aparece Don Julián: «Yo sí te recuerdo, Valentina.»
10. **me_conoce** — Valentina, asombrada: «¿Usted… me conoce?»
11. **la_foto** — Don Julián muestra la foto vieja: «Hace un año que busco a la chica de esta foto.»
12. **esa_soy_yo** — Valentina reconoce a su familia y a Tomás en la foto.
13. **veinte_anos** — Don Julián, grave: «Esa foto es de hace veinte años.» (foto sellada: HACE 20 AÑOS)
14. **quien_soy** — Primer plano de Valentina: «¿Veinte años?… Entonces… ¿quién soy?»
15. **igual_que_mi_hija** — Don Julián: «Te llamas Valentina… igual que mi hija.»
16. **desaparecio** — «La que desapareció hace veinte años.» Cierre con retrato de la hija y “CONTINUARÁ…”.

## Efectos y recursos
Marcas de enojo, signos de exclamación/interrogación, corazón/recuerdo, destellos, viñeta de frío,
foto sepia dibujada (con Valentina, Mamá, Lucas y Tomás), celular con pantalla, retrato de la hija,
sello «HACE 20 AÑOS». Cámara: acercamientos, paneos, grúa, contrapicados; luz y DOF por escena.
