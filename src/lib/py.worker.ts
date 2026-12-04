const BASE = 'https://cdn.jsdelivr.net/pyodide/v314.0.8/full/';
const MAX = 20_000;

const carga = (async () => {
  const { loadPyodide } = await import(/* @vite-ignore */ `${BASE}pyodide.mjs`);
  const py = await loadPyodide({ indexURL: BASE });
  postMessage({ tipo: 'listo' });
  return py;
})();
carga.catch(() => postMessage({ tipo: 'fallo' }));

function explicar(e: any, archivo: string) {
  const lineas = String(e.message).trim().split('\n');
  const n = [...String(e.message).matchAll(new RegExp(`File "${archivo}", line (\\d+)`, 'g'))].at(-1)?.[1];
  return { clase: String(e.type ?? 'Error'), texto: lineas.at(-1) ?? '', linea: n ? Number(n) : undefined };
}

onmessage = async ({ data }) => {
  const { id, codigo, test } = data;
  const py = await carga;
  let salida = '';
  const escribir = (s: string) => { if (salida.length < MAX) salida += s + '\n'; };
  py.setStdout({ batched: escribir });
  py.setStderr({ batched: escribir });
  const globals = py.toPy({ __name__: '__main__' });
  const vaciar = () => py.runPython('import sys; sys.stdout.flush()');
  let error, fallo;
  try {
    py.runPython(codigo, { globals, filename: 'reto.py' });
  } catch (e) { error = explicar(e, 'reto.py'); }
  vaciar();
  const visible = salida;
  if (!error && test) {
    globals.set('salida', visible);
    try { py.runPython(test, { globals, filename: 'test.py' }); }
    catch (e) { fallo = explicar(e, 'test.py'); }
    vaciar();
  }
  globals.destroy();
  postMessage({ tipo: 'fin', id, salida: visible, error, fallo });
};

export {};
