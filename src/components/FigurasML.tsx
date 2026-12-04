// Gráficos del libro de machine learning. Los de alumnos se calculan con los datos de la lección.
import { useState, type MouseEvent, type ReactNode } from 'react';
import { F, Control, Ejes, medidas, dec, pct, Elige, Glosario as Terminos, Neurona as Celula } from './figuras';
import { notas, sueno, nuevos, recta, polinomio, ecm } from '../lib/ml';

const Trio = ({ d, cita }: { d: [string, string, string, string][]; cita?: boolean }) => <div className="trio">{d.map(([c, a, b, q]) => <div key={a} style={{ background: `var(--${c})` }}><b>{a}</b><span>{b}</span>{cita ? <q>{q}</q> : <em>{q}</em>}</div>)}</div>;

const Tipos = () => <Trio cita d={[['menta', '¿Cuánto?', 'Regresión: la respuesta es un número.', '¿Qué nota sacará Noa?'], ['amarillo', '¿Cuál?', 'Clasificación: la respuesta es una categoría.', '¿Este correo es spam?'], ['lila', '¿Quién se parece?', 'Agrupamiento: no hay respuesta correcta.', '¿Qué tipos de cliente tengo?']]} />;

function Castigo({ c }: { c: boolean }) {
  const [f, setF] = useState(2);
  const [W, H] = medidas(c), X = (n: number) => 62 + (n / 4) * (W - 88), Y = (e: number) => H - 62 - (e / 16) * (H - 96);
  return <><Ejes W={W} H={H} ex="Puntos de fallo" ey="Castigo" izq x={[0, 1, 2, 3, 4].map((n) => [X(n), `${n}`])} y={[4, 8, 12, 16].map((e) => [Y(e), `${e}`])}>
    <path d={`M${X(0)} ${Y(0)}L${X(4)} ${Y(4)}`} stroke="var(--coral)" strokeWidth="5" /><path d={Array.from({ length: 41 }, (_, i) => `${i ? 'L' : 'M'}${X(i / 10)} ${Y((i / 10) ** 2)}`).join('')} fill="none" stroke="var(--boton)" strokeWidth="5" />
    <circle cx={X(f)} cy={Y(f)} r="11" fill="var(--coral)" /><circle cx={X(f)} cy={Y(f * f)} r="11" fill="var(--boton)" /></Ejes>
    <p className="cifra"><span className="muestra" style={{ background: 'var(--coral)' }}>Tal cual {dec(f, 1)}</span><span className="muestra" style={{ background: 'var(--boton)', color: '#fff' }}>Al cuadrado {dec(f * f, 1)}</span></p>
    <Control nombre="Puntos de fallo" valor={dec(f, 1)} min={0} max={4} step={0.5} value={f} onChange={setF} /></>;
}

const m = recta(notas), minimo = ecm(notas, (x) => m.a * x + m.b);
const varianza = notas.reduce((s, [x]) => s + (x - m.mx) ** 2, 0) / notas.length;
const RITMOS: [string, number, string][] = [['Pequeño', 0.004, 'amarillo'], ['Medio', 0.04, 'boton'], ['Enorme', 0.16, 'coral']];
const errorTras = (r: number, n: number) => minimo + varianza * ((-0.6 - m.a) * (1 - 2 * r * varianza) ** n) ** 2;
function Ritmos({ c }: { c: boolean }) {
  const [W, H] = medidas(c), X = (n: number) => 70 + (n / 20) * (W - 100), Y = (e: number) => H - 62 - (Math.min(e, 24) / 24) * (H - 96);
  return <F pie={<>{RITMOS.map(([n, , col]) => <span key={n} className="muestra" style={{ background: `var(--${col})`, color: col === 'boton' ? '#fff' : undefined }}>{n}</span>)}<br />Calculado con los ocho alumnos.</>}>
    <Ejes W={W} H={H} ex="Pasos dados" ey="Error" x={[0, 5, 10, 15, 20].map((n) => [X(n), `${n}`])} y={[0, 8, 16, 24].map((e) => [Y(e), `${e}`])}>
      {RITMOS.map(([n, r, col]) => { let fuera = false; return <path key={n} d={Array.from({ length: 21 }, (_, i) => i).filter((i) => { const ok = !fuera; if (errorTras(r, i) > 24) fuera = true; return ok; }).map((i, j) => `${j ? 'L' : 'M'}${X(i)} ${Y(errorTras(r, i))}`).join('')} fill="none" stroke={`var(--${col})`} strokeWidth="6" strokeLinejoin="round" />; })}</Ejes></F>;
}

