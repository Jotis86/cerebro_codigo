import { useEffect, useState, type MouseEvent, type ReactNode } from 'react';
import Escenario, { caja, num, type Caja, type Escena, type Paso } from './Escenario';
import Figura from './FigurasRag';
import { trozos, preguntas, orden, buscar } from '../retos/rag';
import { marcar, useHecho } from '../lib/progreso';
import './LeccionRag.css';

// `d` es una escena animada de este archivo; `fig`, un gráfico de FigurasRag.
type Pagina = Paso & { d?: number; fig?: string };
const pasos: Pagina[] = [
  { d: 1, cap: 'Cómo funciona', corto: 'El problema', titulo: 'La IA no ha leído tus documentos', texto: ['Alguien pregunta a la IA de una tienda si puede devolver unos auriculares abiertos. La IA nunca ha visto las normas de esa tienda.', 'Aun así contesta, y suena convincente.'], idea: '**RAG** busca primero los textos útiles y se los da a la IA junto con la pregunta.' },
  { d: 2, corto: 'Trocear', titulo: 'Primero se corta el documento', texto: ['La guía de la tienda se divide en trozos pequeños, con una idea cada uno.', 'No se le da el documento entero por dos motivos: cuesta más y la IA se distrae. Hay estudios que muestran que usa peor lo que queda en medio de un texto largo.'], ejemplo: 'de un manual de 200 páginas, para responder una duda de garantía bastan un par de párrafos.' },
  { d: 3, corto: 'Números', titulo: 'Cada trozo se convierte en números', texto: ['Un modelo de **embeddings** lee el trozo y lo resume en una lista de números. Aquí son 384, y ves los 10 primeros.'], idea: 'Dos textos con un significado parecido reciben números parecidos, aunque usen otras palabras.', ejemplo: '«¿Cuándo me devolvéis el dinero?» y «plazo de reembolso» apenas comparten palabras y quedan muy cerca.' },
  { d: 4, corto: 'Mapa', titulo: 'Los números son un lugar', texto: ['Con dos números colocas un punto en un plano. Con 384 ocurre lo mismo, aunque no se pueda dibujar. Este mapa es una aproximación.', 'Plazo y Reembolso han caído cerca: los dos hablan de devolver algo.'] },
  { d: 5, corto: 'Pregunta', titulo: '¿Dónde caerá la pregunta?', texto: ['La pregunta pasa por el mismo modelo y recibe su propio lugar.', 'Toca el mapa donde creas que va a caer.'] },
  { d: 6, corto: 'Buscar', titulo: 'Gana el texto más parecido', texto: ['Se compara la pregunta con cada trozo. Cuanto más alto es el número, más se parecen.', 'Nos quedamos con los tres primeros. El mejor es Precinto, justo el que tiene la respuesta.'], ejemplo: 'aquí Precinto saca 0,44 y Horario 0,10. No son notas sobre 1: lo que importa es el orden.' },
  { d: 7, corto: 'Mensaje', titulo: 'La IA recibe los apuntes', texto: ['El mensaje lleva tres cosas: una instrucción, los trozos encontrados y la pregunta.'], idea: 'La IA no ha aprendido nada nuevo. Lee los textos en ese momento, como en un examen con apuntes.', ejemplo: '«Responde solo con estos textos. Si la respuesta no está, di que no lo sabes. Indica de qué texto sale cada dato.»' },
  { d: 8, corto: 'Respuesta', titulo: 'Ahora responde con una fuente', texto: ['La respuesta sale de un trozo concreto, así que puedes enseñarlo y comprobarlo.', 'Montar esto lleva una tarde. Lo difícil viene ahora: que siga funcionando con documentos y preguntas reales.'], quiz: { id: 'rag-cap-1', pregunta: '¿Dónde está la información de tus documentos?', opciones: ['Dentro del modelo, porque la ha aprendido', 'En los textos que recibe con cada pregunta', 'En internet'], correcta: 1, porque: 'Si cambias el documento, la respuesta cambia sin tocar el modelo.' } },
  { fig: 'Limpiar', cap: 'Preparar', corto: 'Limpiar', titulo: 'Basura entra, basura sale', texto: ['Los documentos reales vienen sucios: números de página en medio de una frase, palabras partidas y tablas convertidas en una fila de palabras sueltas.', 'Si lo guardas así, el buscador también busca entre esa basura. En la tabla del ejemplo ya no se sabe si las islas tardan 48 horas o 5 días.', 'Es la parte menos vistosa y de las que más mejoran el resultado. Antes de tocar el modelo, **lee tú los trozos**: si no los entiendes, la IA tampoco.'], fijo: true },
  { fig: 'Etiquetas', corto: 'Etiquetar', titulo: 'No todo vale para todos', texto: ['Las tres frases hablan de vacaciones y las tres se parecen a la pregunta. Solo una es la respuesta correcta para esta persona.', 'Por eso cada trozo se guarda con **metadatos**: la fecha, el departamento o quién puede leerlo. Primero se filtra y después se busca.', 'Con los permisos no hay margen. Si la IA recibe un texto confidencial, puede acabar contándolo, aunque le pidas que no lo haga.'], idea: '**Decisión:** los permisos se aplican al buscar, nunca en las instrucciones.', fijo: true },
  { fig: 'Cortes', corto: 'El corte', titulo: 'Un mal corte lo estropea todo', texto: ['Este es un contrato de alquiler. Cada color es un trozo, cortado cada cierto número de palabras, que es la forma más simple de hacerlo.', 'Si el corte cae a mitad de una frase, la respuesta queda partida en dos trozos y ninguno sirve por sí solo.', 'Repetir unas palabras entre un trozo y el siguiente salva algunas frases. En el dibujo van subrayadas.'], fijo: true },
  { fig: 'Curva', corto: 'La decisión', titulo: 'Más grande no es gratis', texto: ['Los trozos grandes rompen menos frases. A cambio mezclan temas, son más difíciles de encontrar y la IA lee más texto inútil.', 'Repetir palabras ayuda sin hacerlos enormes, pero guardas más trozos.'], idea: '**Decisión:** cortar por frases o apartados. Aprovecha la estructura que ya tiene el documento y ninguna respuesta se rompe.', fijo: true, quiz: { id: 'rag-cap-2', pregunta: 'Las respuestas salen partidas por la mitad. ¿Qué revisas primero?', opciones: ['Cómo cortas los documentos', 'La temperatura', 'El modelo'], correcta: 0, porque: 'Si la frase se rompe al cortar, ningún modelo puede arreglarlo.' } },
  { fig: 'Busquedas', cap: 'Buscar', corto: 'Dos formas', titulo: 'Palabras o significado', texto: ['Este examen enfrenta a dos buscadores con 19 preguntas. El clásico busca **las mismas palabras**; el otro compara **significados**.', 'El clásico falla con «¿Puedo tener mascota?» porque el contrato dice «gato» y «perro».', 'Ojo con la conclusión: las preguntas están escritas con otras palabras a propósito. Con un código de producto o un nombre propio suele ir mejor el clásico.'], idea: '**Decisión:** en un sistema real, combinar los dos.', fijo: true },
  { fig: 'Vecinos', corto: 'Buscar rápido', titulo: 'Encontrar sin mirarlo todo', texto: ['Comparar la pregunta con 240 puntos es instantáneo. Con 50 millones, ya no.', 'La solución es dividir el mapa en zonas y mirar solo las más cercanas. Con una zona se hace una parte pequeña del trabajo, pero el mejor resultado puede estar justo al otro lado de la frontera.', 'Mira una zona más y verás que lo encuentra. Las **bases de datos vectoriales** usan trucos de este tipo y te dejan elegir entre velocidad y precisión.'], fijo: true },
  { fig: 'Reordenar', corto: 'Reordenar', titulo: 'Una segunda lectura', texto: ['La primera búsqueda es rápida porque compara números ya calculados. A cambio, no lee la pregunta y el texto juntos.', 'El **reranking** toma los 20 o 30 primeros y los lee uno a uno junto a la pregunta, con un modelo más lento y más fino. Después se queda con los mejores.', 'Es como buscar piso: primero filtras cientos por precio y después visitas solo unos pocos.'], fijo: true },
  { fig: 'Reescribir', corto: 'Preguntas a medias', titulo: 'La gente no repite todo', texto: ['En una conversación se dan cosas por sabidas. «¿Y si lo he abierto?» se entiende porque antes se hablaba de auriculares.', 'El buscador no estaba en esa charla. Si busca esa frase tal cual, no encuentra nada útil.', 'Antes de buscar, se le pide al modelo que escriba la pregunta completa usando la conversación. Es un paso pequeño que arregla muchos fallos en chats.'], fijo: true },
  { fig: 'Umbral', corto: '¿Y si no está?', titulo: 'Siempre encuentra algo', texto: ['El buscador devuelve lo más parecido, aunque no responda. Parece lógico exigir un parecido mínimo.', 'Mueve la línea. Los dos grupos se solapan: para frenar todas las preguntas sin respuesta hay que perder también algunas buenas.', 'Son solo 4 preguntas sin respuesta, así que sirve para ver el problema, no para elegir el número exacto.'], idea: '**Decisión:** un mínimo bajo para descartar lo absurdo, y que la IA diga «no lo sé» en el resto.', fijo: true, quiz: { id: 'rag-cap-3', pregunta: 'Los usuarios buscan códigos como «AX-402» y falla. ¿Qué pruebas?', opciones: ['Trozos más grandes', 'Otro tono en las instrucciones', 'Añadir la búsqueda por palabras'], correcta: 2, porque: 'Un código no tiene un significado parecido a otro: hay que encontrarlo tal cual.' } },
  { d: 9, corto: 'Pruébalo', titulo: 'Arregla este buscador', texto: ['Consigue que las tres respuestas sean correctas con los mismos ajustes y los menos trozos posibles.'], fijo: true },
  { fig: 'Examen', cap: 'Medir', corto: 'El examen', titulo: 'Sin examen, vas a ciegas', texto: ['Probar cuatro preguntas y decir «parece que va mejor» es el error más común.', 'La alternativa es sencilla: una lista de preguntas reales con la frase que las responde. Después se mira en qué puesto la coloca el buscador.', 'Así, los fallos se pueden estudiar uno a uno. «¿Puedo tirar un tabique?» sale en el puesto 7: el contrato habla de «obras».'], fijo: true, ejemplo: 'puedes sacar las preguntas de correos de clientes. Con 50 reales ya aprendes mucho.' },
  { fig: 'Recall', corto: 'Comparar', titulo: '¿Qué modelo elegimos?', texto: ['Esta curva dice en cuántas preguntas aparece la frase correcta según los trozos que recuperes. Se llama **recall**.', 'Con un solo trozo gana el A. Con tres gana el B, 18 a 17.', 'Pero es una sola pregunta de diferencia entre 19. Con otro examen podría salir al revés.'], idea: '**Decisión:** empate. Para elegir hacen falta más preguntas, o mirar el tamaño y la velocidad.', fijo: true },
  { fig: 'Notas', corto: 'La respuesta', titulo: 'También se examina la respuesta', texto: ['Encontrar el texto correcto es la mitad. Falta comprobar qué ha hecho la IA con él.', 'Hay dos preguntas que se confunden a menudo. ¿Es **fiel**, es decir, todo lo que dice está en el texto? ¿Y **responde** a lo que se preguntó?', 'Separarlas dice dónde está el problema. Para revisar muchas respuestas se suele usar otro modelo como corrector, comprobando a mano una parte para saber si corrige bien.'], fijo: true, quiz: { id: 'rag-cap-4', pregunta: 'La respuesta es cierta según el texto, pero no contesta a la pregunta. ¿Qué falla?', opciones: ['La fidelidad', 'Seguramente la búsqueda', 'La velocidad'], correcta: 1, porque: 'Es fiel a un texto que no era el adecuado.' } },
  { fig: 'Citas', cap: 'Producción', corto: 'Inventos', titulo: 'Que cada frase tenga dueño', texto: ['Aunque tenga el texto delante, la IA puede añadir algo de su cosecha. Es el fallo más peligroso, porque va mezclado con datos correctos.', 'Una defensa es pedirle que indique la fuente de cada frase y comprobar después que esa fuente la respalda. Lo que no tenga apoyo, fuera.'], fijo: true, ejemplo: 'en un chat de un banco, una comisión inventada puede acabar en una reclamación.' },
  { fig: 'Coste', corto: 'Coste', titulo: 'Cada trozo se paga', texto: ['La IA cobra por lo que lee y por lo que escribe. Pasar de 5 trozos a 20 parece un seguro barato, hasta que se multiplica por miles de preguntas.', 'La cuenta supone trozos de 200 tokens y 300 más de instrucciones. El precio es un ejemplo: mira el de tu proveedor.'], fijo: true },
  { fig: 'Actualizar', corto: 'Al día', titulo: 'Los documentos cambian', texto: ['Una respuesta con fuente inspira confianza, y por eso un índice desactualizado es peligroso: se equivoca con pruebas.', 'Cada trozo debe recordar de qué documento salió. Así, cuando el documento cambia, se sustituyen solo los suyos.', 'Decide también cada cuánto se actualiza. Para un manual puede bastar una vez al día; para los precios, no.'], fijo: true },
  { fig: 'Inyeccion', corto: 'Seguridad', titulo: 'Cuidado con lo que lee', texto: ['Para el modelo todo es texto: tus instrucciones y los documentos le llegan mezclados. Alguien puede esconder una orden dentro de un documento. Se llama **inyección de instrucciones**.', 'Pedirle que no haga caso ayuda, pero no es una garantía.', 'La defensa de verdad está fuera del modelo: que no tenga permiso para hacer nada grave y que una persona confirme lo importante.'], idea: '**Decisión:** trata lo que lee la IA como algo escrito por un desconocido.', fijo: true },
  { fig: 'Diagnostico', corto: 'Diagnóstico', titulo: 'Cuando algo falla', texto: ['Cambiar de modelo es lo primero que apetece, y muchas veces el problema está en otra parte.', 'La pregunta que más tiempo ahorra es: **¿estaba la frase correcta entre los trozos?** Si no estaba, arregla la búsqueda. Si estaba, arregla la respuesta.'], fijo: true },
  { fig: 'Mapa', corto: 'El mapa completo', titulo: 'Todas las piezas juntas', texto: ['Esto es un RAG completo. Arriba, lo que se hace una vez por documento; abajo, lo que ocurre con cada pregunta.', 'No hace falta montarlo todo el primer día. Empieza con cortar, buscar y responder, prepara un examen y añade una pieza solo si el examen mejora.', 'Cada pieza nueva suma tiempo, coste y algo más que se puede romper.'], fijo: true, quiz: { id: 'rag-cap-5', pregunta: '¿Cuándo añadirías una pieza nueva?', opciones: ['Cuando el examen demuestre que mejora', 'Siempre, por si acaso', 'Cuando salga una moda nueva'], correcta: 0, porque: 'Lo que no mejora el resultado solo añade coste y averías.' } },
  { fig: 'Glosario', corto: 'Glosario', titulo: 'Las palabras clave', texto: ['Los términos que más se usan al hablar de RAG. Pulsa uno para ver qué significa.'], fijo: true },
  { corto: 'Código', titulo: 'Prográmalo tú', texto: ['El buscador de un RAG cabe en unas líneas: medir el parecido, ordenar y quedarse con los mejores.', 'En un proyecto real, los vectores los calcula un modelo y los guarda una base de datos vectorial.', 'Al pulsar Comprobar se carga Python en tu navegador.'], fijo: true },
];
const dibujo = (n: number) => (n ? pasos[n - 1].d ?? -1 : 0);

