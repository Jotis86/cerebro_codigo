import { useRef, useState } from 'react';
import type { QueryExecResult } from 'sql.js';
import Editor from './Editor';
import Texto from './Texto';
import { consultar, comprobar } from '../lib/sql';
import { marcar, useHecho } from '../lib/progreso';

export interface Reto { id: string; titulo: string; enunciado?: string; codigo: string; solucion?: string; ordenada?: boolean; exito?: string; pista?: string }

export default function RetoSQL({ reto }: { reto: Reto }) {
  const codigo = useRef(reto.codigo);
  const [version, setVersion] = useState(0);
  const [res, setRes] = useState<QueryExecResult | null>(null);
  const [aviso, setAviso] = useState<{ ok: boolean; texto: string } | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [pista, setPista] = useState(false);
  const hecho = useHecho(reto.id);

  async function correr() {
    if (ocupado) return;
    setOcupado(true); setAviso(null); setRes(null);
    try {
      const r = await consultar(codigo.current);
      setRes(r ?? null);
      if (reto.solucion) {
        const fallo = await comprobar(r, reto.solucion, reto.ordenada);
        if (!fallo) marcar(reto.id);
        setAviso({ ok: !fallo, texto: fallo ?? reto.exito ?? 'Correcto.' });
      } else if (!r) setAviso({ ok: true, texto: 'La consulta ha funcionado, pero no devuelve filas.' });
    } catch (e) { setAviso({ ok: false, texto: `La consulta no es válida: ${(e as Error).message}` }); }
    setOcupado(false);
  }
  function reiniciar() { codigo.current = reto.codigo; setVersion((v) => v + 1); setRes(null); setAviso(null); }

  return (
    <section className="panel" aria-label={reto.titulo}>
      <div className="panel-barra">
        <span className="panel-titulo">{reto.titulo}</span>
        {hecho && <span className="hecho">Conseguido</span>}
        <button type="button" className="enlace" onClick={reiniciar}>Restaurar</button>
        <button type="button" className="boton coral" onClick={correr} disabled={ocupado} title="Ctrl o Cmd + Intro">
          {ocupado ? 'Consultando…' : reto.solucion ? 'Comprobar' : 'Ejecutar'}
        </button>
      </div>
      {reto.enunciado && <p className="panel-enunciado"><Texto>{reto.enunciado}</Texto></p>}
      <Editor inicial={reto.codigo} version={version} lenguaje="sql" etiqueta={`Consulta de ${reto.titulo}`}
        alCambiar={(s) => { codigo.current = s; }} alEjecutar={correr} />
      <div aria-live="polite">
        {res && (
          <div className="tabla" tabIndex={0} role="region" aria-label="Resultado">
            <table>
              <thead><tr>{res.columns.map((c, i) => <th key={i}>{c}</th>)}</tr></thead>
              <tbody>{res.values.slice(0, 100).map((f, i) => <tr key={i}>{f.map((v, j) => <td key={j}>{v === null ? 'NULL' : String(v)}</td>)}</tr>)}</tbody>
            </table>
          </div>
        )}
        {aviso && <p className={aviso.ok ? 'aviso ok' : 'aviso'}>{aviso.texto}</p>}
        {pista && <p className="aviso pista"><Texto>{reto.pista!}</Texto></p>}
      </div>
      {reto.pista && !pista && <div className="acciones" style={{ paddingTop: '.5rem' }}><button type="button" className="enlace" onClick={() => setPista(true)}>Ver una pista</button></div>}
    </section>
  );
}
