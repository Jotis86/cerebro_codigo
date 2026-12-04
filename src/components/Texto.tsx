import { Fragment } from 'react';
// Texto corto con `código`, **negrita** y [enlaces](url).
export default function Texto({ children }: { children: string }) {
  return <>{children.replace(/(\d) %/g, '$1\u00a0%').split(/(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\(https?:[^)]+\))/).map((s, i) =>
    s.startsWith('`') ? <code key={i}>{s.slice(1, -1)}</code> : s.startsWith('**') ? <strong key={i}>{s.slice(2, -2)}</strong> : s.startsWith('[') && s.includes('](') ? <a key={i} href={s.slice(s.indexOf('](') + 2, -1)}>{s.slice(1, s.indexOf(']('))}</a> : <Fragment key={i}>{s}</Fragment>)}</>;
}