interface Props { cerebro?: ReactNode; ampliar: { nombre: string; url: string; desc: string }[] }

export default function LeccionRag({ cerebro, ampliar }: Props) {
  const [apuesta, setApuesta] = useState<[number, number, boolean] | null>(null);
  const [q, setQ] = useState(0);
  const [k, setK] = useState(1);
  const [prudente, setPrudente] = useState(false);
  const hecho = useHecho('rag-ajustes');
  const respuestas = preguntas.map((p) => p.responde(k, prudente));
  const todas = respuestas.every((r) => r.bien);
  useEffect(() => { if (todas && k === 2) marcar('rag-ajustes'); }, [todas, k]);

  function escena({ v, fin, c, W, H, escala, desenlace }: Escena) {
  const dy = c ? 0 : (H - 580) / 2;
  const enMapa = [4, 5, 6, 9].includes(v);
  const pregunta = v === 9 ? q : 0;
  const top = orden(pregunta).slice(0, v === 9 ? k : 3);
  const mapa = c ? { x: 8, y: 92, w: 384, h: 400 } : { x: 10, y: 78, w: 860, h: H - 88 };
  const pw = c ? 100 : 158, ph = c ? 36 : 52;
  const lugar = ([x, y]: number[]) => ({ x: mapa.x + 12 + pw / 2 + x * (mapa.w - 24 - pw), y: mapa.y + 14 + ph / 2 + y * (mapa.h - 28 - ph) });
  const pastilla = (p: number[], modo: string, op = 1): Caja => { const l = lugar(p); return { x: l.x - pw / 2, y: l.y - ph / 2, w: pw, h: ph, modo, op }; };

  function cajaTrozo(i: number): Caja {
    const t = trozos[i], r = top.indexOf(i);
    const fila = (H - 108) / 9; // alto de cada frase del documento
    const linea = c ? { x: 12, w: 376, h: 47 } : { x: 90, w: 700, h: fila - 9 };
    if (v < 0) return { ...pastilla(t.pos, 'punto', 0) };
    if (v <= 1) return { ...linea, y: H, modo: 'linea', op: 0 };
    if (v === 2) { const g = fin ? (c ? 5 : 9) : 0; return { ...linea, y: (c ? 62 : 76) + i * (linea.h + g) + (fin ? 0 : 4 * (c ? 5 : 9)), modo: fin ? 'linea suelta' : 'linea' }; }
    if (v === 3) { const w = c ? 122 : 270, g = c ? 8 : 18, h = c ? 160 : (H - 2 * g - 20) / 3; return { x: (W - 3 * w - 2 * g) / 2 + (i % 3) * (w + g), y: (H - 3 * h - 2 * g) / 2 + Math.floor(i / 3) * (h + g), w, h, modo: 'vector' }; }
    if (enMapa) {
      const busca = v === 6 || v === 9, gana = r >= 0 && (v === 9 || fin);
      return pastilla(t.pos, busca ? (gana ? 'punto gana' : 'punto mide') : 'punto', busca && !gana && fin ? 0.65 : 1);
    }
    if (r < 0 || v > 8) return { ...pastilla(t.pos, 'punto', 0) };
    if (v === 7) return c ? { x: 28, y: 132 + r * 82, w: 344, h: 72, modo: 'linea gana' } : { x: 150, y: dy + 148 + r * 80, w: 580, h: 66, modo: 'linea gana' };
    const op = r === 0 || !fin ? 1 : 0.4;
    return c ? { x: 12, y: 338 + r * 66, w: 376, h: 56, modo: 'linea gana', op } : { x: 40, y: dy + 110 + r * 100, w: 350, h: 88, modo: 'linea gana', op };
  }
  const cajaPregunta: Caja =
    v < 0 ? { ...pastilla(preguntas[0].pos, 'corta', 0) }
    : v <= 1 ? (c ? { x: 12, y: 18, w: 290, h: 76, modo: '', op: v ? 1 : 0 } : { x: 50, y: dy + 120, w: 330, h: 84, modo: '', op: v ? 1 : 0 })
    : v < 5 ? { x: c ? 12 : 40, y: -100, w: c ? 376 : 480, h: 54, modo: '', op: 0 }
    : (v === 5 && fin) || v === 6 || v === 9 ? pastilla(preguntas[pregunta].pos, 'corta')
    : v === 5 ? { x: c ? 12 : 180, y: 16, w: c ? 376 : 520, h: 52, modo: '' }
    : v === 7 ? (c ? { x: 28, y: 388, w: 344, h: 62, modo: '' } : { x: 150, y: dy + 398, w: 580, h: 58, modo: '' })
    : { ...(c ? { x: 28, y: 388, w: 344, h: 62 } : { x: 40, y: dy + 424, w: 350, h: 72 }), modo: '', op: v === 8 && !c ? 1 : 0 };
  const habla = v === 1 || v === 8;
  const cajaIA: Caja = c ? { x: v === 8 ? 125 : 205, y: v === 8 ? 180 : 350, w: v === 8 ? 150 : 180, h: 140, modo: '', op: habla ? 1 : 0 } : { x: 540, y: dy + 270, w: 290, h: 215, modo: '', op: habla ? 1 : 0 };
  const cajaResp: Caja = c ? { x: 44, y: v === 8 ? 24 : 205, w: 344, h: 128, modo: '', op: habla && fin ? 1 : 0 } : { x: 460, y: dy + 70, w: 380, h: 156, modo: '', op: habla && fin ? 1 : 0 };

  function apostar(e: MouseEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect(), real = lugar(preguntas[0].pos);
    const x = (e.clientX - r.left) / escala, y = (e.clientY - r.top) / escala;
    setApuesta([x, y, Math.hypot(x - real.x, y - real.y) < W * 0.24]);
    desenlace();
  }
  return (
      <>
        <div className="marco-doc" style={caja(c ? { x: 4, y: 12, w: 392, h: 522, modo: '', op: v === 2 ? 1 : 0 } : { x: 62, y: 10, w: 756, h: H - 20, modo: '', op: v === 2 ? 1 : 0 })}><b>Guía de la tienda</b></div>
        <div className="marco-mapa" style={caja({ ...mapa, modo: '', op: enMapa ? 1 : 0 })} />
        <div className="marco-doc" style={caja(c ? { x: 12, y: 58, w: 376, h: 412, modo: '', op: v === 7 ? 1 : 0 } : { x: 120, y: dy + 64, w: 640, h: 420, modo: '', op: v === 7 ? 1 : 0 })}><b>Mensaje para la IA</b><p>Responde solo con estos textos:</p></div>

        <p className="titulo-mapa" style={caja({ x: mapa.x, y: 0, w: mapa.w, h: mapa.y, modo: '', op: enMapa && (v !== 5 || fin) ? 1 : 0 })}>{v === 4 ? 'Mapa de significados' : preguntas[pregunta].texto}</p>
        <svg className="rayos" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
          {trozos.map((t, i) => { const a = lugar(preguntas[pregunta].pos), b = lugar(t.pos), gana = top.includes(i); const si = v === 9 ? gana : v === 6 && (gana || !fin);
            return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} pathLength={1} className={`${si ? 'si' : ''}${gana && (fin || v === 9) ? ' gana' : ''}`} />; })}
        </svg>

        {trozos.map((t, i) => { const b = cajaTrozo(i); return (
          <div key={t.nombre} className={`trozo ${b.modo}`} style={caja(b, v === 2 || v === 3 || v === 4 ? i : 0)}>
            <span className="texto">{t.texto}</span>
            <span className="nombre">{t.nombre}<em>{num(preguntas[pregunta].sim[i])}</em></span>
            <svg className="barras" viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true">
              <path d="M0 30H100" />{t.barras.map((n, j) => <rect key={j} x={j * 10 + 1.5} width={7} y={n > 0 ? 30 - n * 200 : 30} height={Math.max(1.5, Math.abs(n) * 200)} />)}
            </svg>
          </div>); })}

        <div className={`pregunta ${cajaPregunta.modo}`} style={caja(cajaPregunta)}><span className="larga">{preguntas[0].texto}</span><span className="breve">Pregunta</span></div>
        {apuesta && v === 5 && <div className="apuesta" style={{ transform: `translate(${apuesta[0]}px,${apuesta[1]}px)` }} aria-hidden="true" />}

        <svg className="persona" viewBox="0 0 120 120" aria-hidden="true" style={caja(c ? { x: 14, y: 108, w: 92, h: 92, modo: '', op: v === 0 || v === 1 ? 1 : 0 } : { x: 60, y: dy + 250, w: 190, h: 190, modo: '', op: v === 0 || v === 1 ? 1 : 0 })}>
          <circle cx="60" cy="36" r="28" /><path d="M8 120c0-34 22-50 52-50s52 16 52 50z" />
        </svg>
        <div className="ia" style={caja(cajaIA)}>{cerebro}</div>
        <div className={`respuesta ${v === 8 ? 'bien' : 'mal'}`} style={caja(cajaResp)}>
          <span>{v === 8 ? 'No. Los auriculares solo se pueden devolver si conservan el precinto sin abrir.' : 'Sí, claro. Tienes 14 días para devolverlos aunque estén abiertos.'}</span>
          <b>{v === 8 ? 'Fuente: Guía de la tienda' : 'Se lo ha inventado'}</b>
        </div>
        {v === 5 && !fin && <div className="captura" onClick={apostar} />}
      </>
  );
  }

  const panel = (e: Escena) => (
    <>
      {dibujo(e.paso) === 5 && (!e.fin
        ? <button type="button" className="enlace-texto" onClick={() => e.desenlace()}>Enséñame dónde cae</button>
        : <p className="esc-idea" role="status">{apuesta ? (apuesta[2] ? 'Buena intuición. ' : 'No estaba ahí. ') : ''}Su vecino más parecido es Precinto, que también habla de auriculares sin abrir.</p>)}

      {dibujo(e.paso) === 9 && <div className="rag-ajustes">
        <label>Trozos que lee la IA <b>{k}</b><input type="range" min={1} max={5} value={k} onChange={(e) => setK(+e.target.value)} /></label>
        <label className="casilla"><input type="checkbox" checked={prudente} onChange={(e) => setPrudente(e.target.checked)} /> Pedirle que diga «no lo sé» si no está en los textos</label>
        <p role="status" className={todas && k === 2 ? 'esc-idea' : ''}>{todas ? (k === 2 ? <strong>Conseguido. Dos trozos y permiso para no saber.</strong> : 'Las tres están bien, pero la IA lee más de lo necesario. Prueba con menos.') : hecho ? 'Ya lo resolviste antes.' : ''}</p>
        <ul>{preguntas.map((x, i) => (
          <li key={i}><button type="button" aria-pressed={q === i} onClick={() => setQ(i)}><strong>{x.texto}</strong><span className={respuestas[i].bien ? 'bien' : 'mal'}><b>{respuestas[i].bien ? 'Bien' : 'Mal'}</b> {respuestas[i].texto}</span></button></li>
        ))}</ul>
        <p className="suave nota">Las búsquedas son reales. Las respuestas están escritas de antemano.</p>
      </div>}

    </>
  );

  return <Escenario pasos={pasos} movil={{ w: 400, h: 540 }} esperas={[5]} reto={buscar} ampliar={ampliar}
    alEntrar={(n) => { if (dibujo(n) === 5) setApuesta(null); }} escena={(e) => { const fig = pasos[e.v - 1]?.fig; return <>{escena({ ...e, v: dibujo(e.v) })}{fig && <Figura key={fig} id={fig} {...e} />}</>; }} panel={panel} />;
}
