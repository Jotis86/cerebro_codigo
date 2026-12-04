import { useEffect, useRef, useState } from 'react';
import Escenario, { caja, num, type Caja, type Escena, type Paso } from './Escenario';
import Quiz from './Quiz';
import Figura from './FigurasML';
import { notas, sueno, nuevos, recta, polinomio, ecm } from '../lib/ml';
import { error as retoError, quizTipo } from '../retos/ml';
import { marcar } from '../lib/progreso';
import './LeccionML.css';

// `d` es una escena animada de este archivo; `fig`, un gráfico de FigurasML.
type Pagina = Paso & { d?: number; fig?: string };
const pasos: Pagina[] = [
  { d: 1, cap: 'La pregunta', corto: 'Noa', titulo: '¿Qué nota sacará Noa?', texto: ['Estos ocho alumnos ya se han examinado. Sabemos cuánto estudiaron y qué nota sacaron.', 'Noa ha estudiado 6 horas y se examina mañana. Haz tu apuesta.'] },
  { d: 2, corto: 'Los datos', titulo: 'Cada alumno es un punto', texto: ['A la derecha, quien más estudió. Arriba, quien mejor nota sacó.', 'Al verlos juntos aparece un patrón que en las fichas costaba ver. El **machine learning** consiste en que el ordenador encuentre ese patrón, en lugar de que tú escribas las reglas.'], ejemplo: 'para filtrar spam no escribes «si pone GRATIS, bórralo». Le das miles de correos ya marcados y él encuentra las pistas.' },
  { fig: 'Tipos', corto: 'Tres preguntas', titulo: 'Qué se le puede preguntar', texto: ['Antes de elegir un modelo hay que saber qué tipo de respuesta buscas. Casi todo cae en uno de estos tres grupos.', 'La misma información sirve para preguntas distintas. Con los datos de los alumnos puedes predecir la nota (regresión) o si aprueban (clasificación).', 'En los dos primeros grupos necesitas ejemplos con la respuesta puesta. Conseguirlos suele costar más que entrenar el modelo.'], fijo: true, quiz: { id: 'ml.-cap-1', pregunta: 'Quieres saber si un cliente se dará de baja. ¿Qué tipo de problema es?', opciones: ['Regresión', 'Clasificación', 'Agrupamiento'], correcta: 1, porque: 'La respuesta es una categoría: sí o no.' } },
  { fig: 'Sucios', cap: 'Los datos', corto: 'Datos sucios', titulo: 'Antes de aprender, revisar', texto: ['Ningún conjunto de datos llega perfecto. Hay huecos, errores al escribir y valores imposibles.', 'Encuentra los tres fallos de la tabla. El ordenador no los vería raros: para él, 250 horas a la semana es un número más.', 'Cada error pide una decisión. A veces se corrige, a veces se borra la fila y otras se rellena el hueco con un valor típico. Apúntalo, porque cambia el resultado.'], idea: 'Muchos proyectos dedican más tiempo a los datos que al modelo.', fijo: true },
  { fig: 'Categorias', corto: 'Palabras a números', titulo: 'Un modelo solo entiende números', texto: ['«Madrid» no se puede multiplicar, así que hay que convertirlo. Lo primero que se ocurre es numerar las ciudades.', 'Es una trampa. Con 1, 2 y 3 le estás diciendo que hay un orden y unas distancias que no existen.', 'Lo habitual es crear una columna por ciudad con un 1 o un 0. Se llama **one-hot**. Si hay miles de categorías se usan otras técnicas, porque la tabla se haría enorme.'], fijo: true },
  { fig: 'Escala', corto: 'La misma escala', titulo: 'Que los grandes no manden', texto: ['Luis tiene 25 años. Con los datos tal cual, se parece más a Marta, que tiene 60, que a Pau, que tiene 26.', 'El sueldo se mide en miles y la edad en decenas, así que 500 euros pesan más que 35 años. El modelo no sabe qué es cada cosa.', 'Al poner todas las columnas en una escala parecida, cada una cuenta de forma justa. Los árboles no lo necesitan; los modelos que miden distancias, sí.'], fijo: true, quiz: { id: 'ml.-cap-2', pregunta: '¿Por qué no conviene numerar las ciudades como 1, 2 y 3?', opciones: ['Porque ocupa más', 'Porque tarda más', 'Porque inventa un orden'], correcta: 2, porque: 'El modelo creería que la ciudad 3 es mayor que la 1.' } },
  { d: 3, cap: 'El modelo', corto: 'La recta', titulo: 'Un modelo es una apuesta', texto: ['Apostamos por que la relación es una línea recta. Solo hay que decidir dos números: dónde empieza y cuánto sube. Se llaman **parámetros**.', 'Esta primera recta está puesta a ojo, y se nota.'], ejemplo: '«cada hora de estudio suma 0,7 puntos, y se parte de 2,2». Dos números resumen a ocho alumnos.' },
  { d: 4, corto: 'El error', titulo: '¿Cuánto se equivoca?', texto: ['La distancia de cada punto a la recta es un fallo. Con cada fallo dibujamos un cuadrado.'], idea: 'El error es el tamaño medio de los cuadrados.' },
  { fig: 'Castigo', corto: 'Por qué cuadrados', titulo: '¿Por qué al cuadrado?', texto: ['Si sumas los fallos tal cual, uno de +3 y otro de -3 se anulan y parece que todo va bien. Al cuadrado siempre son positivos.', 'Además cambia las prioridades: equivocarse en 4 puntos castiga 16 veces más que equivocarse en 1. El modelo prefiere muchos fallos pequeños antes que uno enorme.', 'También tiene un precio. Un solo dato mal apuntado puede arrastrar toda la recta, así que conviene revisar los valores raros.'], fijo: true, quiz: { id: 'ml.-cap-3', pregunta: '¿Qué error prefiere evitar un modelo que eleva al cuadrado?', opciones: ['Uno muy grande', 'Muchos pequeños', 'Todos por igual'], correcta: 0, porque: 'Un fallo de 10 cuenta como cien fallos de 1.' } },
  { d: 5, corto: 'A mano', titulo: 'Entrénalo tú', texto: ['Mueve la recta hasta que los cuadrados sean lo más pequeños posible.'], fijo: true },
  { d: 6, cap: 'Aprender', corto: 'Bajar el valle', titulo: 'Ahora aprende sola', texto: ['La recta gira sobre el centro de los puntos. El valle muestra el error de cada inclinación, y la bola baja hacia el fondo.', 'Se llama **descenso de gradiente**. Encuentra un tamaño de paso que llegue al fondo en menos de 20 pasos.'], fijo: true },
  { fig: 'Ritmos', corto: 'El ritmo', titulo: 'Ni muy lento ni muy rápido', texto: ['Estas son las tres opciones que acabas de probar, vistas a la vez.', 'Con pasos pequeños el error baja, pero tarda. Con pasos enormes salta de un lado a otro del valle y cada vez está más arriba.', 'El tamaño del paso se llama **learning rate** y lo eliges tú. Cuando un entrenamiento se descontrola, es de lo primero que se revisa.'], fijo: true, ejemplo: 'es como buscar el punto más bajo de un valle con niebla. Con pasitos tardas horas; a saltos, lo cruzas una y otra vez.', quiz: { id: 'ml.-cap-4', pregunta: 'El error sube en cada paso. ¿Qué pruebas primero?', opciones: ['Un paso más grande', 'Un paso más pequeño', 'Borrar datos'], correcta: 1, porque: 'Está cruzando el valle y subiendo por el otro lado.' } },
  { d: 7, corto: 'Predecir', titulo: 'Noa sacará un 6,4', texto: ['Con la recta ya entrenada, basta con subir desde sus 6 horas y leer la nota.', 'Es una estimación: los alumnos reales también se apartan un poco de la recta.'], ejemplo: 'para alguien que estudie 40 horas, esta recta daría un 30. Un modelo no es fiable lejos de los datos que ha visto.' },
  { d: 8, cap: 'Generalizar', corto: 'Memorizar', titulo: 'Un modelo sin fallos', texto: ['Probamos con otro dato: las horas de sueño. Dormir poco va mal y dormir demasiado también, así que una recta no sirve.', 'Esta curva pasa por todos los puntos. Su error es cero. ¿Es el mejor modelo?'], ejemplo: 'es como aprenderse las respuestas de un examen antiguo. En ese sacas un 10; en el siguiente, ya veremos.' },
  { d: 9, corto: 'El examen', titulo: 'Llegan alumnos nuevos', texto: ['Los cuadrados son alumnos que el modelo no ha visto. Elige la curva que mejor los predice.'], fijo: true },
  { fig: 'Sobreajuste', corto: 'La curva en U', titulo: 'El punto justo', texto: ['Al hacer el modelo más complejo, el error con los datos conocidos baja siempre. Parece que mejora.', 'El error con alumnos nuevos baja al principio y después sube. A partir de ahí ya no aprende el patrón: memoriza casualidades. Es el **sobreajuste**.'], idea: 'El error de entrenamiento no sirve para elegir modelo.', fijo: true },
  { fig: 'Vueltas', corto: 'Examinar bien', titulo: 'Un examen puede tener suerte', texto: ['Si guardas pocos datos para el examen, el resultado depende de cuáles te hayan tocado.', 'La **validación cruzada** reparte los datos en grupos y repite el entrenamiento. En cada vuelta, un grupo distinto hace de examen, y al final se saca la media.', 'Aun así, guarda una parte que no toques hasta el final. Si eliges el modelo mirando un examen muchas veces, acabas adaptándote a él.'], fijo: true, quiz: { id: 'ml.-cap-5', pregunta: '¿Con qué datos eliges el mejor modelo?', opciones: ['Con los de entrenamiento', 'Con los que salgan mejor', 'Con datos que no ha visto al aprender'], correcta: 2, porque: 'Es la única forma de saber si ha aprendido o ha memorizado.' } },
  { fig: 'Sigmoide', cap: 'Clasificar', corto: 'La curva S', titulo: 'De una recta a una probabilidad', texto: ['Para predecir si alguien aprueba no sirve una recta: podría dar un 130 % o un -20 %.', 'La solución es doblarla hasta que quede entre 0 y 100. Esa curva se llama **sigmoide**, y el modelo, **regresión logística**. A pesar del nombre, sirve para clasificar.', 'En el centro duda y un poco más de estudio cambia mucho el resultado. En los extremos está casi seguro.'], fijo: true },
  { fig: 'Corte', corto: 'Dónde cortar', titulo: 'Acertar no es una sola cosa', texto: ['Un filtro de spam da a cada correo una probabilidad. Tú decides a partir de cuál se borra.', 'La **precisión** dice cuántos de los borrados eran spam. La **cobertura** (recall), cuánto spam has cazado. Si subes una, normalmente baja la otra.', 'Aquí duele más perder un correo importante, así que compensa exigir mucho. Al detectar una enfermedad sería al revés.'], fijo: true },
  { fig: 'Trampa', corto: 'El 99 %', titulo: 'Un 99 % que no sirve', texto: ['De 200 pagos, dos son fraudes. Un modelo que siempre responda «no hay fraude» acierta el 99 %, y es inútil.', 'El segundo modelo detecta los dos, aunque a veces sospecha de un pago bueno. Acierta menos y vale mucho más.'], idea: 'Compara siempre con la respuesta más tonta posible. Si no la superas, no tienes modelo.', fijo: true, quiz: { id: 'ml.-cap-6', pregunta: 'Para detectar una enfermedad grave, ¿qué te preocupa más?', opciones: ['Dejar enfermos sin detectar', 'Repetir alguna prueba de más', 'Que tarde un segundo'], correcta: 0, porque: 'Aquí importa más la cobertura que la precisión.' } },
  { fig: 'Arbol', cap: 'Elegir modelo', corto: 'Un árbol', titulo: 'Aprender haciendo preguntas', texto: ['No todo son rectas. Un **árbol de decisión** busca la pregunta que mejor separa los datos, y después repite dentro de cada grupo.', 'Prueba a separar aprobados y suspensos. Con el sueño llegas a 7 de 8; con el estudio puedes acertarlos todos.', 'El ordenador hace lo mismo: prueba todos los cortes posibles y se queda con el mejor.'], fijo: true },
  { fig: 'Bosque', corto: 'Un bosque', titulo: 'Muchos árboles opinan mejor', texto: ['Un árbol solo se equivoca bastante. Si preguntas a muchos y gana la mayoría, los fallos de unos se compensan con los aciertos de otros.', 'Para que funcione tienen que equivocarse en cosas distintas. Por eso cada árbol se entrena con una parte diferente de los datos.', 'Se llama **random forest**. Otra variante, el **gradient boosting**, crea los árboles en fila y cada uno corrige los fallos del anterior.'], fijo: true },
  { fig: 'Cercanos', corto: 'Los vecinos', titulo: 'Dime con quién andas', texto: ['Este modelo casi no aprende: guarda todos los ejemplos. Cuando llega uno nuevo, mira los más parecidos y copia lo que dice la mayoría.', 'Toca el gráfico para mover el punto amarillo. Con un solo vecino, un caso raro decide por todos. Con demasiados, se pierde el detalle.', 'Es fácil de explicar, pero lento con muchos datos. Es la misma idea que usa un buscador por significado.'], fijo: true },
  { fig: 'Neurona', corto: 'Una neurona', titulo: 'El ladrillo de las redes', texto: ['Multiplica cada entrada por un peso, suma y comprueba si supera un listón. Es casi la recta del principio, con un corte.', 'Una neurona sola solo separa con una línea. Al poner muchas en capas, unas detectan detalles y las siguientes los combinan en formas complicadas.', 'Los pesos se ajustan bajando el valle del error, igual que hiciste con la recta. Si quieres ver una red enorme por dentro, está en la lección de LLM.'], fijo: true },
  { fig: 'Familias', corto: 'Las familias', titulo: '¿Cuál uso?', texto: ['No existe un modelo mejor para todo. Depende de los datos, de cuántos tengas y de si hay que explicar el resultado.', 'El más simple casi siempre merece un intento. Es rápido, te da una referencia y a veces ya es suficiente.'], fijo: true },
  { fig: 'Grupos', corto: 'Agrupar', titulo: 'Encontrar grupos sin respuestas', texto: ['Aquí nadie ha dicho cuál es la solución. Solo hay clientes y queremos saber si forman grupos.', '**K-means** coloca unos centros al azar, asigna cada punto al más cercano y mueve cada centro al medio de su grupo. Repite hasta que nada cambia.', 'El número de grupos lo eliges tú, y poner nombre a cada uno también. El ordenador encuentra parecidos, no significados.'], fijo: true, quiz: { id: 'ml.-cap-7', pregunta: 'Tienes una tabla con 5.000 clientes. ¿Por dónde empiezas?', opciones: ['Por una red neuronal enorme', 'Por un modelo simple', 'Por el que esté de moda'], correcta: 1, porque: 'Te da una referencia rápida, y a veces ya es suficiente.' } },
  { fig: 'Fuga', cap: 'Producción', corto: 'La trampa', titulo: 'Demasiado bueno para ser verdad', texto: ['Si un modelo acierta el 99 % a la primera, desconfía. Puede que entre los datos se haya colado la respuesta.', 'Se llama **fuga de datos**. Funciona de maravilla en las pruebas y se hunde el primer día, porque ese dato todavía no existe.'], idea: 'Pregunta clave: ¿tendré este dato en el momento de predecir?', fijo: true },
  { fig: 'Deriva', corto: 'El paso del tiempo', titulo: 'Los modelos caducan', texto: ['El modelo aprendió de un momento concreto. Si cambian los exámenes, los precios o las costumbres, sus reglas dejan de valer.', 'No avisa: sigue respondiendo con la misma seguridad. Por eso se vigila el error con datos recientes y se vuelve a entrenar cuando pasa de un límite.'], fijo: true },
  { fig: 'Sesgo', corto: 'A quién falla', titulo: 'Una media puede esconder un problema', texto: ['Un 90 % de aciertos suena muy bien. Separa los datos por grupos y verás que para algunas personas el modelo es muy malo.', 'Suele pasar cuando un grupo aparece poco en los ejemplos, o cuando los datos recogen decisiones injustas del pasado. El modelo las aprende y las repite.', 'Si decide sobre créditos, empleo o salud, mirar los resultados por grupos no es un extra.'], idea: 'Antes de publicar, pregunta para quién funciona peor.', fijo: true },
  { fig: 'Plan', corto: 'El plan', titulo: 'Un proyecto de principio a fin', texto: ['Todo lo que has visto tiene un orden. Pulsa la fase en la que estés para ver qué toca.', 'No es una línea recta. Al probar descubres que falta un dato, y al vigilar vuelves a preparar.'], fijo: true, quiz: { id: 'ml.-cap-8', pregunta: 'Un modelo acertaba y lleva un mes fallando. ¿Qué sospechas?', opciones: ['Que se ha cansado', 'Que faltan capas', 'Que el mundo ha cambiado'], correcta: 2, porque: 'Aprendió de datos que ya no se parecen a los de hoy.' } },
  { fig: 'Glosario', corto: 'Glosario', titulo: 'Las palabras clave', texto: ['Los términos que más se repiten en machine learning. Pulsa uno para ver qué significa.'], fijo: true },
  { corto: 'Código', titulo: 'Prográmalo tú', texto: ['Todo lo que has visto depende de medir el error. Escribe la función.', 'Cuando quieras entrenar con tus propios datos, sin escribir código, tienes [FridAI](https://fridai-web.vercel.app).', 'Al pulsar Comprobar se carga Python en tu navegador.'], fijo: true },
];
const dibujo = (n: number) => (n ? pasos[n - 1].d ?? -1 : 0);