const CURVAS = Array.from({ length: 7 }, (_, i) => polinomio(sueno, i + 1)).map((f) => [ecm(sueno, f), ecm(nuevos, f)]);
function Sobreajuste({ c }: { c: boolean }) {
  const [g, setG] = useState(2);
  const [W, H] = medidas(c), X = (n: number) => 74 + ((n - 1) / 6) * (W - 116), Y = (e: number) => H - 62 - (e / 5) * (H - 92);
  return <><Ejes W={W} H={H} ex="Complejidad del modelo" ey="Error" x={[1, 2, 3, 4, 5, 6, 7].map((n) => [X(n), `${n}`])} y={[0, 1, 2, 3, 4].map((e) => [Y(e), `${e}`])}>
    <path d={`M${X(g)} 14V${H - 58}`} stroke="var(--lila)" strokeWidth="14" strokeLinecap="round" />
    {['coral', 'boton'].map((col, k) => <g key={col}><path d={CURVAS.map((e, i) => `${i ? 'L' : 'M'}${X(i + 1)} ${Y(e[k])}`).join('')} fill="none" stroke={`var(--${col})`} strokeWidth="5" strokeLinejoin="round" /><circle cx={X(g)} cy={Y(CURVAS[g - 1][k])} r="11" fill={`var(--${col})`} /></g>)}</Ejes>
    <p className="cifra"><span className="muestra" style={{ background: 'var(--coral)' }}>Al entrenar {dec(CURVAS[g - 1][0])}</span><span className="muestra" style={{ background: 'var(--boton)', color: '#fff' }}>Alumnos nuevos {dec(CURVAS[g - 1][1])}</span></p>
    <Control nombre="Complejidad" valor={`${g}`} min={1} max={7} step={1} value={g} onChange={setG} /></>;
}

function Vueltas() {
  const [v, setV] = useState(0);
  return <F pie="Amarillo: el grupo que hace de examen en esa vuelta. Pulsa cada una."><div className="vueltas">{[0, 1, 2, 3, 4].map((i) => <button key={i} type="button" aria-pressed={i === v} onClick={() => setV(i)}><b>Vuelta {i + 1}</b>{[0, 1, 2, 3, 4].map((j) => <i key={j} className={i === j ? 'ex' : ''}>{i === v ? (i === j ? 'Examen' : 'Aprende') : ''}</i>)}</button>)}</div></F>;
}

const SPAM = [0.35, 0.48, 0.55, 0.62, 0.7, 0.74, 0.81, 0.88, 0.93, 0.97], BUENO = [0.03, 0.06, 0.09, 0.12, 0.18, 0.22, 0.27, 0.33, 0.41, 0.52, 0.58, 0.66];
function Corte({ c }: { c: boolean }) {
  const [u, setU] = useState(50);
  const [W] = medidas(c), H = c ? 120 : 190, X = (s: number) => 20 + s * (W - 40);
  const si = SPAM.filter((s) => s >= u / 100).length, falsos = BUENO.filter((s) => s >= u / 100).length;
  return <><svg className="grafica" viewBox={`0 0 ${W} ${H}`}><rect className="fondo" width={W} height={H} rx="18" /><rect x={X(u / 100)} width={Math.max(0, W - X(u / 100))} height={H} fill="var(--coral)" opacity=".2" />
    {[[SPAM, 0.3, 'coral'], [BUENO, 0.72, 'menta']].map(([v, y, col]) => (v as number[]).map((s) => <circle key={`${col}${s}`} cx={X(s)} cy={H * Number(y)} r={c ? 8 : 13} fill={`var(--${col})`} stroke="var(--noche)" strokeWidth="2.5" />))}<path d={`M${X(u / 100)} 0V${H}`} stroke="var(--boton)" strokeWidth="5" /></svg>
    <div className="cuatro">{[['menta', si, 'spam a la papelera'], ['coral', falsos, 'correos buenos perdidos'], ['coral', SPAM.length - si, 'spam que se cuela'], ['menta', BUENO.length - falsos, 'correos buenos entregados']].map(([col, n, t]) => <p key={String(t)} style={{ background: `var(--${col})` }}><b>{n}</b> {t}</p>)}</div>
    <p className="cifra">Precisión <b>{si + falsos ? pct(si / (si + falsos)) : '—'}</b>, cobertura <b>{pct(si / SPAM.length)}</b></p>
    <Control nombre="Borrar a partir de" valor={pct(u / 100)} min={5} max={95} step={5} value={u} onChange={setU} /></>;
}

