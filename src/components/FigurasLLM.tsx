// Gráficos del libro «Cómo funciona un LLM por dentro». Cada uno se explica solo y guarda su propio estado.
import { useState, type ReactNode } from 'react';
import { pct, dec, tono, F, Control, Fila, Ejes, medidas, Elige, Secuencia, Glosario as Terminos, Neurona as Celula } from './figuras';
import datos from '../data/llm.json';

const softmax = (v: number[]) => { const e = v.map(Math.exp), s = e.reduce((a, b) => a + b, 0); return e.map((x) => x / s); };
const Tareas = () => <F pie="Ejemplos de cómo una tarea se convierte en un texto por completar."><div className="rejilla-fig">
  {[['Traducir', '«Gato» en inglés se dice', 'cat'], ['Responder', 'Pregunta: ¿de qué color es la nieve? Respuesta:', 'blanca'], ['Programar', 'def doble(x): return', 'x * 2'], ['Opinar', 'Reseña: «Se rompió en dos días». El cliente está', 'enfadado']].map(([a, b, d], i) =>
    <div key={a} style={{ background: `var(--${tono[i]})` }}><b>{a}</b><span>{b} <mark>{d}</mark></span></div>)}</div></F>;

function Tamanos() {
  const frase = 'En verano me gusta ir a la';
  const filas: [string, string[], string][] = [['Letras', [...frase], 'Vocabulario diminuto, frase larguísima'], ['Palabras', frase.split(' '), 'Frase corta, vocabulario infinito'], ['Tokens', datos.frases[0].tokens, 'Frase corta y vocabulario de unos 150.000']];
  return <>{filas.map(([n, p, d], k) => <div className="partida" key={n}><p><b>{n}: {p.length} piezas</b><span>{d}</span></p>
    <div>{p.map((t, i) => <i key={i} style={{ background: `var(--${tono[k === 0 ? 2 : i % 4]})` }}>{t.trim() || ' '}</i>)}</div></div>)}</>;
}

const CORPUS = ['cantar', 'cantaba', 'canto', 'encanto', 'planta'];
function Bpe() {
  const [p, setP] = useState(() => CORPUS.map((w) => [...w]));
  const [hechos, setHechos] = useState<string[]>([]);
  const n = new Map<string, number>();
  p.forEach((w) => w.slice(1).forEach((b, i) => n.set(`${w[i]}|${b}`, (n.get(`${w[i]}|${b}`) ?? 0) + 1)));
  const [par, veces] = [...n].reduce((m, x) => (x[1] > m[1] ? x : m), ['', 0] as [string, number]);
  const [a, b] = par.split('|');
  const unir = () => {
    setP(p.map((w) => { const r: string[] = []; for (let i = 0; i < w.length; i++) { if (w[i] === a && w[i + 1] === b) { r.push(a + b); i++; } else r.push(w[i]); } return r; }));
    setHechos([...hechos, a + b]);
  };
  return <>
    <div className="corpus">{p.map((w, i) => <div key={i}>{w.map((t, j) => <i key={j} className={t.length > 1 ? 'unido' : t === a && w[j + 1] === b ? 'va' : t === b && w[j - 1] === a ? 'va' : ''}>{t}</i>)}</div>)}</div>
    <div className="accion-fig">{veces > 1 ? <><p>El par más repetido es <b>{a}</b> + <b>{b}</b>: aparece {veces} veces.</p><button type="button" className="boton" onClick={unir}>Unirlos</button></> : <p>Ya no hay pares que se repitan.</p>}
      {hechos.length > 0 && <button type="button" className="enlace-texto" onClick={() => { setP(CORPUS.map((w) => [...w])); setHechos([]); }}>Empezar de nuevo</button>}</div>
    <p className="pie-fig">Tokens nuevos: {hechos.length ? hechos.map((h) => `«${h}»`).join(', ') : 'ninguno todavía'}</p></>;
}

