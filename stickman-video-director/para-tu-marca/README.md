# Para tu marca: qué estilos gratis te convienen

Esta carpeta responde a una pregunta concreta: **de los estilos de `stickman-video-director` que no necesitan APIs de pago, ¿cuál me sirve para una marca de emprendimiento, dinero, crecimiento personal y persistencia?**

## Resumen

| Puesto | Estilo gratis | Para qué brilla | Puntaje |
|---|---|---|---|
| 1.º | **B15 · Economía ilustrada** | Dinero, precios, ventas y negocios explicados como un cuento. | 5/5 |
| 1.º | **B13 · Humor seco histórico** | Fábulas con giro irónico: fracasos que dejan una lección. | 5/5 |
| 2.º | **B11 · Juegos mentales** | Decisiones, sesgos y disciplina. Ya es vertical 9:16. | 4.5/5 |
| 2.º | **B14 · Supervivencia día a día** | «Día 1… día 30»: la persistencia como serie. | 4.5/5 |
| 3.º | **B9 · Pizarra (whiteboard)** | Explicar paso a paso hábitos, ahorro o métodos. Muy claro, pero visualmente común. | 4/5 |
| 3.º | **B12 · Parallax Animation** | Historias con clima y música; más emoción que consejo práctico. | 3.5/5 |
| 4.º | **B7 · Teatro pixel** | Gamifica el progreso («subir de nivel»). Atrae público gamer o tech. | 3/5 |
| 4.º | **B3 · Televisión retro** | Misterio y terror. Solo como experimento raro dentro de tu marca. | 2.5/5 |

**Conclusión:** empieza con **B15** o **B13**; si lo que quieres es vertical 9:16 desde el primer día, **B11**.

## ¿Estilo único o marca propia con el 3D que ya tenemos?

Lo segundo, pero en este orden:

1. **Valida el tema** con B15, B13 o B11 (gratis, rápidos de producir). Publica 4–6 videos cortos y mira cuál engancha más.
2. **Convierte el que mejor funcione en tu marca propia** usando el estilo `3d` de `viral-claude-shorts` (render local, gratis) con un personaje original.
3. La propuesta creativa es **«El Tercer Intento»** con **Teo**, el constructor: cada video suma un ladrillo a su muro y el progreso se ve.

- Personaje: Teo, stickman original de cabeza redonda, sudadera mostaza y cinturón de herramientas.
- Mundo: taller low-poly cálido (el mismo estilo 3D que ya tienes).
- Firma que se repite: «Nadie gana siempre. Los que crecen, vuelven a intentarlo.»
- Fórmula de 30–45 s: gancho (un fracaso reconocible) → intento que sale mal → lección práctica → un ladrillo al muro.

## Archivos de esta carpeta

| Archivo | Qué es |
|---|---|
| `00-recomendacion-estilos-gratis.jpg` | Guía rápida: los 8 estilos gratis, ordenados y con puntaje. |
| `01-idea-marca-propia-teo.jpg` | Concepto original de marca: personaje Teo, mundo, promesa, fórmula, 6 ideas de episodios y plan de 30 días. |
| `02-storyboard-episodio-1-el-primer-no.jpg` | Storyboard de ejemplo del episodio 1 «El primer NO» (35 s, vertical 9:16, 6 escenas con narración). |
| `03-…` a `10-…` | Copias de los storyboards de los 8 estilos gratis (los originales están en `../storyboards/`). Recomendados primero: B15, B13, B11, B14; luego B9, B12, B7, B3. |
| `11-storyboard-b11-en-3d-el-frasco-vacio.jpg` | Primera prueba: cómo se vería un episodio con la fórmula de B11 (Juegos mentales) pasado a un estilo 3D cálido con Teo: «El frasco vacío» (30 s, vertical 9:16, 6 escenas). |
| `12-storyboard-b11-en-estilo-3d-de-antes-el-frasco-vacio.jpg` | El mismo episodio «El frasco vacío» con el estilo `3d` que el repo tenía antes de pan-duro (low-poly mate, el de «aviones»): cielo claro, pinos cono, nubes icosaedro y los rótulos del tema 3D (etiqueta roja, título con la palabra clave en recuadro azul y tarjeta de dato). |

Las láminas 00, 01, 02, 11 y 12 y el personaje Teo fueron **diseñados y dibujados para esta propuesta** (Pillow/Python, $0). No son capturas del repositorio ni un render final: son guiones visuales para decidir el estilo antes de producir.

## Plan de 30 días para arrancar

| Semana | Acción |
|---|---|
| 1 | Publica 2 videos con B15 o B13 (gratis) y mira cuál engancha más. |
| 2 | Prueba B11 en vertical 9:16 con una historia real o propia. |
| 3 | Pide a Claude Code tu estilo 3D con Teo: mundo, personaje y prueba de 10 s. |
| 4 | Publica 2 videos de marca. Regla: 3 por semana, mismo personaje y firma. |

**Regla de oro:** 1 idea por video · 1 fracaso · 1 lección · 1 ladrillo al final.

## Ejemplo de mensaje para tu agente

```text
Usa el Motor Código (B), estilo B15 "Economía ilustrada", vertical 9:16, 35 segundos, en español.
Tema: por qué conviene guardar el 10% antes de gastar.
No uses ninguna API de pago: solo herramientas locales y voz gratuita (Edge TTS).
Primero muéstrame el guion y una hoja de prueba; espera mi aprobación antes de renderizar.
```

Para la versión de marca propia, cambia la primera línea por:

```text
Usa el estilo 3d de viral-claude-shorts con mi personaje Teo (copia su diseño de stickman-video-director/para-tu-marca/01-idea-marca-propia-teo.jpg).
Formato vertical 9:16, 35 segundos, en español. Tema: «El primer NO».
```
