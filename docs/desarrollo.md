# Notas de desarrollo

## Añadir una lección

1. Crea `src/content/lecciones/mi-leccion.mdx` (copia la cabecera de otra) y su página en `src/pages/lecciones/`.
2. Escribe sus páginas como en `LeccionRag.tsx`: cada una lleva texto y una escena (`d`) o un gráfico (`fig`). `cap` abre capítulo.
3. Registra sus retos en `src/retos/index.ts` y su dibujo en `src/components/Arte.astro`.

## Guardado sin publicar

Astro no publica lo que empieza por `_`: las rutas de estudio, la biblioteca de enlaces y las lecciones de Python y SQL siguen en `src/pages/`.