function Coseno() {
  const [g, setG] = useState(35);
  const r = (x: number) => (x * Math.PI) / 180, c = Math.cos(r(g));
  const flecha = (a: number, col: string, t: string) => { const x = 200 + Math.cos(r(a)) * 130, y = 160 - Math.sin(r(a)) * 130; return <g><path d={`M200 160L${x} ${y}`} stroke={`var(--${col})`} strokeWidth="9" strokeLinecap="round" /><circle cx={x} cy={y} r="11" fill={`var(--${col})`} /><text x={200 + Math.cos(r(a)) * 158} y={165 - Math.sin(r(a)) * 150} textAnchor="middle">{t}</text></g>; };
  return <><svg className="dibujo" viewBox="10 -14 380 330"><circle cx="200" cy="160" r="130" className="anillo-fig" />{flecha(10, 'boton', 'A')}{flecha(10 + g, 'coral', 'B')}</svg>
    <p className="cifra"><b>{dec(c)}</b>{' '}{c > 0.7 ? 'Se usan de forma muy parecida' : c > 0.25 ? 'Tienen algo que ver' : c > -0.25 ? 'No tienen relación' : 'Apuntan a lados contrarios'}</p>
    <Control nombre="Ángulo entre las dos" valor={`${g}°`} min={0} max={180} step={5} value={g} onChange={setG} /></>;
}

const Orden = () => <F pie="Las mismas cinco piezas. Solo cambia el número de posición.">{[['El', 'perro', 'muerde', 'al', 'niño'], ['El', 'niño', 'muerde', 'al', 'perro']].map((f, k) =>
  <div className="frase-fig" key={k}>{f.map((t, i) => <i key={i} style={{ background: `var(--${{ perro: 'coral', 'niño': 'amarillo' }[t] ?? 'menta'})` }}>{t}<small>{i + 1}</small></i>)}</div>)}</F>;

const Qkv = () => <F pie="Esto es una traducción para personas. El modelo solo maneja listas de números."><div className="trio">
  {[['boton', 'Pregunta', 'la', '¿Qué me dice a qué lugar se va?'], ['amarillo', 'Etiqueta', 'verano', 'Soy una estación del año.'], ['menta', 'Contenido', 'verano', 'Calor, vacaciones, sol.']].map(([c, n, t, d]) =>
    <div key={n} className={c} style={{ background: `var(--${c})` }}><b>{n}</b><code>{t}</code><span>{d}</span></div>)}</div></F>;

const ETIQ: [string, number, number][] = [['En', 0, 1], ['verano', 2, 1], ['gusta', 1, 0], ['ir', 1, 1]];
function Puntos() {
  const [q, setQ] = useState([2, 1]);
  const s = ETIQ.map(([, a, b]) => a * q[0] + b * q[1]), m = Math.max(...s);
  return <><p className="cifra">Pregunta de «la»: <b>[{q[0]}, {q[1]}]</b></p>
    <div className="tabla-fig"><p><span>Token</span><span>Etiqueta</span><span>Multiplicar y sumar</span><span>Puntos</span></p>
      {ETIQ.map(([t, a, b], i) => <p key={t} className={s[i] === m ? 'gana' : ''}><code>{t}</code><span>[{a}, {b}]</span><span>{q[0]}×{a} + {q[1]}×{b}</span><b>{s[i]}</b></p>)}</div>
    <div className="dos"><Control nombre="Primer número" valor={`${q[0]}`} min={0} max={3} step={1} value={q[0]} onChange={(n) => setQ([n, q[1]])} /><Control nombre="Segundo número" valor={`${q[1]}`} min={0} max={3} step={1} value={q[1]} onChange={(n) => setQ([q[0], n])} /></div></>;
}

function Softmax() {
  const [v, setV] = useState(5);
  const pts = [1, v, 2, 3], p = softmax(pts);
  return <><div className="tabla-fig"><p><span>Token</span><span>Puntos</span><span>e elevado a los puntos</span><span>Atención</span></p>
    {ETIQ.map(([t], i) => <p key={t} className={p[i] === Math.max(...p) ? 'gana' : ''}><code>{t}</code><span>{dec(pts[i], 1)}</span><span>{dec(Math.exp(pts[i]), 1)}</span><b>{pct(p[i])}</b></p>)}</div>
    <div className="apilada">{ETIQ.map(([t], i) => <i key={t} style={{ flexGrow: p[i], background: `var(--${tono[i]})` }}>{p[i] > 0.12 && t}</i>)}</div>
    <Control nombre="Puntos de «verano»" valor={dec(v, 1)} min={0} max={6} step={0.5} value={v} onChange={setV} /></>;
}

