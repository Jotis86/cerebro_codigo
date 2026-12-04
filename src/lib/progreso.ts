// El progreso vive solo en el navegador de cada persona.
import { useSyncExternalStore } from 'react';

const CLAVE = 'cyc:progreso';
const EVENTO = 'cyc:progreso';
let memoria = '[]'; // respaldo si localStorage está bloqueado

const crudo = () => {
  try { return localStorage.getItem(CLAVE) ?? memoria; } catch { return memoria; }
};

export function leer(): Set<string> {
  try { return new Set(JSON.parse(crudo())); } catch { return new Set(); }
}

export function marcar(id: string, hecho = true) {
  const s = leer();
  if (s.has(id) === hecho) return;
  hecho ? s.add(id) : s.delete(id);
  memoria = JSON.stringify([...s]);
  try { localStorage.setItem(CLAVE, memoria); } catch { /* sigue en memoria */ }
  window.dispatchEvent(new Event(EVENTO));
}

export function alCambiar(fn: () => void) {
  window.addEventListener(EVENTO, fn);
  window.addEventListener('storage', fn);
  return () => { window.removeEventListener(EVENTO, fn); window.removeEventListener('storage', fn); };
}

export function useHecho(id: string) {
  return useSyncExternalStore(alCambiar, () => leer().has(id), () => false);
}
