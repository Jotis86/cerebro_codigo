import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const lecciones = defineCollection({
  loader: glob({ pattern: '*.mdx', base: './src/content/lecciones' }),
  schema: z.object({
    titulo: z.string(),
    resumen: z.string(),
    tema: z.string(),
    orden: z.number(),
    formato: z.enum(['pagina', 'escena']).default('pagina'), // 'escena' tiene su propia página
    color: z.enum(['amarillo', 'menta', 'coral', 'lila']),
    ampliar: z.array(z.object({ nombre: z.string(), url: z.url(), desc: z.string() })),
  }),
});

export const collections = { lecciones };
