# Cerebro y Código

**Web: [cerebrocodigo.vercel.app](https://cerebrocodigo.vercel.app)**

Tres lecciones para entender la IA por dentro: **LLM**, **RAG** y **machine learning**. Cada página explica una idea y tiene un gráfico, casi siempre interactivo.

![Portada](docs/portada.png)

| LLM: cómo se calcula la atención | RAG: dos buscadores, el mismo examen |
|---|---|
| ![Página sobre la atención](docs/llm.png) | ![Página sobre la búsqueda](docs/rag.png) |

## Cómo está hecho

Es una web estática con Astro, React y TypeScript. Estas decisiones le dieron forma:

- **Un modelo real, sin servidor.** Enseñar cómo decide un LLM pide un modelo de verdad, pero ejecutarlo en cada visita sería lento y caro. `scripts/llm_datos.py` ejecuta Qwen 2.5 (1.500 millones de parámetros) una sola vez y guarda sus tokens, su atención, lo que predice en cada capa y un árbol de frases posibles. La web solo lee esos resultados.
- **Medir antes de afirmar.** `scripts/rag-examen.mjs` compara tres buscadores con las mismas 19 preguntas: por palabras (BM25) coloca la frase correcta entre las tres primeras en 5; por significado, en 17 y 18. Son pocas preguntas y están escritas con otras palabras a propósito.
- **Una función descartada.** Hubo una búsqueda sobre el texto del visitante, dentro de su navegador. Funcionaba, pero obligaba a descargar 135 MB, la espera iba de 7 segundos a 2 minutos y no redactaba la respuesta.
- **Una escena, muchas lecciones.** `Escenario.tsx` se ocupa de los capítulos, la escala, el teclado y el móvil. Cada lección solo describe dónde está cada pieza en cada página.
- **Código que se corrige solo.** Los ejercicios ejecutan Python con Pyodide en un Web Worker. Si el código tarda más de 8 segundos, se detiene.

**Lo que falta:** una versión en inglés, un examen de búsqueda con más preguntas y una lección sobre agentes.

## Desarrollo

    npm install
    npm run dev      # http://localhost:4321
    npm run check    # tipos
    npm test         # recorre las lecciones en Chrome, en escritorio y en móvil

Para publicarla, importa el repositorio en Vercel.

## Añadir una lección

1. Crea `src/content/lecciones/mi-leccion.mdx` (copia la cabecera de otra) y su página en `src/pages/lecciones/`.
2. Escribe sus páginas como en `LeccionRag.tsx`: cada una lleva texto y una escena (`d`) o un gráfico (`fig`). `cap` abre capítulo.
3. Registra sus retos en `src/retos/index.ts` y su dibujo en `src/components/Arte.astro`.

## Guardado sin publicar

Astro no publica lo que empieza por `_`: las rutas de estudio, la biblioteca de enlaces y las lecciones de Python y SQL siguen en `src/pages/`.