const FALSAS = [20, 51, 90, 111, 133, 177];
function Trampa() {
  const [listo, setListo] = useState(false);
  return <><div className="pagos">{Array.from({ length: 200 }, (_, i) => <i key={i} className={i === 63 || i === 148 ? (listo ? 'caza' : 'mal') : listo && FALSAS.includes(i) ? 'falsa' : ''} />)}</div>
    <p className="cifra">Aciertos <b>{listo ? '97 %' : '99 %'}</b>, fraudes detectados <b>{listo ? '2 de 2' : '0 de 2'}</b></p>
    <div className="accion-fig"><button type="button" className="boton" onClick={() => setListo(!listo)}>{listo ? 'Ver el que siempre dice «no»' : 'Ver uno que sí busca fraudes'}</button></div><p className="pie-fig">200 pagos de ejemplo, dos de ellos fraudulentos.{listo && ' En amarillo, seis falsas alarmas.'}</p></>;
}

function Arbol({ c }: { c: boolean }) {
  const [que, setQue] = useState<'estudio' | 'sueño'>('sueño');
  const [corte, setCorte] = useState(6);
  const d = que === 'estudio' ? notas : sueno, [W] = medidas(c), H = c ? 110 : 170, X = (x: number) => 24 + (x / 11) * (W - 48);
  const bien = d.filter(([x, n]) => x > corte === n >= 5).length;
  return <><div className="accion-fig">{(['estudio', 'sueño'] as const).map((q) => <button key={q} type="button" className="chip" aria-pressed={que === q} onClick={() => setQue(q)}>Horas de {q}</button>)}</div>
    <p className="cifra">¿Más de {dec(corte, 1)} horas de {que}? Entonces aprueba</p>
    <svg className="grafica" viewBox={`0 0 ${W} ${H}`}><rect className="fondo" width={W} height={H} rx="18" /><rect x={X(corte)} width={W - X(corte)} height={H} fill="var(--menta)" opacity=".25" />
      {d.map(([x, n], i) => <g key={i}><circle cx={X(x)} cy={H / 2} r={c ? 13 : 23} fill={`var(--${n >= 5 ? 'menta' : 'coral'})`} stroke="var(--noche)" strokeWidth="2.5" /><text x={X(x)} y={H / 2 + (c ? 4 : 6)} textAnchor="middle" style={{ fill: 'var(--noche)', fontSize: c ? 11 : 17 }}>{dec(n, 1)}</text></g>)}<path d={`M${X(corte)} 0V${H}`} stroke="var(--boton)" strokeWidth="5" /></svg>
    <p className="cifra">Acierta <b>{bien} de 8</b></p><Control nombre="Dónde cortar" valor={dec(corte, 1)} min={0.5} max={10.5} step={0.25} value={corte} onChange={setCorte} /></>;
}

const Familias = () => <Trio d={[['menta', 'Lineales', 'Rápidos y fáciles de explicar.', 'Empieza siempre por aquí, aunque solo sea para comparar.'], ['amarillo', 'Árboles', 'Muchos árboles que votan juntos.', 'Suelen ganar con tablas de datos.'], ['lila', 'Redes neuronales', 'Muy potentes y con mucha hambre de datos.', 'Para texto, imágenes y sonido.']]} />;

