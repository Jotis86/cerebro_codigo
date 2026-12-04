import { useEffect, useRef } from 'react';
import { EditorView, keymap, lineNumbers, drawSelection } from '@codemirror/view';
import { history, historyKeymap, defaultKeymap, indentWithTab } from '@codemirror/commands';
import { syntaxHighlighting, HighlightStyle, indentOnInput, bracketMatching, indentUnit } from '@codemirror/language';
import { Prec } from '@codemirror/state';
import { python } from '@codemirror/lang-python';
import { sql, SQLite } from '@codemirror/lang-sql';
import { tags as t } from '@lezer/highlight';

const colores = HighlightStyle.define([
  { tag: [t.keyword, t.operatorKeyword, t.controlKeyword], color: 'var(--c-clave)' },
  { tag: [t.string, t.special(t.string)], color: 'var(--c-texto)' },
  { tag: [t.number, t.bool, t.null], color: 'var(--c-num)' },
  { tag: [t.function(t.variableName), t.typeName, t.standard(t.name)], color: 'var(--c-func)' },
  { tag: t.comment, color: 'var(--codigo-suave)', fontStyle: 'italic' },
]);
const aspecto = EditorView.theme({
  '&': { backgroundColor: 'transparent', color: 'var(--codigo-tinta)' },
  '.cm-content': { caretColor: '#fff', padding: '.8rem 0', fontFamily: 'var(--mono)' },
  '.cm-scroller': { fontFamily: 'var(--mono)', lineHeight: '1.6' },
  '.cm-gutters': { backgroundColor: 'transparent', color: 'var(--codigo-suave)', border: 0, paddingLeft: '.6rem' },
  '.cm-cursor': { borderLeftColor: '#fff' },
  '&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground': { backgroundColor: '#5a45b5' },
  '&.cm-focused .cm-matchingBracket': { backgroundColor: '#ffffff2e' },
}, { dark: true });

interface Props { inicial: string; lenguaje: 'python' | 'sql'; etiqueta: string; version: number; alCambiar: (s: string) => void; alEjecutar: () => void; alEnfocar?: () => void }

export default function Editor({ inicial, lenguaje, etiqueta, version, alCambiar, alEjecutar, alEnfocar }: Props) {
  const caja = useRef<HTMLDivElement>(null);
  const fn = useRef({ alCambiar, alEjecutar, alEnfocar });
  fn.current = { alCambiar, alEjecutar, alEnfocar };

  useEffect(() => {
    const nodo = caja.current!;
    nodo.replaceChildren();
    const vista = new EditorView({
      parent: nodo,
      doc: inicial,
      extensions: [
        Prec.highest(keymap.of([{ key: 'Mod-Enter', run: () => { fn.current.alEjecutar(); return true; } }])),
        lineNumbers(), EditorView.lineWrapping, history(), drawSelection(), indentOnInput(), bracketMatching(), indentUnit.of('    '),
        keymap.of([indentWithTab, ...defaultKeymap, ...historyKeymap]),
        lenguaje === 'python' ? python() : sql({ dialect: SQLite }),
        syntaxHighlighting(colores), aspecto,
        EditorView.contentAttributes.of({ 'aria-label': etiqueta }),
        EditorView.updateListener.of((u) => {
          if (u.docChanged) fn.current.alCambiar(u.state.doc.toString());
          if (u.focusChanged && u.view.hasFocus) fn.current.alEnfocar?.();
        }),
      ],
    });
    return () => vista.destroy();
  }, [version]);

  // El <pre> se ve antes de que cargue el editor (y sin JavaScript).
  return <div className="editor" ref={caja} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: `<pre>${inicial.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</pre>` }} />;
}