const CONT = [[1, 1, 2, 2], [9, 2, 7, 1], [2, 3, 1, 9], [3, 8, 2, 4]];
function Mezcla() {
  const w = softmax([1, 5, 2, 3]), r = CONT[0].map((_, k) => w.reduce((s, x, i) => s + x * CONT[i][k], 0));
  const barras = (v: number[]) => <div className="mini">{v.map((n, i) => <i key={i} style={{ height: `${n * 10}%` }}><small>{dec(n, Number.isInteger(n) ? 0 : 1)}</small></i>)}</div>;
  return <div className="mezcla">{ETIQ.map(([t], i) => <div key={t} style={{ opacity: 0.35 + w[i] * 0.78 }}><code>{t}</code>{barras(CONT[i])}<b>× {pct(w[i])}</b></div>)}
    <div className="total"><code>la</code>{barras(r)}<b>Resultado</b></div></div>;
}

const Formula = () => <><p className="formula">softmax(<i className="q">Q</i> · <i className="k">K</i> / √d) · <i className="v">V</i></p>
  <dl className="leyenda">{[['Q · K', 'Compara la pregunta con cada etiqueta y saca los puntos.'], ['/ √d', 'Reduce los puntos para que uno no se lo lleve todo. La d es la longitud de las listas.'], ['softmax', 'Convierte los puntos en porcentajes que suman 100.'], ['· V', 'Mezcla los contenidos según esos porcentajes.']].map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl></>;

function Mascara() {
  const t = ['En', 'verano', 'me', 'gusta', 'ir', 'a', 'la'];
  const [f, setF] = useState(3);
  return <><div className="matriz">{t.map((w, i) => <button key={w} type="button" aria-pressed={i === f} onClick={() => setF(i)}><code>{w}</code>{t.map((x, j) => <i key={x} className={j <= i ? 've' : ''}>{i === f && j <= i ? x : ''}</i>)}</button>)}</div>
    <p className="pie-fig">«{t[f]}» puede mirar {f === 0 ? 'solo a sí misma' : `${f + 1} palabras, contándose a sí misma`}. Pulsa otra fila.</p></>;
}

const Cabezas = () => <F pie="28 capas con 12 cabezas cada una. La marcada es la que mira a «verano»: capa 10, cabeza 2."><div className="cabezas">{Array.from({ length: 336 }, (_, i) => <i key={i} className={i % 28 === 9 && Math.floor(i / 28) === 1 ? 'esta' : ''} />)}</div></F>;

const Capa = () => <svg className="dibujo alto" viewBox="0 0 400 420">
  <path className="via" d="M200 46V380M200 70H48V190H182M200 226H352V338H218" />
  {[[18, 'lila', 'Llega el token', ''], [92, 'amarillo', 'Atención', 'recoge datos de los demás'], [248, 'menta', 'Red neuronal', 'los procesa por su cuenta'], [366, 'lila', 'Pasa a la capa siguiente', '']].map(([y, c, a, b]) => <g key={String(a)}><rect x="82" y={Number(y)} width="236" height={b ? 64 : 42} rx="16" fill={`var(--${c})`} /><text className="t" x="200" y={Number(y) + 28} textAnchor="middle">{a}</text>{b && <text x="200" y={Number(y) + 50} textAnchor="middle">{b}</text>}</g>)}
  {[190, 338].map((y) => <g key={y}><circle cx="200" cy={y} r="18" fill="var(--boton)" /><path d={`M191 ${y}h18M200 ${y - 9}v18`} stroke="#fff" strokeWidth="4" strokeLinecap="round" /></g>)}</svg>;

const SERIES = [['beach', 'coral'], ['sea', 'amarillo'], ['playa', 'boton']];
function Lente({ c }: { c: boolean }) {
  const [W, H] = medidas(c), X = (n: number) => 66 + ((n - 1) / 27) * (W - 100), Y = (p: number) => H - 62 - p * (H - 96);
  const serie = (w: string) => datos.capas.slice(1).map((k) => Number(k.find((q) => q[0] === w)?.[1] ?? 0));
  return <F pie={<>{SERIES.map(([w, col]) => <span key={w} className="muestra" style={{ background: `var(--${col})`, color: col === 'boton' ? '#fff' : undefined }}>{w}</span>)}<br />Datos reales. Si una palabra no está entre las tres favoritas de la capa, se dibuja en 0.</>}><Ejes W={W} H={H} ex="Capa" ey="" x={[1, 10, 20, 28].map((n) => [X(n), `${n}`])} y={[0, 0.5, 1].map((p) => [Y(p), `${p * 100} %`])}>
    {SERIES.map(([w, col]) => <path key={w} d={serie(w).map((p, i) => `${i ? 'L' : 'M'}${X(i + 1)} ${Y(p)}`).join('')} fill="none" stroke={`var(--${col})`} strokeWidth={c ? 4 : 6} strokeLinejoin="round" />)}</Ejes></F>;
}

function Perdida({ c }: { c: boolean }) {
  const [p, setP] = useState(20);
  const [W, H] = medidas(c), X = (q: number) => 66 + q * (W - 92), Y = (e: number) => H - 60 - (e / 5) * (H - 84), L = (q: number) => -Math.log(q);
  return <><Ejes W={W} H={c ? 300 : H} ex="Probabilidad que dio a la palabra correcta" ey="Error" x={[0.25, 0.5, 0.75, 1].map((q) => [X(q) - (q === 1 ? 12 : 0), `${q * 100} %`])} y={[1, 2, 3, 4].map((e) => [Y(e) - (c ? 20 : 0), `${e}`])}>
    <path d={Array.from({ length: 99 }, (_, i) => `${i ? 'L' : 'M'}${X((i + 1) / 100)} ${Y(L((i + 1) / 100)) - (c ? 20 : 0)}`).join('')} fill="none" stroke="var(--boton)" strokeWidth="5" /><circle cx={X(p / 100)} cy={Y(L(p / 100)) - (c ? 20 : 0)} r="13" fill="var(--coral)" stroke="var(--noche)" strokeWidth="3" /></Ejes>
    <Control nombre={`Error: ${dec(L(p / 100))}`} valor={`${p} %`} min={1} max={99} step={1} value={p} onChange={setP} /></>;
}

function Ajuste() {
  const ini = [0, 1, 0.5, 0.8], pal = ['playa', 'luna', 'oficina', 'nevera'];
  const [l, setL] = useState(ini);
  const [n, setN] = useState(0);
  const p = softmax(l);
  return <><p className="cifra">El texto real decía «<b>playa</b>»</p><div className="lista-prob">{pal.map((t, i) => <Fila key={t} t={t} p={p[i]} clase={i ? '' : 'bien'} />)}</div>
    <div className="accion-fig"><p>Correcciones: <b>{n}</b>. Error: <b>{dec(-Math.log(p[0]))}</b></p><button type="button" className="boton" onClick={() => { setL(l.map((x, i) => x + 0.6 * (Number(i === 0) - p[i]))); setN(n + 1); }}>Corregir un poco</button>{n > 0 && <button type="button" className="enlace-texto" onClick={() => { setL(ini); setN(0); }}>Empezar de nuevo</button>}</div></>;
}

const Fases = () => <F pie="Respuestas de ejemplo a «¿Cuál es la capital de Francia?»"><div className="trio">{[['lila', '1. Leer', 'Completa muchísimos textos.', '¿Cuál es la capital de Italia? ¿Y la de España?'], ['amarillo', '2. Imitar', 'Copia conversaciones escritas por personas.', 'París.'], ['menta', '3. Gustar', 'Aprende qué respuestas prefiere la gente.', 'Es París. ¿Estás preparando un viaje?']].map(([c, a, b, d]) =>
  <div key={a} style={{ background: `var(--${c})` }}><b>{a}</b><span>{b}</span><q>{d}</q></div>)}</div></F>;

function TopP() {
  const [p, setP] = useState(0.5);
  let suma = 0;
  const f = datos.frases[1].prob.map(([t, r, q]) => { const entra = suma < p; suma += Number(q); return { t: String(t), r: String(r), q: Number(q), entra }; });
  return <><p className="cifra">En invierno me gusta ir a la…</p><div className="lista-prob">{f.map((x) => <Fila key={x.t} t={x.t} resto={x.r} p={x.q} clase={x.entra ? '' : 'fuera'} />)}</div>
    <Control nombre="Parar al llegar a" valor={pct(p)} min={0.3} max={0.65} step={0.05} value={p} onChange={setP} /></>;
}

const CHAT: [string, string][] = [['tu', 'Mi perro se llama Bruno.'], ['ia', '¡Qué buen nombre!'], ['tu', 'Dame una cena rápida.'], ['ia', 'Tortilla francesa con ensalada.'], ['tu', '¿Y de postre?'], ['ia', 'Yogur con miel.'], ['tu', '¿Cómo se llama mi perro?']];
function Memoria() {
  const [n, setN] = useState(4);
  return <><div className="chat">{CHAT.map(([q, t], i) => <p key={i} className={`${q}${i < CHAT.length - n ? ' fuera' : ''}`}>{t}</p>)}<p className={`ia ${n === 7 ? 'bien' : 'mal'}`}>{n === 7 ? 'Se llama Bruno.' : 'No me lo has dicho.'}</p></div>
    <Control nombre="Mensajes que caben" valor={`${n}`} min={1} max={7} step={1} value={n} onChange={setN} /></>;
}

const Neurona = () => <Celula a="Habla de calor" b="Habla de agua" sale="«Plan de verano»" />;

// 28 capas, 1.536 números por token, 151.936 tokens, 8.960 neuronas intermedias.
const PARTES: [string, number, string][] = [['Redes neuronales', 28 * 3 * 1536 * 8960, 'menta'], ['Vocabulario', 151936 * 1536, 'amarillo'], ['Atención', 28 * (2 * 1536 * 1536 + 2 * 1536 * 256), 'lila']];
const TOTAL = PARTES.reduce((s, x) => s + x[1], 0);
const Parametros = () => <F pie="Cuenta hecha con las medidas de Qwen 2.5, el modelo de esta lección."><p className="cifra"><b>{Math.round(TOTAL / 1e6).toLocaleString('es-ES')}</b> millones de parámetros</p>
  <div className="bloques">{PARTES.map(([n, v, c]) => <div key={n} style={{ flexGrow: v / TOTAL, background: `var(--${c})` }}><b>{Math.round((v / TOTAL) * 100)} %</b></div>)}</div>
  <p>{PARTES.map(([n, , c]) => <span key={n} className="muestra" style={{ background: `var(--${c})` }}>{n}</span>)}</p></F>;

function Cuantizar() {
  const [bits, setBits] = useState(16);
  const v = datos.vec[1].slice(0, 5), paso = 0.1 / 2 ** bits;
  return <><div className="accion-fig">{[16, 8, 4].map((b) => <button key={b} type="button" className="chip" aria-pressed={b === bits} onClick={() => setBits(b)}>{b} bits</button>)}</div>
    <p className="cifra">El modelo ocupa <b>{dec((TOTAL * bits) / 8e9, 1)} GB</b></p>
    <div className="tabla-fig pares"><p><span>Número original</span><span>Guardado con {bits} bits</span></p>{v.map((n, i) => <p key={i}><code>{n.toFixed(3).replace('.', ',')}</code><code>{(Math.round(n / paso) * paso).toFixed(3).replace('.', ',')}</code></p>)}</div></>;
}

const PROMPT: [string, string][] = [['', 'El cliente parece molesto porque el paquete llegó tarde y quizá quiera una solución.'], ['«Me encanta» → positivo', 'negativo, porque llegó tarde'], ['«Me encanta» → positivo\n«No funciona» → negativo', 'negativo']];
function Ejemplos() {
  const [n, setN] = useState(0);
  return <><div className="citas"><div><b>Lo que escribes</b><span style={{ whiteSpace: 'pre-line' }}>{`Clasifica la opinión.${PROMPT[n][0] ? `\n${PROMPT[n][0]}` : ''}\n«Llegó tarde» →`}</span></div><div className={n === 2 ? 'bien' : n === 0 ? 'mal-suave' : ''}><b>Lo que responde</b><span>{PROMPT[n][1]}</span></div></div>
    <Control nombre="Ejemplos que le das" valor={`${n}`} min={0} max={2} step={1} value={n} onChange={setN} /><p className="pie-fig">Respuestas ilustrativas.</p></>;
}

function Razonar() {
  const [p, setP] = useState(false);
  return <><div className="citas"><div><b>Un cuaderno y un boli cuestan 11 €. El cuaderno cuesta 10 € más que el boli.</b><span>¿Cuánto cuesta el boli?</span></div>
    <div className={p ? 'bien' : 'coral-f'}>{p ? <><span>Si el boli cuesta x, el cuaderno cuesta x + 10.</span><span>Juntos: x + x + 10 = 11, así que 2x = 1.</span><b>Cuesta 0,50 €</b></> : <b>Cuesta 1 €</b>}</div></div>
    <div className="accion-fig"><button type="button" className="boton" onClick={() => setP(!p)}>{p ? 'Pedir solo el resultado' : 'Pedir que lo piense por pasos'}</button></div><p className="pie-fig">Respuestas ilustrativas.</p></>;
}

const Herramientas = () => <Secuencia pasos={[['Tú', '¿Necesito paraguas hoy en Bilbao?', 'lila'], ['El modelo escribe', 'tiempo(ciudad="Bilbao")', 'amarillo'], ['Tu programa', 'Ejecuta la consulta y le devuelve: «lluvia, 14 grados».', 'menta'], ['El modelo', 'Sí, llévalo: va a llover.', 'lila']]} />;

const Opciones = () => <Elige titulo="¿Qué necesitas?" partes={['Empieza por', 'Por qué', 'Cuidado con']} opciones={[
  ['Que responda con otro tono o formato', 'Mejores instrucciones', 'Es gratis y se prueba en un minuto.', 'Instrucciones larguísimas que se contradicen.'],
  ['Que sepa lo que dicen tus documentos', 'RAG', 'Puedes cambiar un documento sin tocar el modelo.', 'Una búsqueda mala da respuestas malas.'],
  ['Que haga muchas veces una tarea muy concreta', 'Ajustarlo con ejemplos (fine-tuning)', 'Aprende el estilo y puedes usar un modelo más pequeño.', 'No es buen sitio para guardar datos que cambian.'],
  ['Que consulte o haga cosas', 'Herramientas', 'Accede a datos del momento y actúa.', 'Darle más permisos de los necesarios.']]} />;

function Tiempo() {
  const [l, setL] = useState(2000);
  const [e, setE] = useState(300);
  const tl = l / 2000, te = e / 50, m = 12 + 20;
  return <><p className="cifra">Empieza a responder a los <b>{dec(tl, 1)} s</b> y termina a los <b>{dec(tl + te, 1)} s</b></p>
    <div className="lista-prob">{([['Leer', tl, 'elegida'], ['Escribir', te, '']] as const).map(([n, s, c]) => <div key={n} className={`prob ${c}`}><span>{n}</span><div><i style={{ width: `${(s / m) * 100}%` }} /></div><b>{dec(s, 1)} s</b></div>)}</div>
    <Control nombre="Tokens que lee" valor={l.toLocaleString('es-ES')} min={500} max={20000} step={500} value={l} onChange={setL} /><Control nombre="Tokens que escribe" valor={`${e}`} min={50} max={1000} step={50} value={e} onChange={setE} /><p className="pie-fig">Velocidades de ejemplo: lee 2.000 tokens por segundo y escribe 50.</p></>;
}

const Glosario = () => <Terminos terminos={[['Token', 'Trozo de texto que el modelo trata como una pieza: una palabra, parte de una palabra o un signo.'], ['Embedding', 'Lista de números que representa el significado de un token o de un texto.'], ['Atención', 'Mecanismo con el que cada token recoge información de los anteriores.'], ['Cabeza', 'Una de las muchas atenciones que funcionan en paralelo.'], ['Capa', 'Bloque con una atención y una red neuronal. El texto las atraviesa una tras otra.'], ['Parámetro', 'Cada uno de los números que el modelo ajusta al aprender.'], ['Softmax', 'Función que convierte puntuaciones en porcentajes que suman 100.'], ['Temperatura', 'Ajuste que decide cuánto se arriesga al elegir la siguiente palabra.'], ['Contexto', 'Todo el texto que el modelo puede leer de una vez.'], ['Alucinación', 'Respuesta falsa que suena convincente.'], ['Prompt', 'El texto que le das al modelo para que lo continúe.'], ['Fine-tuning', 'Entrenar un poco más un modelo ya hecho, con ejemplos propios.']]} />;

const todas: Record<string, (p: { c: boolean }) => ReactNode> = { Tareas, Tamanos, Bpe, Coseno, Orden, Qkv, Puntos, Softmax, Mezcla, Formula, Mascara, Cabezas, Capa, Lente, Perdida, Ajuste, Fases, TopP, Memoria, Neurona, Parametros, Cuantizar, Ejemplos, Razonar, Herramientas, Opciones, Tiempo, Glosario };
export default function Figura({ id, c, W, H }: { id: string; c: boolean; W: number; H: number }) {
  const G = todas[id];
  return <div className="fig" style={{ width: W, height: H }}><G c={c} /></div>;
}