const COLS: [string, string, string][] = [['Horas de estudio', '6', 'Se sabe antes del examen, así que vale.'], ['Horas de sueño', '7,5', 'Se sabe antes del examen, así que vale.'], ['Va a recuperación', 'No', 'Es esta. Solo se sabe cuando ya hay nota, así que el modelo estaría copiando.']];
function Fuga() {
  const [s, setS] = useState(-1);
  return <><p className="cifra">¿Qué columna hace trampa?</p><div className="trio columnas">{COLS.map(([n, v], i) => <button key={n} type="button" aria-pressed={s === i} className={s === i ? (i === 2 ? 'bien' : 'mal') : ''} onClick={() => setS(i)}><b>{n}</b><span>{v}</span></button>)}</div>
    <p className="cifra" role="status">{s < 0 ? 'Queremos predecir la nota antes del examen.' : COLS[s][2]}</p></>;
}

const MESES = [0.5, 0.52, 0.5, 0.55, 0.62, 0.95, 1.35, 1.7, 2.05, 2.3];
function Deriva({ c }: { c: boolean }) {
  const [re, setRe] = useState(false);
  const [W, H] = medidas(c), X = (n: number) => 76 + (n / 9) * (W - 112), Y = (e: number) => H - 62 - (e / 2.5) * (H - 92);
  const d = re ? MESES.map((e, i) => (i < 6 ? e : 0.55 + (i % 2) * 0.04)) : MESES;
  return <><Ejes W={W} H={H} ex="Mes" ey="Error" x={[1, 3, 5, 7, 9].map((n) => [X(n - 1), `${n}`])} y={[0, 1, 2].map((e) => [Y(e), `${e}`])}>
    <path d={`M${X(0)} ${Y(0.8)}H${X(9)}`} stroke="var(--coral)" strokeWidth="4" strokeDasharray="12 9" /><path d={d.map((e, i) => `${i ? 'L' : 'M'}${X(i)} ${Y(e)}`).join('')} fill="none" stroke="var(--boton)" strokeWidth="6" strokeLinejoin="round" /></Ejes>
    <div className="accion-fig"><button type="button" className="boton" onClick={() => setRe(!re)}>{re ? 'Dejarlo sin vigilar' : 'Reentrenar cuando salte la alarma'}</button></div><p className="pie-fig">Datos de ejemplo. La línea discontinua es la alarma.</p></>;
}

const TABLA = [['Ana', '5', '6,1'], ['Leo', '250', '7,0'], ['Sara', '3', '—'], ['Iván', '7', '7,4'], ['Eva', '6', '12']];
const MALAS: Record<string, string> = { '1-1': '250 horas en una semana es imposible. Será un 25 o un 2,5: hay que preguntar.', '2-2': 'Falta la nota. Sin respuesta, esta fila no sirve para aprender.', '4-2': 'Las notas llegan hasta 10. Es un error al apuntarla.' };
function Sucios() {
  const [v, setV] = useState<string[]>([]);
  const [u, setU] = useState('');
  return <><p className="cifra">Encuentra los 3 errores: <b>{v.length} de 3</b></p><div className="tabla-fig celdas"><p><span>Alumno</span><span>Horas</span><span>Nota</span></p>{TABLA.map((f, i) => <p key={f[0]}>{f.map((c, j) => { const k = `${i}-${j}`; return <button key={j} type="button" className={v.includes(k) ? 'mal' : ''} onClick={() => { setU(MALAS[k] ?? 'Este dato parece correcto.'); if (MALAS[k] && !v.includes(k)) setV([...v, k]); }}>{c}</button>; })}</p>)}</div>
    <p role="status" className="pie-fig dos-lineas">{u || 'Pulsa los datos que te parezcan raros.'}</p></>;
}

