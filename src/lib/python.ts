export interface ErrorPy { clase: string; texto: string; linea?: number }
export interface ResultadoPy { salida: string; error?: ErrorPy; fallo?: ErrorPy }

const LIMITE = 8000;
let worker: Worker | null = null;
let listo: Promise<void> | null = null;
let turno: Promise<unknown> = Promise.resolve();
let n = 0;

function apagar() { worker?.terminate(); worker = null; listo = null; }

export function precargar() {
  if (listo) return listo;
  const w = new Worker(new URL('./py.worker.ts', import.meta.url), { type: 'module' });
  worker = w;
  listo = new Promise<void>((ok, mal) => {
    const falla = () => { apagar(); mal(new Error('No se ha podido cargar Python. Revisa tu conexión y vuelve a ejecutar.')); };
    w.addEventListener('message', ({ data }) => {
      if (data.tipo === 'listo') ok();
      if (data.tipo === 'fallo') falla();
    });
    w.addEventListener('error', falla);
  });
  listo.catch(() => {});
  return listo;
}

async function una(codigo: string, test?: string): Promise<ResultadoPy> {
  await precargar();
  const w = worker!;
  const id = ++n;
  return new Promise((ok, mal) => {
    const reloj = setTimeout(() => {
      apagar();
      mal(new Error('El código lleva 8 segundos sin terminar y lo he parado. ¿Hay un bucle infinito?'));
    }, LIMITE);
    const oir = ({ data }: MessageEvent) => {
      if (data.tipo !== 'fin' || data.id !== id) return;
      clearTimeout(reloj);
      w.removeEventListener('message', oir);
      ok(data);
    };
    w.addEventListener('message', oir);
    w.postMessage({ id, codigo, test });
  });
}

// Las ejecuciones van en fila: comparten un único intérprete.
export function ejecutar(codigo: string, test?: string) {
  const p = turno.then(() => una(codigo, test));
  turno = p.catch(() => {});
  return p;
}
