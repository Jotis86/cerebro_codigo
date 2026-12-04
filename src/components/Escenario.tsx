// Estructura común de las lecciones con escena: pasos, lienzo a escala, explicación y navegación.
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import Texto from './Texto';
import Quiz, { type Pregunta } from './Quiz';
import RetoPython, { type Reto } from './RetoPython';
import './Escenario.css';

export interface Paso { cap?: string; // abre capítulo
  corto: string; titulo: string; texto: string[]; idea?: string; ejemplo?: string; quiz?: Pregunta; fig?: string }
export interface Escena {
  paso: number;
  v: number; // paso que se está dibujando
  fin: boolean; // ¿ha llegado ya el desenlace del paso?
  c: boolean; // versión compacta, para móvil
  W: number; H: number; escala: number;
  desenlace: () => void;
  tirada: number; // cambia al repetir la animación
}
export type Caja = { x: number; y: number; w: number; h: number; modo?: string; op?: number };
export const caja = (c: Caja, i = 0): CSSProperties => ({
  transform: `translate(${c.x}px,${c.y}px)`, width: c.w, height: c.h, opacity: c.op ?? 1,
  transitionDelay: `${i * 45}ms`, visibility: c.op === 0 ? 'hidden' : 'visible',
});
export const num = (n: number) => n.toFixed(2).replace('.', ',');

interface Props {
  pasos: Paso[];
  movil: { w: number; h: number };
  esperas?: number[]; // pasos cuyo desenlace depende de quien aprende
  reto: Reto; // último paso
  ampliar: { nombre: string; url: string; desc: string }[];
  alEntrar?: (paso: number) => void;
  escena: (e: Escena) => ReactNode;
  panel?: (e: Escena) => ReactNode;
}