const mejor = recta(notas);
const minimo = ecm(notas, (x) => mejor.a * x + mejor.b);
const errorDe = (a: number) => ecm(notas, (x) => mejor.my + a * (x - mejor.mx));
const sxx = notas.reduce((s, [x]) => s + (x - mejor.mx) ** 2, 0) / notas.length;
const curvas = Array.from({ length: 7 }, (_, i) => polinomio(sueno, i + 1));
const examen = curvas.map((f) => ecm(nuevos, f));
const ganadora = examen.indexOf(Math.min(...examen)) + 1;
const ritmos: [string, number][] = [['Pequeño', 0.004], ['Medio', 0.04], ['Enorme', 0.16]];
const INICIO = { a: -0.6, n: 0, rastro: [-0.6] };
const fondo = (a: number) => errorDe(a) < minimo * 1.03;
const MUESTRAS = 81;

// Anima una lista de números hacia su nuevo valor.
function useTween(meta: number[], ms: number) {
  const [valor, setValor] = useState(meta);
  const actual = useRef(meta);
  const clave = meta.map((n) => n.toFixed(3)).join();
  useEffect(() => {
    if (!ms || matchMedia('(prefers-reduced-motion: reduce)').matches) { actual.current = meta; setValor(meta); return; }
    const desde = actual.current, t0 = performance.now();
    let id = requestAnimationFrame(function paso(t) {
      const p = Math.min(1, Math.max(0, (t - t0) / ms)), s = 1 - (1 - p) ** 3;
      actual.current = meta.map((m, i) => desde[i] + (m - desde[i]) * s);
      setValor(actual.current);
      if (p < 1) id = requestAnimationFrame(paso);
    });
    return () => cancelAnimationFrame(id);
  }, [clave]);
  return ms ? valor : meta;
}