function Categorias() {
  const [b, setB] = useState(false);
  const C = ['Bilbao', 'Madrid', 'Sevilla'];
  return <><div className="accion-fig"><button type="button" className="chip" aria-pressed={!b} onClick={() => setB(false)}>Un número por ciudad</button><button type="button" className="chip" aria-pressed={b} onClick={() => setB(true)}>Una columna por ciudad</button></div>
    <div className={`tabla-fig ${b ? 'cuatro-col' : 'pares'}`}><p><span>Ciudad</span>{b ? C.map((c) => <span key={c}>¿{c}?</span>) : <span>Número</span>}</p>{C.map((c, i) => <p key={c}><span>{c}</span>{b ? C.map((d) => <b key={d}>{c === d ? 1 : 0}</b>) : <b>{i + 1}</b>}</p>)}</div>
    <p className="cifra">{b ? 'Cada ciudad es independiente.' : 'El modelo creerá que Sevilla es el triple que Bilbao.'}</p></>;
}

const GENTE: [string, number, number][] = [['Marta', 60, 30500], ['Pau', 26, 32000]];
function Escala() {
  const [n, setN] = useState(false);
  const d = GENTE.map(([, e, s]) => (n ? Math.hypot((e - 25) / 40, (s - 30000) / 45000) : Math.hypot(e - 25, s - 30000))), g = d[0] < d[1] ? 0 : 1;
  return <><p className="cifra">¿Quién se parece más a Luis? Tiene 25 años y gana 30.000 €</p><div className="tabla-fig cuatro-col"><p><span>Persona</span><span>Edad</span><span>Sueldo</span><span>Distancia</span></p>{GENTE.map(([p, e, s], i) => <p key={p} className={i === g ? 'gana' : ''}><span>{p}</span><span>{e}</span><span>{s.toLocaleString('es-ES')} €</span><b>{n ? dec(d[i]) : Math.round(d[i]).toLocaleString('es-ES')}</b></p>)}</div>
    <div className="accion-fig"><button type="button" className="boton" onClick={() => setN(!n)}>{n ? 'Volver a los datos originales' : 'Poner los datos en la misma escala'}</button></div></>;
}

function Sigmoide({ c }: { c: boolean }) {
  const [x, setX] = useState(5);
  const [W, H] = medidas(c), X = (h: number) => 72 + (h / 10) * (W - 102), Y = (p: number) => H - 62 - p * (H - 96), f = (h: number) => 1 / (1 + Math.exp(-(1.6 * h - 6)));
  return <><Ejes W={W} H={H} ex="Horas de estudio" ey="" x={[0, 2, 4, 6, 8, 10].map((h) => [X(h), `${h}`])} y={[0, 0.5, 1].map((p) => [Y(p), `${p * 100} %`])}>
    <path d={Array.from({ length: 51 }, (_, i) => `${i ? 'L' : 'M'}${X(i / 5)} ${Y(f(i / 5))}`).join('')} fill="none" stroke="var(--boton)" strokeWidth="6" />{notas.map(([h, n]) => <circle key={h} cx={X(h)} cy={Y(n >= 5 ? 1 : 0)} r={c ? 7 : 10} fill={`var(--${n >= 5 ? 'menta' : 'coral'})`} stroke="var(--noche)" strokeWidth="2" />)}<circle cx={X(x)} cy={Y(f(x))} r="13" fill="var(--amarillo)" stroke="var(--noche)" strokeWidth="3" /></Ejes>
    <p className="cifra">Probabilidad de aprobar: <b>{f(x) > 0.99 ? '> 99 %' : pct(f(x))}</b></p><Control nombre="Horas de estudio" valor={dec(x, 1)} min={0} max={10} step={0.5} value={x} onChange={setX} /></>;
}

const combina = (n: number, k: number) => { let r = 1; for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i; return r; };
const mayoria = (n: number, p: number) => Array.from({ length: n + 1 }, (_, k) => k).filter((k) => k > n / 2).reduce((s, k) => s + combina(n, k) * p ** k * (1 - p) ** (n - k), 0);
function Bosque() {
  const [n, setN] = useState(11);
  return <><div className="arboles">{Array.from({ length: n }, (_, i) => <i key={i} className={(i * 7) % 10 < 4 && n > 1 ? 'no' : ''} />)}</div><p className="cifra">Cada árbol acierta el <b>60 %</b>. Votando juntos, el <b>{pct(mayoria(n, 0.6))}</b></p>
    <Control nombre="Árboles que votan" valor={`${n}`} min={1} max={51} step={2} value={n} onChange={setN} /><p className="pie-fig">Cálculo con árboles que fallan por motivos distintos. En la práctica se parecen y mejora menos.</p></>;
}

