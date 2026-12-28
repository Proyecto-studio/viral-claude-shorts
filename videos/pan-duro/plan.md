# Plan: pan-duro (2.5D cartoon)

## Idea
¿Por qué el pan de ayer queda duro? Doña Rosa, panadera de plaza, se lo explica a cuatro clientes con voces y acentos distintos. Gancho: el pan duro no está dañado, solo se secó; y un buen pan nunca se desperdicia.

## Cast (original, flat 2D cards)
- **Doña Rosa** (voz es-ES Elvira): panadera mayor, complexión robusta (`build: 'stout'`), vestido terracota `#b9543f`, mangas `#a84936`, pelo gris `#ddd5c8` (`hat: 'hair'`), delantal blanco dibujado como tarjeta (`pd-apron`). Estados: `neutral` (escucha), `smile` (explica), `grin`, `smile_closed`, `relief`, `relief_open`; saluda con `wave` en el cierre.
- **Lucas** (voz es-MX Jorge): niño (`CT.KID`, gorra roja, chaqueta naranja). Estados: `smile` (pregunta), `grin` (final), `shock` (sorpresa breve en el gancho).
- **Valentina** (voz es-CO Salome): joven de vestido verde azulado `#3f8f8a`, pelo oscuro `#3b241c` (`hat: 'hair'`), complexión adulta. Estados: `neutral`, `smile`, `smile_closed`.
- **Tomás** (voz es-AR Tomas): hombre joven de abrigo azul `#3f6fb5`, pelo castaño `#5a3b2a`, pantalón `#4a4038`. Estados: `neutral`, `smile`, `grin`.
- **Don Julián** (voz es-PE Alex): hombre mayor robusto (`build: 'stout'`), abrigo verde oliva `#5d7a3a`, pelo y bigote gris `#c9c2b6`. Estados: `neutral`, `smile`, `grin`.

## Sets (one set: "Plaza de la panadería")
- Cielo día / hora dorada (solo el cierre). Suelo de adoquín cálido, plaza pequeña.
- **Panadería**: casa principal al fondo (estilo 4, balcón y puerta central), casas laterales, árboles redondos y arbustos.
- **Puesto**: mostrador de madera con tablas, toldo a rayas amarillo crema con fleco, postes y cartel colgante con un pan dibujado (símbolo, sin texto).
- **Horno de ladrillo** a la izquierda (cúpula, boca encendida naranja, chimenea).
- **Nevera retro** mint a la derecha (cuerpo redondeado, manija cromada, copo de nieve).
- **Congelador** arcón azul claro delante a la izquierda (tapa, manija, copo de nieve).
- **Mostrador**: canasta con baguettes, tabla con hogaza (el pan protagonista), tostadora roja con rebanada que salta.
- Ambiente: `crowd` en escenas de plaza, `room` en las explicaciones; luz `day` en 1–8 y `golden` en el cierre.

## Camera shots (una por escena, todas distintas)
1. **Grúa de apertura** (0–4.5 s): baja desde lo alto de la plaza hasta un plano medio de Lucas y Doña Rosa en el mostrador.
2. **Primer plano de Doña Rosa** (4.5–9.9 s): cámara a la derecha del mostrador, paneo suave hacia la hogaza; primer plano con desenfoque.
3. **Contrapicado de Valentina** (9.9–12.4 s): desde la izquierda y algo baja, Valentina a la derecha con la nevera detrás.
4. **Paneo mostrador → congelador** (12.4–18.3 s): empieza en Doña Rosa y gira a la izquierda hasta el congelador.
5. **Plano medio de Tomás** (18.3–20.6 s): desde la izquierda, Tomás a la derecha y la tostadora en primer término; salta la tostada.
6. **Detalle de la tostadora** (20.6–23.0 s): primerísimo plano de la tostadora con la rebanada y Doña Rosa desenfocada al fondo; olas de calor.
7. **De la hogaza a Doña Rosa** (23.0–27.0 s): empieza en la hogaza de la tabla y sube hasta la cara de Doña Rosa.
8. **Tres cuartos de Don Julián** (27.0–30.8 s): desde la derecha, Don Julián a la izquierda y Doña Rosa al fondo.
9. **Contrapicado final → gran plano general** (30.8–36.4 s): arranca cerca de Doña Rosa ("Claro") y se abre a los cinco en hora dorada con confeti de estrellas.

## Visual language
- Copo de nieve azul (`pdSnow`): aparece con "nevera", "frío" y "congelador"; escala y gira levemente.
- Olas de calor naranjas (`pdHeat`): suben sobre la tostada con "calor" y "ablanda".
- Estrella/brillo (`stars`, `burst`), humo (`puff`): celebran cada pequeño descubrimiento.
- El pan: hogaza dorada en tabla; rebanada que salta de la tostadora en "tostamos".

## Sound
- Tono general: curiosidad → calma → curiosidad → calma → curioso → juguetón → asombro → curiosidad → triunfo.
- Moods: curious, calm, curious, calm, curious, playful, wonder, curious, triumphant.
- SFX en los momentos clave (thump, shimmer, pop, tick, whoosh), máximo dos por escena.