interface Estado { a: number; b: number; gd: typeof INICIO; grado: number }

function Dibujo({ v, fin, c, W, H, a, b, gd, grado }: Escena & Estado) {
  const P = c ? { x: 30, y: 10, w: 362, h: H - 58 } : { x: 56, y: 20, w: 804, h: H - 86 };
  const duerme = v >= 8;
  const [d0, d1] = duerme ? [3, 11] : [0, 10];
  const X = (x: number) => P.x + ((x - d0) / (d1 - d0)) * P.w;
  const Y = (y: number) => P.y + P.h - (y / 10) * P.h;
  const datos = duerme ? sueno : notas;
  const plano = v >= 2;

  // Modelo que toca dibujar en cada paso
  const f: (x: number) => number =
    v <= 4 ? (x) => 7 - 0.2 * x : v === 5 ? (x) => a * x + b
    : v === 6 ? (x) => mejor.my + gd.a * (x - mejor.mx) : v === 7 ? (x) => mejor.a * x + mejor.b
    : v === 8 ? curvas[fin ? 6 : 0] : curvas[grado - 1];
  const cx = Array.from({ length: MUESTRAS }, (_, i) => d0 + ((d1 - d0) * i) / (MUESTRAS - 1));
  const lim = (y: number) => Math.max(-12, Math.min(22, y));
  const ys = useTween([...cx.map((x) => lim(f(x))), ...datos.map(([x]) => lim(f(x)))], v === 5 ? 0 : v === 6 ? 300 : 700);
  const linea = cx.map((x, i) => `${i ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(ys[i]).toFixed(1)}`).join('');
  const cuadrados = (v === 4 && fin) || v === 5;
  const fallos = v === 4 || v === 5 || v === 6 || (v === 8 && !fin);
  const errorAhora = ecm(datos, f);

  const r = c ? 11 : 15;
  function alumno(i: number): Caja {
    if (plano) return { x: X(datos[i][0]) - r, y: Y(datos[i][1]) - r, w: 2 * r, h: 2 * r, modo: 'punto' };
    const g = c ? 8 : 16, w = (W - (c ? 8 : 40) - 3 * g) / 4, h = c ? 136 : (H - 190 - g) / 2;
    return { x: (c ? 4 : 20) + (i % 4) * (w + g), y: (c ? 4 : 16) + Math.floor(i / 4) * (h + g), w, h, modo: 'ficha', op: v > 0 ? 1 : 0 };
  }
  const yNoa = mejor.a * 6 + mejor.b, sube = v === 7 && fin;
  const noa: Caja = !plano ? (c ? { x: 4, y: 292, w: 392, h: 92, op: v > 0 ? 1 : 0 } : { x: 190, y: H - 144, w: 500, h: 112, op: v > 0 ? 1 : 0 })
    : { x: X(6) - (c ? 38 : 54), y: Y(sube ? yNoa : 0) - (c ? 15 : 20), w: c ? 76 : 108, h: c ? 30 : 40, op: v === 6 || duerme ? 0 : 1 };

  // Valle del descenso de gradiente
  const V = c ? { x: P.x + P.w - 168, y: P.y + P.h - 142, w: 162, h: 136 } : { x: P.x + P.w - 330, y: P.y + P.h - 232, w: 316, h: 218 };
  const vx = (s: number) => 14 + ((Math.max(-1.1, Math.min(2.5, s)) + 1.1) / 3.6) * (V.w - 28);
  const vy = (s: number) => V.h - 24 - (Math.min(errorDe(s) - minimo, 21.8) / 21.8) * (V.h - 62);
  const valle = Array.from({ length: 41 }, (_, i) => -1.1 + i * 0.09).map((s, i) => `${i ? 'L' : 'M'}${vx(s).toFixed(1)} ${vy(s).toFixed(1)}`).join('');

  return (
    <>
      <svg className="grafico" viewBox={`0 0 ${W} ${H}`} style={{ opacity: plano ? 1 : 0 }} aria-hidden="true">
        <clipPath id="ml-corte"><rect x={P.x} y={P.y} width={P.w} height={P.h} rx="20" /></clipPath>
        <rect className="fondo" x={P.x} y={P.y} width={P.w} height={P.h} rx="20" />
        {[2, 4, 6, 8, 10].map((n) => <g key={n}>
          {n < 10 && <line className="rejilla" x1={P.x} x2={P.x + P.w} y1={Y(n)} y2={Y(n)} />}
          <text x={P.x - 8} y={Y(n) + (n === 10 ? 14 : 5)} textAnchor="end">{n}</text>
          {n + (duerme ? 2 : 0) < d1 && <text x={X(n + (duerme ? 2 : 0))} y={P.y + P.h + (c ? 18 : 24)} textAnchor="middle">{n + (duerme ? 2 : 0)}</text>}
        </g>)}
        <text className="eje" x={P.x + P.w - 6} y={P.y + P.h + (c ? 38 : 50)} textAnchor="end">{duerme ? 'Horas de sueño' : 'Horas de estudio'}</text>
        <text className="eje" x={P.x + 14} y={P.y + (c ? 22 : 30)}>Nota</text>
        <g clipPath="url(#ml-corte)">
          {datos.map(([x, y], i) => {
            const alto = Math.abs(Y(ys[MUESTRAS + i]) - Y(y)), arriba = Math.min(Y(ys[MUESTRAS + i]), Y(y));
            const lado = X(x) + alto > P.x + P.w ? X(x) - alto : X(x);
            return <g key={i}>
              <rect className="cuadrado" x={lado} y={arriba} width={alto} height={alto} style={{ opacity: cuadrados ? 1 : 0 }} />
              <line className="fallo" x1={X(x)} x2={X(x)} y1={arriba} y2={arriba + alto} style={{ opacity: fallos ? 1 : 0 }} />
            </g>;
          })}
          <path className="modelo" d={linea} style={{ opacity: v >= 3 ? 1 : 0 }} />
          {v === 7 && <path className={`guia${sube ? ' si' : ''}`} pathLength={1} d={`M${X(6)} ${Y(0)}V${Y(yNoa)}H${P.x}`} />}
        </g>
      </svg>

      {nuevos.map(([x, y], i) => <div key={i} className="nuevo" style={caja({ x: X(x) - r + 2, y: v === 9 ? Y(y) - r + 2 : -60, w: 2 * r - 4, h: 2 * r - 4, op: v === 9 ? 1 : 0 }, i)} />)}
      {notas.map(([h, n], i) => { const q = alumno(i); return (
        <div key={i} className={`alumno ${q.modo}`} style={caja(q, v <= 2 ? i : 0)}>
          <svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="36" r="28" /><path d="M8 120c0-34 22-50 52-50s52 16 52 50z" /></svg>
          <span>{String(h).replace('.', ',')} h<b>Nota {String(n).replace('.', ',')}</b></span>
        </div>); })}
      <div className={`noa${plano ? ' corta' : ''}`} style={caja(noa)}><span className="larga">Noa ha estudiado 6 horas. ¿Qué nota sacará?</span><span className="breve">Noa: {sube ? '6,4' : '6 h'}</span></div>

      <div className="medidor" style={caja(c ? { x: P.x + 64, y: duerme ? P.y + P.h - 80 : P.y + 6, w: 190, h: 34, op: v >= 4 && v !== 7 ? 1 : 0 } : { x: P.x + 80, y: P.y + 10, w: 250, h: 46, op: v >= 4 && v !== 7 ? 1 : 0 })}>
        {duerme ? 'Error al entrenar' : 'Error medio'} <b>{errorAhora > 99 ? '> 99' : num(errorAhora)}</b>
      </div>
      <div className="medidor examen" style={caja(c ? { x: P.x + 64, y: P.y + P.h - 42, w: 190, h: 34, op: v === 9 ? 1 : 0 } : { x: P.x + 344, y: P.y + 10, w: 250, h: 46, op: v === 9 ? 1 : 0 })}>Alumnos nuevos <b>{num(examen[grado - 1])}</b></div>

      <div className="valle" style={caja({ ...V, op: v === 6 ? 1 : 0 })}>
        <svg viewBox={`0 0 ${V.w} ${V.h}`} aria-hidden="true">
          <text x={V.w / 2} y={c ? 18 : 26} textAnchor="middle">Error</text><path d={valle} />
          {gd.rastro.map((s, i) => <circle key={i} className="huella" cx={vx(s)} cy={vy(s)} r={c ? 3 : 5} />)}
          <circle className="bola" r={c ? 8 : 12} style={{ transform: `translate(${vx(gd.a)}px,${vy(gd.a) - (c ? 8 : 12)}px)` }} />
        </svg>
      </div>
    </>
  );
}

