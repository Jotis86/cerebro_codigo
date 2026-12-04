import { ids as python } from './python';
import { ids as sql } from './sql';
import { ids as ml } from './ml';
import { ids as llm } from './llm';
import { ids as rag } from './rag';

// Retos que cuentan para completar cada lección (clave = nombre del archivo .mdx).
export const retosPorLeccion: Record<string, string[]> = { python, sql, 'machine-learning': ml, rag, llm };
