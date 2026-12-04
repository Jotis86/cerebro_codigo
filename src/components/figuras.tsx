// Piezas comunes de los gráficos de las lecciones.
import { useState, type ReactNode } from 'react';
import './figuras.css';

export const pct = (p: number) => (p < 0.01 ? '< 1 %' : `${Math.round(p * 100)} %`);
export const dec = (n: number, d = 2) => n.toFixed(d).replace('.', ',');
export const tono = ['menta', 'amarillo', 'lila', 'coral'];
export const F = ({ children, pie }: { children: ReactNode; pie?: ReactNode }) => <>{children}{pie && <p className="pie-fig">{pie}</p>}</>;
export function Control({ nombre, valor, ...r }: { nombre: string; valor: string; min: number; max: number; step: number; value: number; onChange: (n: number) => void }) {
  const { onChange, ...resto } = r;
  return <label className="control"><span>{nombre} <b>{valor}</b></span><input type="range" {...resto} onChange={(e) => onChange(+e.target.value)} /></label>;
}
export const Fila = ({ t, p, resto, clase = '' }: { t: string; p: number; resto?: string; clase?: string }) => (
  <div className={`prob ${clase}`}><span>{t}{resto && <em>{resto}</em>}</span><div><i style={{ width: `${p * 100}%` }} /></div><b>{pct(p)}</b></div>);

export function Ejes({ W, H, x, y, ex, ey, izq, children }: { izq?: boolean; W: number; H: number; x: [number, string][]; y: [number, string][]; ex: string; ey: string; children: ReactNode }) {
  return <svg className="grafica" viewBox={`0 0 ${W} ${H}`}><rect x="52" y="10" width={W - 62} height={H - 66} rx="16" className="fondo" />
    {y.map(([p, t]) => <g key={t}><line x1="52" x2={W - 10} y1={p} y2={p} /><text x="46" y={p + 5} textAnchor="end">{t}</text></g>)}
    {x.map(([p, t]) => <text key={t} x={p} y={H - 36} textAnchor="middle">{t}</text>)}<text className="t" x={W - 12} y={H - 10} textAnchor="end">{ex}</text><text className="t" x={izq ? 68 : W - 26} y="38" textAnchor={izq ? 'start' : 'end'}>{ey}</text>{children}</svg>;
}
export const medidas = (c: boolean): [number, number] => (c ? [400, 320] : [820, 470]);


// Botones a la izquierda de la idea, tarjetas con lo que implica cada opción.
export function Elige({ titulo, partes, opciones }: { titulo?: string; partes: string[]; opciones: [string, ...string[]][] }) {
  const [i, setI] = useState(0);
  return <>{titulo && <p className="cifra">{titulo}</p>}<div className="sintomas">{opciones.map(([s], j) => <button key={s} type="button" aria-pressed={i === j} onClick={() => setI(j)}>{s}</button>)}</div>
    <div className="trio">{partes.map((n, j) => <div key={n} style={{ background: `var(--${['amarillo', 'lila', 'menta'][j]})` }}><b>{n}</b><span>{opciones[i][j + 1]}</span></div>)}</div></>;
}

// Una historia que avanza paso a paso.
export function Secuencia({ pasos, pie }: { pasos: [string, string, string][]; pie?: string }) {
  const [n, setN] = useState(1);
  return <><div className="secuencia">{pasos.slice(0, n).map(([q, t, c]) => <div key={t} style={{ background: `var(--${c})` }}><b>{q}</b><span>{t}</span></div>)}</div>
    <div className="accion-fig">{n < pasos.length ? <button type="button" className="boton" onClick={() => setN(n + 1)}>¿Qué pasa después?</button> : <button type="button" className="enlace-texto" onClick={() => setN(1)}>Ver desde el principio</button>}{pie && <p className="pie-fig">{pie}</p>}</div></>;
}

export function Glosario({ terminos }: { terminos: [string, string][] }) {
  const [i, setI] = useState(0);
  return <><div className="glosario">{terminos.map(([t], j) => <button key={t} type="button" aria-pressed={i === j} onClick={() => setI(j)}>{t}</button>)}</div>
    <div className="ficha-q def"><b>{terminos[i][0]}</b><span>{terminos[i][1]}</span></div></>;
}

export function Neurona({ a, b, sale }: { a: string; b: string; sale: string }) {
  const [x, setX] = useState(6);
  const [y, setY] = useState(3);
  const suma = x * 0.8 + y * 0.5 - 4, s = Math.max(0, suma);
  return <><div className="tabla-fig neurona"><p><span>Entrada</span><span>Valor × peso</span><span>Aporta</span></p>
    <p><span>{a}</span><span>{x} × 0,8</span><b>{dec(x * 0.8, 1)}</b></p><p><span>{b}</span><span>{y} × 0,5</span><b>{dec(y * 0.5, 1)}</b></p><p><span>Listón que hay que superar</span><span /><b>−4</b></p>
    <p className={s ? 'gana' : ''}><span>{sale}</span><span>{s ? 'Se activa' : 'Se queda en cero'}</span><b>{dec(s, 1)}</b></p></div>
    <div className="dos"><Control nombre={a} valor={`${x}`} min={0} max={10} step={1} value={x} onChange={setX} /><Control nombre={b} valor={`${y}`} min={0} max={10} step={1} value={y} onChange={setY} /></div></>;
}