export default function Escenario({ pasos, movil, esperas = [], reto, ampliar, alEntrar, escena, panel }: Props) {
  const N = pasos.length;
  const [paso, setPaso] = useState(1);
  const [fase, setFase] = useState(1); // 0: final del paso anterior · 1: entra el paso · 2: desenlace
  const [tirada, setTirada] = useState(0);
  const [medida, setMedida] = useState({ w: 880, h: 580 });
  const marco = useRef<HTMLDivElement>(null);
  const entrar = useRef(alEntrar);
  entrar.current = alEntrar;

  const ir = useCallback((n: number) => {
    if (n < 1 || n > N || n === paso) return;
    setFase(n > paso ? 1 : 2);
    if (n > paso) entrar.current?.(n);
    setPaso(n);
    history.replaceState(null, '', `#paso-${n}`);
  }, [paso, N]);
  // Un gráfico se vuelve a montar; una escena parte de cómo acabó la página anterior.
  const repetir = useCallback(() => { entrar.current?.(paso); if (!pasos[paso - 1].fig) setFase(0); setTirada((t) => t + 1); }, [paso, pasos]);

  useEffect(() => {
    const leerEnlace = () => { const n = Number(location.hash.match(/^#paso-(\d+)$/)?.[1]); if (n >= 1 && n <= N) setPaso(n); };
    leerEnlace();
    addEventListener('hashchange', leerEnlace);
    const ro = new ResizeObserver(([e]) => { if (e.contentRect.width) setMedida({ w: e.contentRect.width, h: e.contentRect.height }); });
    ro.observe(marco.current!);
    return () => { ro.disconnect(); removeEventListener('hashchange', leerEnlace); };
  }, []);

  // Capítulos: cada uno agrupa los pasos hasta el siguiente `cap`.
  const caps: { nombre: string; ini: number; fin: number }[] = [];
  pasos.forEach((s, i) => { if (s.cap) caps.push({ nombre: s.cap, ini: i + 1, fin: i + 1 }); else if (caps.length) caps[caps.length - 1].fin = i + 1; });
  const cap = caps.findIndex((k) => paso >= k.ini && paso <= k.fin);
  const espera = esperas.includes(paso);
  useEffect(() => {
    if (fase === 2 || (espera && fase === 1)) return;
    const t = setTimeout(() => setFase(fase + 1), fase === 0 ? 900 : 1300);
    return () => clearTimeout(t);
  }, [paso, fase, tirada, espera]);

  const p = pasos[paso - 1];
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || (e.target as HTMLElement).closest('input,textarea,[contenteditable="true"]')) return;
      if (e.key === 'ArrowRight') ir(paso + 1);
      else if (e.key === 'ArrowLeft') ir(paso - 1);
      else if (e.key.toLowerCase() === 'r' && paso < N) repetir();
    };
    addEventListener('keydown', tecla);
    return () => removeEventListener('keydown', tecla);
  }, [ir, repetir, paso, p]);

  const c = medida.w < 600;
  const W = c ? movil.w : 880;
  const H = c ? movil.h : Math.round(Math.min(760, Math.max(580, (W * medida.h) / medida.w))); // aprovecha el alto disponible
  const escala = Math.min(medida.w / W, medida.h / H);
  const e: Escena = { paso, v: fase === 0 ? paso - 1 : paso, fin: fase !== 1, c, W, H, escala, desenlace: () => setFase(2), tirada };

  return (
    <div className="esc" style={{ '--movil': `${movil.w} / ${movil.h}` } as CSSProperties}>
      <nav className="esc-pasos" aria-label="Pasos de la lección">
        {caps.length > 0 ? <ol className="caps">{caps.map((k, i) => (
          <li key={k.nombre} className={i < cap ? 'visto' : ''}>
            <button type="button" aria-current={i === cap ? 'step' : undefined} aria-label={`Capítulo ${i + 1}: ${k.nombre}`} onClick={() => ir(k.ini)}><i>{i + 1}</i><span>{k.nombre}</span></button>
            {i === cap && k.fin > k.ini && <ul>{pasos.slice(k.ini - 1, k.fin).map((s, j) => <li key={s.corto}><button type="button" aria-current={k.ini + j === paso ? 'true' : undefined} onClick={() => ir(k.ini + j)}>{s.corto}</button></li>)}</ul>}
          </li>
        ))}</ol> : <ol>{pasos.map((s, i) => (
          <li key={s.corto} className={i + 1 < paso ? 'visto' : ''}>
            <button type="button" aria-current={i + 1 === paso ? 'step' : undefined} aria-label={`Paso ${i + 1}: ${s.corto}`} onClick={() => ir(i + 1)}><i>{i + 1}</i><span>{s.corto}</span></button>
          </li>
        ))}</ol>}
      </nav>

      <div className={`esc-escena${paso === N ? ' codigo' : ''}`}>
        {paso === N && <div className="esc-codigo"><RetoPython reto={reto} /></div>}
        <div className="esc-marco" ref={marco} hidden={paso === N}>
          <div className={`esc-lienzo${c ? ' movil' : ''}`} style={{ width: W, height: H, transform: `translate(-50%,-50%) scale(${escala})` }}>{escena(e)}</div>
        </div>
      </div>

      <aside className="esc-texto">
        <div className="esc-leer" key={paso} tabIndex={0} role="region" aria-label="Explicación">
          <p className="suave esc-cuenta">{cap >= 0 ? `Capítulo ${cap + 1}, página ${paso - caps[cap].ini + 1} de ${caps[cap].fin - caps[cap].ini + 1}` : `Paso ${paso} de ${N}`}</p>
          <h2>{p.titulo}</h2>
          {p.texto.map((t) => <p key={t}><Texto>{t}</Texto></p>)}
          {p.idea && <p className="esc-idea"><Texto>{p.idea}</Texto></p>}
          {p.ejemplo && <p className="esc-ejemplo"><b>Por ejemplo:</b> <Texto>{p.ejemplo}</Texto></p>}
          {panel?.(e)}
          {p.quiz && <div className="esc-quiz"><Quiz q={p.quiz} /></div>}
          {paso === N && <><h3>Para ampliar</h3><ul className="esc-ampliar">{ampliar.map((a) => <li key={a.url}><a href={a.url}>{a.nombre}</a>. {a.desc}</li>)}</ul></>}
        </div>
        <div className="esc-nav">
          <button type="button" className="atras" onClick={() => ir(paso - 1)} disabled={paso === 1}>Atrás</button>
          {paso < N && <button type="button" className="atras" onClick={repetir} aria-label="Repetir animación" title="Repetir animación (R)"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M15.8 6.2A7 7 0 1 0 17 10M16.5 2.5v4h-4" /></svg>Repetir</button>}
          {paso < N ? <button type="button" className="boton" onClick={() => ir(paso + 1)}>Siguiente</button> : <a className="boton" href="/#lecciones">Más lecciones</a>}
        </div>
      </aside>
    </div>
  );
}
