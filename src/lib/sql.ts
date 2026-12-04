import type { Database, SqlJsStatic, QueryExecResult } from 'sql.js';
import wasm from 'sql.js/dist/sql-wasm-browser.wasm?url';
import { semilla } from '../retos/sql';

let motor: Promise<SqlJsStatic> | null = null;

function cargar() {
  motor ??= import('sql.js').then((m) => m.default({ locateFile: () => wasm }));
  motor.catch(() => { motor = null; });
  return motor;
}

// Cada consulta estrena base de datos: nada de lo que se borre es permanente.
async function conDB<T>(fn: (db: Database) => T) {
  const SQL = await cargar();
  const db = new SQL.Database();
  try { db.run(semilla); return fn(db); } finally { db.close(); }
}

export const consultar = (sql: string) =>
  conDB((db): QueryExecResult | undefined => db.exec(sql).at(-1));

export async function comprobar(r: QueryExecResult | undefined, solucion: string, ordenada = false) {
  const meta = await consultar(solucion);
  const filas = (q?: QueryExecResult) => {
    const f = (q?.values ?? []).map((v) => JSON.stringify(v));
    return ordenada ? f : f.sort();
  };
  if (JSON.stringify(filas(r)) === JSON.stringify(filas(meta))) return null;
  if (!r) return 'La consulta no devuelve ninguna fila.';
  if (r.columns.length !== meta!.columns.length)
    return `Columnas esperadas: ${meta!.columns.length}. Tu consulta devuelve ${r.columns.length}.`;
  if (r.values.length !== meta!.values.length)
    return `Filas esperadas: ${meta!.values.length}. Tu consulta devuelve ${r.values.length}.`;
  return 'El tamaño es correcto, pero los valores o su orden no coinciden.';
}
