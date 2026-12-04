import { useRef, useState } from 'react';
import Editor from './Editor';
import Texto from './Texto';
import { ejecutar, precargar, type ErrorPy, type ResultadoPy } from '../lib/python';
import { marcar, useHecho } from '../lib/progreso';

export interface Reto { id: string; titulo: string; enunciado?: string; codigo: string; test?: string; pista?: string }

const ayudas: Record<string, string> = {
  NameError: 'Python no reconoce ese nombre. Comprueba que está bien escrito y definido antes de usarlo.',
  SyntaxError: 'Algo no está bien escrito. Suele faltar un paréntesis, una comilla o los dos puntos.',
  IndentationError: 'Revisa los espacios al inicio de la línea.',
  TypeError: 'Estás mezclando tipos que no encajan, como un texto y un número.',
  IndexError: 'Esa posición no existe en la lista. Recuerda que se empieza a contar en 0.',
  KeyError: 'Esa clave no existe en el diccionario.',
  ZeroDivisionError: 'No se puede dividir entre cero.',
};
const mensajeError = (e: ErrorPy) => `${e.linea ? `Línea ${e.linea}. ` : ''}${e.texto}`;
const mensajeFallo = (e: ErrorPy) =>
  e.clase === 'AssertionError' ? e.texto.replace(/^AssertionError:?\s*/, '') || 'Todavía no es correcto.' : `Al comprobarlo ha fallado: ${e.texto}`;

export default function RetoPython({ reto }: { reto: Reto }) {
  const codigo = useRef(reto.codigo);
  const [version, setVersion] = useState(0);
  const [estado, setEstado] = useState<'' | 'cargando' | 'ejecutando'>('');
  const [res, setRes] = useState<ResultadoPy | null>(null);
  const [aviso, setAviso] = useState('');
  const [pista, setPista] = useState(false);
  const hecho = useHecho(reto.id);

  async function correr() {
    if (estado) return;
    setAviso(''); setRes(null); setEstado('cargando');
    try {
      await precargar();
      setEstado('ejecutando');
      const r = await ejecutar(codigo.current, reto.test);
      setRes(r);
      if (reto.test && !r.error && !r.fallo) marcar(reto.id);
    } catch (e) { setAviso((e as Error).message); }
    setEstado('');
  }
  function reiniciar() { codigo.current = reto.codigo; setVersion((v) => v + 1); setRes(null); setAviso(''); }

  return (
    <section className="panel" aria-label={reto.titulo}>
      <div className="panel-barra">
        <span className="panel-titulo">{reto.titulo}</span>
        {hecho && <span className="hecho">Conseguido</span>}
        <button type="button" className="enlace" onClick={reiniciar}>Restaurar</button>
        <button type="button" className="boton coral" onClick={correr} disabled={!!estado} title="Ctrl o Cmd + Intro">
          {estado === 'cargando' ? 'Cargando Python…' : estado ? 'Ejecutando…' : reto.test ? 'Comprobar' : 'Ejecutar'}
        </button>
      </div>
      {reto.enunciado && <p className="panel-enunciado"><Texto>{reto.enunciado}</Texto></p>}
      <Editor inicial={reto.codigo} version={version} lenguaje="python" etiqueta={`Código de ${reto.titulo}`}
        alCambiar={(s) => { codigo.current = s; }} alEjecutar={correr} alEnfocar={precargar} />
      <div aria-live="polite">
        {res?.salida && <pre className="salida">{res.salida}</pre>}
        {res && !res.salida && !res.error && !reto.test && <pre className="salida">El código ha terminado sin mostrar nada.</pre>}
        {res?.error && <p className="aviso"><strong>{mensajeError(res.error)}</strong>{ayudas[res.error.clase] && <><br />{ayudas[res.error.clase]}</>}</p>}
        {res?.fallo && <p className="aviso">{mensajeFallo(res.fallo)}</p>}
        {res && reto.test && !res.error && !res.fallo && <p className="aviso ok">Correcto. Reto conseguido.</p>}
        {aviso && <p className="aviso">{aviso}</p>}
        {pista && <p className="aviso pista"><Texto>{reto.pista!}</Texto></p>}
      </div>
      {reto.pista && !pista && <div className="acciones" style={{ paddingTop: '.5rem' }}><button type="button" className="enlace" onClick={() => setPista(true)}>Ver una pista</button></div>}
    </section>
  );
}
