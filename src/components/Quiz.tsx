import { useState } from 'react';
import Texto from './Texto';
import { marcar, useHecho } from '../lib/progreso';

export interface Pregunta { id: string; pregunta: string; opciones: string[]; correcta: number; porque: string }

export default function Quiz({ q }: { q: Pregunta }) {
  const [elegida, setElegida] = useState<number | null>(null);
  const hecho = useHecho(q.id);
  const acierto = elegida === q.correcta;
  return (
    <fieldset className="quiz">
      <legend><Texto>{q.pregunta}</Texto></legend>
      <div className="quiz-opciones">
        {q.opciones.map((o, i) => (
          <button key={i} type="button" aria-pressed={elegida === i} className={elegida === i ? (acierto ? 'si' : 'no') : ''}
            onClick={() => { setElegida(i); if (i === q.correcta) marcar(q.id); }}><Texto>{o}</Texto></button>
        ))}
      </div>
      <p className="quiz-nota suave" aria-live="polite">
        {elegida === null ? (hecho ? 'Ya acertaste esta pregunta.' : '') : acierto ? <Texto>{`Correcto. ${q.porque}`}</Texto> : 'No es esa. Prueba otra vez.'}
      </p>
    </fieldset>
  );
}