const Neurona = () => <Celula a="Horas de estudio" b="Horas de sueño" sale="«Va preparado»" />;

const semilla = (() => { let s = 31; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
const FLORES = Array.from({ length: 28 }, (_, i) => { const b = i % 2; return [(b ? 265 : 145) + (semilla() + semilla() - 1) * 125, (b ? 90 : 160) + (semilla() + semilla() - 1) * 85, b]; });
function Cercanos() {
  const [k, setK] = useState(3);
  const [q, setQ] = useState([205, 125]);
  const v = FLORES.map((_, i) => i).sort((a, b) => Math.hypot(FLORES[a][0] - q[0], FLORES[a][1] - q[1]) - Math.hypot(FLORES[b][0] - q[0], FLORES[b][1] - q[1])).slice(0, k), a = v.filter((i) => FLORES[i][2]).length;
  const toca = (e: MouseEvent<SVGSVGElement>) => { const r = e.currentTarget.getBoundingClientRect(), s = Math.min(r.width / 410, r.height / 245); setQ([(e.clientX - r.left - (r.width - 410 * s) / 2) / s, (e.clientY - r.top - (r.height - 245 * s) / 2) / s].map((n, i) => Math.max(10, Math.min(i ? 235 : 400, n)))); };
  return <><svg className="grafica toca" viewBox="0 0 410 245" onClick={toca}><rect className="fondo" width="410" height="245" rx="14" />{v.map((i) => <line key={i} x1={q[0]} y1={q[1]} x2={FLORES[i][0]} y2={FLORES[i][1]} style={{ stroke: 'var(--boton)', strokeWidth: 2.5 }} />)}{FLORES.map((f, i) => <circle key={i} cx={f[0]} cy={f[1]} r="6.5" fill={`var(--${f[2] ? 'coral' : 'menta'})`} stroke="var(--noche)" strokeWidth="1.5" />)}<circle cx={q[0]} cy={q[1]} r="10" fill="var(--amarillo)" stroke="var(--noche)" strokeWidth="2.5" /></svg>
    <p className="cifra">Rojos: {a}. Verdes: {k - a}. Se decide por <b>{a > k / 2 ? 'rojo' : 'verde'}</b></p><Control nombre="Vecinos que consulta" valor={`${k}`} min={1} max={9} step={2} value={k} onChange={setK} /></>;
}

const CLIENTES = Array.from({ length: 36 }, (_, i) => { const c = [[90, 70], [310, 80], [200, 190]][i % 3]; return [c[0] + (semilla() + semilla() - 1) * 75, c[1] + (semilla() + semilla() - 1) * 50]; });
const INICIO = [[333, 149], [239, 42], [174, 104]];
const grupoDe = (p: number[], c: number[][]) => c.reduce((m, x, i) => (Math.hypot(p[0] - x[0], p[1] - x[1]) < Math.hypot(p[0] - c[m][0], p[1] - c[m][1]) ? i : m), 0);
function Grupos() {
  const [c, setC] = useState(INICIO);
  const [n, setN] = useState(0);
  const g = CLIENTES.map((p) => grupoDe(p, c)), sig = c.map((x, i) => { const m = CLIENTES.filter((_, j) => g[j] === i); return m.length ? [0, 1].map((k) => m.reduce((s, p) => s + p[k], 0) / m.length) : x; });
  const quieto = sig.every((x, i) => Math.hypot(x[0] - c[i][0], x[1] - c[i][1]) < 0.5);
  return <><svg className="grafica" viewBox="0 0 410 245"><rect className="fondo" width="410" height="245" rx="14" />{CLIENTES.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r="7" fill={`var(--${['menta', 'coral', 'amarillo'][g[i]]})`} stroke="var(--noche)" strokeWidth="1.5" />)}{c.map((x, i) => <rect key={i} className="centro-g" width="20" height="20" rx="5" style={{ transform: `translate(${x[0] - 10}px,${x[1] - 10}px)`, fill: `var(--${['menta', 'coral', 'amarillo'][i]})` }} />)}</svg>
    <div className="accion-fig"><p>{quieto ? <b>Los grupos ya no cambian.</b> : <>Pasos: <b>{n}</b></>}</p>{quieto ? <button type="button" className="enlace-texto" onClick={() => { setC(INICIO); setN(0); }}>Empezar de nuevo</button> : <button type="button" className="boton" onClick={() => { setC(sig); setN(n + 1); }}>Mover al centro de su grupo</button>}</div></>;
}

function Sesgo() {
  const [g, setG] = useState(false);
  const d: [string, number, string][] = g ? [['Grupo A, 860 personas', 0.95, ''], ['Grupo B, 140 personas', 0.6, 'mal']] : [['Todas, 1.000 personas', 0.901, '']];
  return <><p className="cifra">{g ? 'Con el grupo B falla 8 veces más' : 'El modelo acierta el 90 %'}</p><div className="lista-prob ancha">{d.map(([n, p, c]) => <div key={n} className={`prob ${c}`}><span>{n}</span><div><i style={{ width: `${p * 100}%` }} /></div><b>{pct(p)}</b></div>)}</div>
    <div className="accion-fig"><button type="button" className="boton" onClick={() => setG(!g)}>{g ? 'Ver solo la media' : 'Separar por grupos'}</button></div><p className="pie-fig">Datos de ejemplo.</p></>;
}

const Plan = () => <Elige titulo="¿En qué punto estás?" partes={['Haz esto', 'Pregúntate', 'Pasa al siguiente cuando']} opciones={[
  ['1. Definir', 'Escribe qué quieres predecir y para qué.', '¿Qué cambiará si acierto?', 'Sepas cuánto hay que acertar para que sirva.'], ['2. Preparar', 'Reúne datos, límpialos y separa el examen.', '¿Tendré estos datos al predecir?', 'Puedas explicar cada columna.'],
  ['3. Probar', 'Empieza con el modelo más simple.', '¿Supera a la respuesta más tonta?', 'Mejore en datos que no ha visto.'], ['4. Vigilar', 'Mide los aciertos cada semana.', '¿Falla igual con todo el mundo?', 'Nunca: esta parte no se acaba.']]} />;

const Glosario = () => <Terminos terminos={[['Modelo', 'Regla que el ordenador ha aprendido a partir de ejemplos.'], ['Parámetro', 'Número que el modelo ajusta mientras aprende.'], ['Entrenar', 'Ajustar los parámetros para que el error baje.'], ['Regresión', 'Predecir un número.'], ['Clasificación', 'Predecir una categoría.'], ['Agrupamiento', 'Encontrar grupos parecidos sin saber la respuesta.'], ['Gradiente', 'Indica hacia dónde y cuánto cambia el error.'], ['Sobreajuste', 'Memorizar los ejemplos en lugar de aprender el patrón.'], ['Validación', 'Examinar el modelo con datos que no ha visto.'], ['Precisión', 'De lo que el modelo señala, cuánto era correcto.'], ['Cobertura (recall)', 'De lo que había que encontrar, cuánto ha encontrado.'], ['Fuga de datos', 'Usar sin querer información que no tendrás al predecir.']]} />;

const todas: Record<string, (p: { c: boolean }) => ReactNode> = { Tipos, Castigo, Ritmos, Sobreajuste, Vueltas, Corte, Trampa, Arbol, Familias, Fuga, Deriva, Sucios, Categorias, Escala, Sigmoide, Bosque, Neurona, Cercanos, Grupos, Sesgo, Plan, Glosario };
export default function Figura({ id, c, W, H }: { id: string; c: boolean; W: number; H: number }) {
  const G = todas[id];
  return <div className="fig" style={{ width: W, height: H }}><G c={c} /></div>;
}