interface Props { ampliar: { nombre: string; url: string; desc: string }[] }

export default function LeccionML({ ampliar }: Props) {
  const [apuesta, setApuesta] = useState(5);
  const [a, setA] = useState(-0.2);
  const [b, setB] = useState(7);
  const [ritmo, setRitmo] = useState(0.004);
  const [gd, setGd] = useState(INICIO);
  const [grado, setGrado] = useState(7);
  const [voto, setVoto] = useState(0);

  const ajustada = ecm(notas, (x) => a * x + b) < minimo * 1.1;
  const llego = gd.n <= 20 && fondo(gd.a), perdida = errorDe(gd.a) > 24;
  useEffect(() => { if (ajustada) marcar('ml-ajusta'); }, [ajustada]);
  useEffect(() => { if (llego) marcar('ml-descenso'); }, [llego]);

  function avanzar(k: number) {
    let { a: s, n, rastro } = gd;
    for (let i = 0; i < k && !fondo(s) && errorDe(s) < 24; i++) { s -= ritmo * 2 * sxx * (s - mejor.a); n++; rastro = [...rastro, s]; }
    setGd({ a: s, n, rastro });
  }

  const panel = ({ paso: pagina }: Escena, paso = dibujo(pagina)) => (
    <>
      {paso === 1 && <div className="esc-controles"><label><span>Tu apuesta para Noa <b>{apuesta.toFixed(1).replace('.', ',')}</b></span><input type="range" min={0} max={10} step={0.5} value={apuesta} onChange={(e) => setApuesta(+e.target.value)} /></label></div>}
      {paso === 5 && <div className="esc-controles">
        <label><span>Cuánto sube <b>{num(a)}</b></span><input type="range" min={-1} max={1.5} step={0.05} value={a} onChange={(e) => setA(+e.target.value)} /></label>
        <label><span>Dónde empieza <b>{b.toFixed(1).replace('.', ',')}</b></span><input type="range" min={0} max={10} step={0.1} value={b} onChange={(e) => setB(+e.target.value)} /></label>
        <p role="status" className={ajustada ? 'esc-idea bien' : ''}>{ajustada ? 'Conseguido. Acabas de entrenar un modelo a mano.' : `Baja el error de ${num(minimo * 1.1)}.`}</p>
      </div>}
      {paso === 6 && <div className="esc-controles">
        <div className="fila" role="group" aria-label="Tamaño del paso">{ritmos.map(([n, v]) => <button key={n} type="button" className="chip" aria-pressed={ritmo === v} onClick={() => { setRitmo(v); setGd(INICIO); }}>{n}</button>)}</div>
        <div className="fila">
          <button type="button" className="boton" onClick={() => avanzar(1)} disabled={perdida || fondo(gd.a)}>Dar un paso</button>
          <button type="button" className="chip" onClick={() => avanzar(5)} disabled={perdida || fondo(gd.a)}>Dar 5</button>
          <button type="button" className="enlace-texto" onClick={() => setGd(INICIO)}>Reiniciar</button>
        </div>
        <p role="status" className={llego ? 'esc-idea bien' : perdida || gd.n >= 20 ? 'esc-idea mal' : 'dato'}>
          {llego ? `Conseguido en ${gd.n} pasos.` : perdida ? 'Se pasa de largo y cada vez sube más. Prueba otro tamaño.' : gd.n >= 20 ? 'Va por buen camino, pero ya lleva 20 pasos. Prueba otro tamaño.' : <>Pasos <b>{gd.n}</b></>}
        </p>
      </div>}
      {paso === 7 && <><p className="esc-idea">Tú apostaste por un {apuesta.toFixed(1).replace('.', ',')}. {Math.abs(apuesta - 6.4) <= 0.6 ? 'Casi lo mismo que el modelo.' : 'El modelo se ha fijado en los ocho alumnos a la vez.'}</p><Quiz q={quizTipo} /></>}
      {paso === 9 && <div className="esc-controles">
        <label><span>Complejidad de la curva <b>{grado}</b></span><input type="range" min={1} max={7} value={grado} onChange={(e) => { setGrado(+e.target.value); setVoto(0); }} /></label>
        <button type="button" className="boton" onClick={() => { setVoto(grado); if (grado === ganadora) marcar('ml-sobreajuste'); }}>Me quedo con esta</button>
        <p role="status" className={voto ? `esc-idea ${voto === ganadora ? 'bien' : 'mal'}` : ''}>
          {!voto ? '' : voto === ganadora ? 'Correcto. Falla un poco al entrenar, pero acierta más con alumnos nuevos.' : voto < ganadora ? 'Es demasiado simple: ni siquiera sigue la forma de los datos.' : 'Ha memorizado a los ocho primeros. Se llama sobreajuste. Mira el error con alumnos nuevos.'}
        </p>
      </div>}
    </>
  );

  return <Escenario pasos={pasos} movil={{ w: 400, h: 420 }} reto={retoError} ampliar={ampliar}
    alEntrar={(n) => { const d = dibujo(n); if (d === 6) setGd(INICIO); if (d === 9) { setGrado(7); setVoto(0); } }}
    escena={(e) => { const fig = pasos[e.v - 1]?.fig; return <><Dibujo {...e} v={dibujo(e.v)} a={a} b={b} gd={gd} grado={grado} />{fig && <Figura key={fig} id={fig} {...e} />}</>; }} panel={panel} />;
}
