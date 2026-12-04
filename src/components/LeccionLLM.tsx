import { useEffect, useState, type ReactNode } from 'react';
import Escenario, { caja, type Caja, type Escena, type Paso } from './Escenario';
import Quiz from './Quiz';
import Figura from './FigurasLLM';
import datos from '../data/llm.json';
import { temperatura as reto, quizVerdad } from '../retos/llm';
import { marcar } from '../lib/progreso';
import './LeccionLLM.css';

// Todo sale de Qwen 2.5 (1.500 millones de parámetros, 28 capas), ejecutado una vez y guardado.
// `d` es una escena animada de este archivo; `fig`, un gráfico de FigurasLLM.
type Pagina = Paso & { d?: number; fig?: string };
const pasos: Pagina[] = [
  { d: 1, cap: 'Predecir', corto: 'La apuesta', titulo: '¿Qué palabra falta?', texto: ['Elige la que te parezca más natural.', 'Para acertar has usado muchas cosas a la vez: gramática, sentido común y lo que sabes del verano. Un **LLM** (modelo de lenguaje grande) hace esta misma apuesta, y para acertar también ha tenido que aprender todo eso.'], idea: 'Un LLM predice lo que viene después. Todo lo demás sale de repetirlo.' },
  { fig: 'Tareas', corto: 'Por qué basta', titulo: 'Predecir da para mucho', texto: ['Parece poca cosa, pero casi cualquier tarea se puede escribir como un texto a medias.', 'Si le das una pregunta y la palabra «Respuesta:», lo más probable que venga después es la respuesta. Si le das una función sin terminar, lo más probable es el código que falta.', 'Nadie programó al modelo para traducir. Traduce porque en los textos que leyó, detrás de «en inglés se dice», solía haber una traducción.'], fijo: true, quiz: { id: 'llm-cap-1', pregunta: '¿Por qué un LLM sabe traducir?', opciones: ['Lleva un diccionario dentro', 'Ha visto muchos textos con traducciones', 'Consulta un traductor'], correcta: 1, porque: 'Continúa el texto como lo hacían los ejemplos que leyó.' } },
  { d: 2, cap: 'Tokens', corto: 'Los trozos', titulo: 'Lee trozos, no palabras', texto: ['El modelo no ve letras ni palabras. Parte la frase en **tokens** y cambia cada uno por su número en una lista fija, su vocabulario.', '«Verano» ocupa dos: «ver» y «ano». El espacio va pegado al principio del token, por eso hay huecos dentro de las fichas.', 'De aquí sale un fallo famoso: a un LLM le cuesta contar las letras de una palabra porque no las ve.'], ejemplo: 'para el modelo, el «ver» de «en verano» es la misma pieza que el de «quiero ver una película». El contexto las distingue después.' },
  { fig: 'Tamanos', corto: 'Por qué trozos', titulo: '¿Por qué no palabras enteras?', texto: ['**Con letras**, el vocabulario es mínimo, pero las frases se hacen larguísimas y cada letra dice muy poco.', '**Con palabras**, las frases son cortas, pero nunca acabas la lista: hay plurales, verbos, nombres, erratas y palabras nuevas cada día.', '**Con tokens** tienes lo mejor de las dos. Lo frecuente va entero y lo raro se construye por piezas, así que ninguna palabra queda fuera.'], fijo: true },
  { fig: 'Bpe', corto: 'Cómo se crean', titulo: 'Los tokens se descubren', texto: ['Nadie escribe la lista de tokens a mano. Se empieza con letras sueltas y se repite una regla: **unir el par que más aparece**.', 'Pruébalo con estas cinco palabras. En tres pasos aparece «cant», la raíz que comparten cantar y canto, sin que nadie le haya enseñado gramática.', 'Este método se llama BPE. Un modelo real hace lo mismo con una cantidad enorme de texto y llega a unas 150.000 uniones.'], fijo: true, quiz: { id: 'llm-cap-2', pregunta: '¿Qué pasa con una palabra que el modelo nunca ha visto?', opciones: ['Da un error', 'La ignora', 'La construye con trozos más pequeños'], correcta: 2, porque: 'Con piezas pequeñas se puede escribir cualquier palabra.' } },
  { d: 3, cap: 'Significado', corto: 'Listas de números', titulo: 'Cada token es una lista', texto: ['El número de un token es solo su matrícula. No dice nada de lo que significa.', 'Por eso cada token tiene además una lista de 1.536 números, su **embedding**. Aquí ves los 10 primeros. Ningún número suelto significa «calor» o «plural»: el significado está repartido entre todos.'], idea: 'El modelo ajustó estos números leyendo. Nadie los escribió a mano.', ejemplo: '«perro» y «gato» tendrán listas parecidas, porque aparecen en frases parecidas: se les da de comer, duermen y van al veterinario.' },
  { fig: 'Coseno', corto: 'Medir parecidos', titulo: 'Parecerse es apuntar igual', texto: ['Una lista de números se puede dibujar como una flecha. Con dos números cabe en un papel; con 1.536 no, pero las cuentas son las mismas.', 'Dos palabras que se usan de forma parecida tienen flechas que apuntan hacia el mismo lado. Para medirlo se usa el **coseno** del ángulo: vale 1 si apuntan igual, 0 si no tienen relación y -1 si van en sentidos opuestos.', 'Mueve el ángulo. Guarda esta idea, porque la atención funciona comparando flechas.'], fijo: true },
  { fig: 'Orden', corto: 'El orden', titulo: 'El orden cambia la historia', texto: ['Estas dos frases usan exactamente las mismas palabras y cuentan cosas muy distintas.', 'Si el modelo solo tuviera las listas de números, las vería iguales. Necesita saber también en qué lugar va cada token.', 'Muchos modelos actuales lo resuelven girando las flechas un poco más en cada posición. Así, al compararlas, el giro delata a qué distancia están.'], fijo: true, quiz: { id: 'llm-cap-3', pregunta: 'Dos palabras tienen un coseno de 0,9. ¿Qué significa?', opciones: ['Se usan de forma muy parecida', 'Se escriben casi igual', 'Aparecen siempre juntas'], correcta: 0, porque: 'El coseno compara hacia dónde apuntan sus listas, y eso depende de cómo se usan.' } },
  { d: 4, cap: 'Atención', corto: 'Mirar atrás', titulo: 'Mira hacia atrás', texto: ['Para decidir qué va después de «la», el modelo necesita el resto de la frase. La **atención** es el mecanismo que le permite consultarla.', 'Cada línea indica cuánto se fija «la» en otro token. En este caso real, el 74 % va a «ano», el final de «verano».', 'En las próximas páginas vas a hacer tú la cuenta, con números más pequeños y el mismo método.'], ejemplo: 'en «Marta llamó a su hermana porque estaba preocupada», para saber quién está preocupada hay que mirar las palabras anteriores.' },
  { fig: 'Qkv', corto: 'Tres papeles', titulo: 'Pregunta, etiqueta y contenido', texto: ['Piensa en una biblioteca. Tú llegas con una **pregunta**, cada libro tiene una **etiqueta** en el lomo y dentro está el **contenido**. Comparas tu pregunta con las etiquetas y lees los libros que encajan.', 'Cada token hace los tres papeles a la vez. A partir de su lista, el modelo calcula otras tres: una para preguntar, otra para que lo encuentren y otra con lo que aporta.', 'En inglés se llaman query, key y value, y verás sus iniciales en todas partes: Q, K y V.'], fijo: true },
  { fig: 'Puntos', corto: 'Los puntos', titulo: 'Comparar es multiplicar', texto: ['Para saber si una etiqueta encaja con la pregunta, se multiplican sus números por parejas y se suman los resultados.', 'Con la pregunta [2, 1] y la etiqueta [2, 1] salen 2×2 + 1×1 = **5 puntos**. Cuanto más apuntan hacia el mismo lado, más puntos.', 'Cambia la pregunta y verás que gana otro token. Estas listas tienen dos números inventados para que puedas seguir la cuenta; el modelo real usa 128.'], fijo: true },
  { fig: 'Softmax', corto: 'Los porcentajes', titulo: 'De puntos a porcentajes', texto: ['Los puntos no sirven para repartir: pueden ser enormes o negativos, y no suman 100.', 'La función **softmax** lo arregla en dos pasos. Primero eleva el número e (2,718…) a los puntos, así todo queda positivo. Después divide cada resultado entre la suma de todos.', 'Al elevar, las diferencias se agrandan. Con 5 puntos, «verano» no se lleva un poco más que «ir», que tiene 3: se lleva siete veces más.'], fijo: true },
  { fig: 'Mezcla', corto: 'La mezcla', titulo: 'Se lleva una mezcla', texto: ['Con los porcentajes listos, «la» recoge el contenido de los demás: mucho de «verano» y casi nada del resto.', 'Cada lista se multiplica por su porcentaje y se suman todas. El resultado se parece mucho al contenido de «verano», con unas gotas de los otros.', 'A partir de aquí, la ficha de «la» ya no significa solo «la». Lleva dentro que la frase habla del verano.'], idea: 'La atención mueve información de unos tokens a otros.', fijo: true },
  { fig: 'Formula', corto: 'La fórmula', titulo: 'Ya sabes leer esta fórmula', texto: ['Es la ecuación más famosa de la IA actual. Viene de un artículo de 2017 titulado «Attention Is All You Need».', 'Impresiona, pero son los pasos que acabas de dar, en el mismo orden: comparar, reducir, repartir y mezclar.', 'Lo único nuevo es la raíz. Al sumar muchas multiplicaciones salen números grandes, y softmax le daría casi el 100 % a un solo token. Dividir lo evita.'], fijo: true },
  { fig: 'Mascara', corto: 'Sin trampas', titulo: 'No puede mirar el futuro', texto: ['Cada fila es una palabra y las casillas verdes son las que puede consultar. Siempre son ella misma y las anteriores.', 'Es una regla del entrenamiento. El modelo aprende adivinando la palabra siguiente, y si pudiera verla, copiaría en lugar de aprender.', 'Para conseguirlo, los puntos de las palabras prohibidas se cambian por menos infinito, y softmax les da un 0 %.'], fijo: true },
  { fig: 'Cabezas', corto: 'Las cabezas', titulo: '336 miradas a la vez', texto: ['Una sola mirada se queda corta. En una frase importa quién hace la acción, cuándo ocurre o a qué se refiere un «lo».', 'Por eso la atención se repite muchas veces en paralelo. Cada repetición es una **cabeza**, con sus propias preguntas y etiquetas.', 'Nadie reparte las tareas. Al estudiarlas se han visto cabezas que siguen la gramática y otras que buscan palabras repetidas, pero muchas aún no se entienden.'], fijo: true, ejemplo: 'en «las niñas que vinieron ayer cantan», una cabeza puede unir «cantan» con «niñas», aunque estén separadas.', quiz: { id: 'llm-cap-4', pregunta: '¿Qué decide cuánto se fija un token en otro?', opciones: ['Lo cerca que están', 'Lo bien que encajan pregunta y etiqueta', 'El orden alfabético'], correcta: 1, porque: 'Se multiplican sus números y el resultado se reparte con softmax.' } },
  { d: 5, corto: 'El contexto', titulo: 'Cambia el principio', texto: ['Ahora júntalo todo. El final de la frase es siempre el mismo; cambia cómo empieza y mira la apuesta.', 'Con «En verano», la playa arrasa. Con «Los domingos» la duda crece y aparece la biblioteca. La palabra «la» es idéntica, pero la información que ha recogido no.'], fijo: true, ejemplo: '«banco» significa una cosa en «me senté en el banco» y otra en «saqué dinero del banco». Solo cambian sus vecinas.' },
  { fig: 'Capa', cap: 'Capas', corto: 'Una por dentro', titulo: 'Qué hay dentro de una capa', texto: ['Una **capa** tiene dos partes. La atención recoge datos de otros tokens. Después, una **red neuronal** procesa cada token por separado; se cree que ahí se guarda buena parte de lo que el modelo sabe.', 'Fíjate en los caminos que rodean cada bloque. El token original no se sustituye: se le **suma** lo nuevo.', 'Es como pasar un documento por varios revisores que solo añaden notas. Nada se pierde, aunque pase por decenas de manos.'], fijo: true },
  { fig: 'Neurona', corto: 'Una neurona', titulo: 'Qué hace una neurona', texto: ['Una neurona artificial es una cuenta corta. Recibe varios números, multiplica cada uno por su **peso** y los suma.', 'Si el total no supera un listón, devuelve cero. Si lo supera, avisa con más o menos fuerza. Mueve las entradas y busca cuándo se activa.', 'Una sola decide poco. Este modelo tiene 8.960 por capa, y juntas detectan patrones muy finos. Los nombres de este ejemplo los hemos puesto nosotros: en un modelo real casi nunca están tan claros, y el corte es más suave.'], idea: 'Aprender consiste en encontrar los pesos adecuados.', fijo: true },
  { fig: 'Parametros', corto: 'El tamaño', titulo: 'De qué está hecho', texto: ['Cuando lees que un modelo tiene 1.500 millones de **parámetros**, se habla de esto: todos los pesos que ha aprendido.', 'El reparto sorprende. La atención es la parte famosa, pero ocupa un 10 %. La mayoría está en las redes neuronales.', 'Más parámetros permiten captar más detalles, pero también piden más memoria, más datos y más electricidad. Un modelo pequeño bien entrenado puede ganar a uno mayor en una tarea concreta.'], fijo: true },
  { d: 6, corto: 'Subir capas', titulo: 'La idea se forma por capas', texto: ['La frase atraviesa 28 capas. En cada una se puede mirar qué palabra diría ya el modelo.', 'Busca la primera capa que piensa en la playa con seguridad.'], fijo: true },
  { fig: 'Lente', corto: 'El recorrido', titulo: 'El camino de una idea', texto: ['Este es el recorrido completo. Durante más de 20 capas no hay nada claro. De pronto, «beach» sube hasta el 94 %.', 'Después le gana «sea», y solo en las dos últimas capas aparece «playa».', 'Una explicación posible es que las capas centrales trabajan con conceptos, y como leyó mucho inglés, el más cercano tiene nombre inglés. Las últimas lo pasan al idioma de la frase.'], fijo: true, quiz: { id: 'llm-cap-5', pregunta: '¿Qué ocurre con un token al pasar por una capa?', opciones: ['Se sustituye por otro', 'Se borra', 'Se le suma información'], correcta: 2, porque: 'Lo anterior se conserva y se le añade lo nuevo.' } },
  { fig: 'Perdida', cap: 'Aprender', corto: 'El error', titulo: 'Equivocarse tiene un precio', texto: ['Al principio, todos los números del modelo son aleatorios y solo dice disparates. Para mejorar necesita una nota.', 'Se le da un texto real, se tapa la palabra siguiente y se mira **qué probabilidad le dio a la correcta**. Si le dio un 90 %, el error es casi cero. Si le dio un 1 %, es enorme.', 'La curva castiga sobre todo estar seguro y equivocarse. Por eso aprende también a dudar.'], fijo: true, ejemplo: 'si dio un 50 % a la palabra correcta, el error es 0,69. Si le dio un 5 %, sube a 3.' },
  { fig: 'Ajuste', corto: 'Corregir', titulo: 'Millones de correcciones', texto: ['Conocido el error, se calcula hacia dónde mover cada número del modelo para que baje un poco. Es el **descenso de gradiente**, que tiene su propia explicación en la lección Cómo aprende una máquina.', 'Pulsa varias veces: «playa» sube y las demás bajan. Cuando ya acierta casi siempre, apenas cambia, porque queda poco que corregir.', 'Aquí se ajustan cuatro números. En este modelo son 1.500 millones, y se corrigen una y otra vez con textos distintos.'], fijo: true },
  { fig: 'Fases', corto: 'Conversar', titulo: 'De completar a conversar', texto: ['Un modelo que solo ha leído no responde: continúa. Si le haces una pregunta, puede seguir con más preguntas, como en un examen.', 'Para convertirlo en asistente se le enseñan conversaciones bien hechas y después se premian las respuestas que la gente prefiere.', 'Por eso dos asistentes pueden tener un carácter tan distinto aunque hayan leído casi lo mismo.'], fijo: true, quiz: { id: 'llm-cap-6', pregunta: '¿Por qué un modelo recién entrenado no responde preguntas?', opciones: ['Porque solo continúa textos', 'Porque no entiende el idioma', 'Porque le falta memoria'], correcta: 0, porque: 'Para conversar necesita una segunda fase con conversaciones de ejemplo.' } },
  { d: 7, cap: 'Escribir', corto: 'La temperatura', titulo: 'No siempre elige la primera', texto: ['El modelo termina con una probabilidad para cada token de su vocabulario, y después se sortea uno.', 'La **temperatura** divide los puntos antes de softmax. Si es baja, las diferencias se agrandan y casi siempre gana la favorita. Si es alta, se igualan y las demás tienen opciones.', 'Baja para extraer datos; más alta para buscar ideas.'], fijo: true, ejemplo: 'para sacar la fecha de una factura, temperatura 0. Para inventar nombres de una cafetería, 1 o más.' },
  { fig: 'TopP', corto: 'Recortar', titulo: 'Descartar lo absurdo', texto: ['Hay miles de tokens con una probabilidad minúscula. Juntos suman bastante, y de vez en cuando tocaría uno sin sentido.', 'La solución es ordenar las opciones, ir sumando y **quedarse solo con las primeras** hasta llegar a un porcentaje. Se llama top-p.', 'Cuando el modelo está seguro entran una o dos palabras. Cuando duda, entran muchas más.'], fijo: true, quiz: { id: 'llm-cap-7', pregunta: 'Quieres respuestas casi iguales cada vez. ¿Qué haces?', opciones: ['Subir la temperatura', 'Bajar la temperatura', 'Escribir en mayúsculas'], correcta: 1, porque: 'Con temperatura baja casi siempre gana la opción favorita.' } },
  { d: 8, corto: 'Repetir', titulo: 'Repetir hasta el punto', texto: ['Elige un token, lo añade a la frase y vuelve a empezar con la frase más larga. Por eso ves aparecer las respuestas poco a poco.', 'No puede borrar. Si empieza mal, tiene que seguir desde ahí.', 'Consigue un final que no empiece por «playa».'], fijo: true },
  { fig: 'Ejemplos', cap: 'Usarlo bien', corto: 'Dar ejemplos', titulo: 'Enseñar sin entrenar', texto: ['El modelo continúa el texto que recibe, así que ese texto manda. Si le das una instrucción vaga, hay muchas continuaciones razonables.', 'Al añadir un par de ejemplos, el patrón queda claro: una opinión, una flecha y una sola palabra. Se llama **few-shot**.', 'No ha aprendido nada para siempre. En la siguiente conversación tendrás que volver a enseñárselos.'], idea: 'Si quieres un formato concreto, enséñalo en lugar de describirlo.', fijo: true },
  { fig: 'Razonar', corto: 'Pensar por pasos', titulo: 'Escribir le ayuda a pensar', texto: ['Para responder de golpe, el modelo tiene que acertar en un solo token. Si el problema tiene varios pasos, es fácil que diga lo que «suena» bien.', 'Cuando escribe los pasos, cada uno pasa a formar parte del texto y sirve de apoyo para el siguiente. Es como usar papel para hacer una división.', 'Los modelos que «razonan» se entrenan para hacerlo antes de contestar. Suelen acertar más en problemas difíciles, a cambio de tardar y costar más.'], fijo: true },
  { fig: 'Herramientas', corto: 'Usar herramientas', titulo: 'Pedir ayuda a un programa', texto: ['Un LLM no sabe qué tiempo hace ni consulta tu calendario. Solo escribe texto.', 'El truco es enseñarle a escribir una petición con un formato fijo. Tu programa la detecta, la ejecuta y le devuelve el resultado como más texto.', 'Un **agente** repite este ciclo varias veces: decide, usa una herramienta, mira el resultado y vuelve a decidir.'], idea: 'El modelo propone. Tu programa es quien actúa, y quien debe poner los límites.', fijo: true },
  { fig: 'Opciones', corto: 'Qué elegir', titulo: 'No todo se arregla entrenando', texto: ['Adaptar un modelo a tu caso se puede hacer de varias formas, de la más barata a la más cara.', 'El error más habitual es empezar por la última. Entrenar parece lo serio, pero unas buenas instrucciones resuelven muchos casos en una tarde.', 'Se pueden combinar: instrucciones claras, documentos buscados con RAG y alguna herramienta.'], fijo: true },
  { fig: 'Tiempo', corto: 'La velocidad', titulo: 'Por qué tarda lo que tarda', texto: ['Leer y escribir van a ritmos muy distintos. El texto que le das se procesa de golpe; la respuesta sale token a token.', 'Por eso una respuesta larga se nota más que una pregunta larga. Pedir brevedad es la forma más fácil de ir más rápido.', 'Para no repetir trabajo, el modelo guarda lo que ya calculó de los tokens anteriores. Se llama **caché KV**, por las K y V que viste en la atención.'], fijo: true },
  { fig: 'Cuantizar', corto: 'Hacerlo pequeño', titulo: 'Redondear para que quepa', texto: ['Cada parámetro es un número con decimales. Si lo guardas con menos precisión, el modelo entero ocupa menos. Se llama **cuantizar**.', 'Con 4 bits ocupa la cuarta parte que con 16 y cabe en muchos portátiles.', 'Los números cambian un poco, como ves en la tabla. Con 8 bits apenas suele notarse; con 4 puede perder algo de calidad. Conviene medirlo en tu tarea.'], fijo: true, quiz: { id: 'llm-cap-8', pregunta: 'Necesitas que responda con los precios de hoy. ¿Qué usas?', opciones: ['Entrenarlo de nuevo cada día', 'Más temperatura', 'Una herramienta que los consulte'], correcta: 2, porque: 'Los datos que cambian se consultan en el momento.' } },
  { d: 9, cap: 'Límites', corto: 'Inventar', titulo: 'Suena bien y es falso', texto: ['La capital de Canadá es Ottawa. Este modelo le da más probabilidad a Toronto.', 'Cuando un modelo se inventa algo se dice que **alucina**. Por dentro no ocurre nada raro: es el mismo proceso que cuando acierta.'], ejemplo: 'puede citar un libro con título, autor y año perfectos que nunca se escribió. Cada pieza es probable; el conjunto es falso.' },
  { fig: 'Memoria', corto: 'Olvidar', titulo: 'Solo recuerda lo que cabe', texto: ['El modelo no guarda recuerdos de tu charla. En cada respuesta vuelve a leer la conversación desde el principio.', 'Pero tiene un máximo de tokens que puede leer de una vez, su **ventana de contexto**. Lo que queda fuera no existe para él.', 'Ampliarla cuesta: como cada token consulta a todos los anteriores, con el doble de texto hay unas cuatro veces más comparaciones.'], fijo: true },
  { fig: 'Glosario', corto: 'Glosario', titulo: 'Las palabras clave', texto: ['Los doce términos que más vas a encontrar al leer sobre LLM. Pulsa uno para ver qué significa.', 'Si alguno no te suena, vuelve a su capítulo.'], fijo: true },
  { corto: 'Código', titulo: 'Prográmalo tú', texto: ['Softmax ha salido dos veces: para repartir la atención y para elegir palabra. Escríbela tú, con temperatura incluida.', 'Al pulsar Comprobar se carga Python en tu navegador.'], fijo: true },
];
const dibujo = (n: number) => (n ? pasos[n - 1].d ?? -1 : 0);

type Barra = { texto: string; resto?: string; p: number; tono?: string };
type Nodo = [string, number, Nodo[]?];
const pct = (p: number) => (p >= 0.995 ? '> 99 %' : p < 0.01 ? '< 1 %' : `${Math.round(p * 100)} %`);
const [verano] = datos.frases;

function calentar(nodos: { l: number }[], t: number) {
  const pesos = nodos.map((n) => Math.exp(n.l / t)), total = pesos.reduce((a, b) => a + b, 0);
  return pesos.map((p) => p / total);
}

interface Estado { eleccion: string; frase: number; capa: number; temp: number; hecho: string[]; opciones: Nodo[]; elegido: number; cerebro?: ReactNode }

function Dibujo({ v, fin, c, W, H, eleccion, frase, capa, temp, hecho, opciones, elegido, cerebro }: Escena & Estado) {
  const f = v === 5 ? datos.frases[frase] : verano;
  const fila = v >= 1 && v <= 5 && v !== 3;

  // Fila de tokens: letra monoespaciada, así que su ancho se puede calcular.
  const hueco = v === 1 ? 6 : 0, letras = f.tokens.join('').length + hueco;
  const pad = v === 1 ? 0 : c ? 2 : 8, gap = v === 1 ? 0 : c ? 4 : 8;
  const cuerpo = Math.min(c ? 20 : 40, (W - 12 - f.tokens.length * (2 * pad + gap)) / letras / 0.6);
  const alto = cuerpo * 1.7, ancho = letras * cuerpo * 0.6 + f.tokens.length * (2 * pad + gap) - gap;
  const yFila = v === 1 ? (c ? 70 : H * 0.2) : v === 5 ? (c ? 92 : H * 0.3) : v === 4 ? H * 0.62 : H * 0.42;
  let x = (W - ancho) / 2;
  const sitios = f.tokens.map((t) => { const w = t.length * cuerpo * 0.6 + 2 * pad, s = { x, w }; x += w + gap; return s; });

  function token(i: number): Caja {
    if (i >= f.tokens.length || !(fila || v === 3)) return { x: W / 2, y: yFila, w: 40, h: alto, op: 0 };
    if (v === 3) { const g = c ? 4 : 10, w = (W - 12 - 7 * g) / 8; return { x: 6 + i * (w + g), y: c ? 30 : H * 0.14, w, h: c ? 350 : H * 0.72, modo: 'columna' }; }
    return { x: sitios[i].x, y: yFila, w: sitios[i].w, h: alto, modo: v === 1 ? '' : 'ficha' };
  }
  const atencion = v === 4 || v === 5;
  const ultimo = sitios[sitios.length - 1], x1 = ultimo.x + ultimo.w / 2;

  // Barras de probabilidad
  let barras: Barra[] = [], tope = 1;
  if (v === 5) barras = f.prob.map(([t, r, p]) => ({ texto: String(t), resto: String(r), p: Number(p) }));
  if (v === 7) { const ps = calentar(verano.prob.map((q) => ({ l: Math.log(Number(q[2])) })), temp); barras = verano.prob.map(([t, r], i) => ({ texto: String(t), resto: String(r), p: ps[i] })); }
  if (v === 8) { const ps = calentar(opciones.map((n) => ({ l: n[1] })), temp); barras = opciones.slice(0, 6).map((n, i) => ({ texto: n[0].trim(), p: ps[i], tono: i === elegido ? 'elegida' : '' })); }
  if (v === 9) { tope = 0.2; barras = datos.capital.map(([t, r, p]) => ({ texto: String(t), resto: String(r), p: fin ? Number(p) : 0, tono: t === 'Toronto' ? 'mal' : t === 'Ottawa' ? 'bien' : '' })); }
  const zona = v === 5 ? (c ? { y: 158, h: 254 } : { y: H * 0.3 + 120, h: H * 0.7 - 130 }) : v === 8 ? (c ? { y: 190, h: 222 } : { y: H * 0.44, h: H * 0.54 }) : v === 9 ? (c ? { y: 110, h: 290 } : { y: H * 0.26, h: H * 0.68 }) : (c ? { y: 60, h: 340 } : { y: H * 0.18, h: H * 0.74 });
  const paso = zona.h / 6, m = c ? 6 : 40;

  const apuesta = datos.capas[capa];
  const hl = (H - (c ? 16 : 40)) / 28;

  return (
    <>
      <svg className="arcos" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
        {atencion && sitios.slice(0, -1).map((s, i) => { const x0 = s.x + s.w / 2, a = f.atencion[i], alza = Math.min(yFila - 12, (x1 - x0) * 0.62);
          return <path key={`${v}${frase}${i}`} pathLength={1} d={`M${x1} ${yFila - 4}C${x1} ${yFila - alza * 1.25} ${x0} ${yFila - alza * 1.25} ${x0} ${yFila - 4}`} strokeWidth={Math.max(1, a * (c ? 12 : 24))} opacity={a > 0.1 ? 0.95 : 0.3} />; })}
      </svg>

      {Array.from({ length: 9 }, (_, i) => { const t = f.tokens[i] ?? '', b = token(i), a = f.atencion[i] ?? 0; return (
        <div key={i} className={`token t${i % 4} ${b.modo ?? ''}${atencion && a > 0.3 ? ' mirado' : ''}`} style={{ ...caja(b, v <= 3 ? i : 0), fontSize: v === 3 ? (c ? 12 : 21) : cuerpo }}>
          <span>{v === 3 ? t.trim() : t}</span>
          {v === 2 && <small>{datos.ids[i]}</small>}
          {atencion && <small>{a >= 0.05 ? pct(a) : ''}</small>}
          <svg viewBox="0 0 100 200" preserveAspectRatio="none" aria-hidden="true">{(datos.vec[i] ?? []).map((n, j) => <rect key={j} y={j * 20 + 4} height={12} x={n > 0 ? 50 : 50 + n * 1050} width={Math.max(2, Math.abs(n) * 1050)} />)}</svg>
        </div>); })}
      <div className={`hueco${fin ? ' lleno' : ''}`} style={{ ...caja({ x: x + (c ? 8 : 16), y: yFila, w: 5 * cuerpo * 0.6 + (c ? 4 : 10), h: alto, op: v === 1 ? 1 : 0 }), fontSize: cuerpo }}>{fin ? 'playa' : ''}</div>
      <div className="ia" style={caja(c ? { x: 120, y: 240, w: 190, h: 150, op: v === 1 ? 1 : 0 } : { x: 110, y: H * 0.5, w: 270, h: 210, op: v === 1 ? 1 : 0 })}>{cerebro}</div>
      <div className="dice" style={caja(c ? { x: 60, y: 138, w: 290, h: 74, op: v === 1 && fin ? 1 : 0 } : { x: 420, y: H * 0.5 + 40, w: 350, h: 120, op: v === 1 && fin ? 1 : 0 })}><b>Playa, con un 90 %</b>{eleccion && (eleccion === 'playa' ? 'Habéis pensado lo mismo.' : `Tú has dicho «${eleccion}».`)}</div>

      <div className="capas" style={caja({ x: c ? 8 : 50, y: c ? 8 : 20, w: c ? 130 : 300, h: H - (c ? 16 : 40), op: v === 6 ? 1 : 0 })}>
        {Array.from({ length: 28 }, (_, i) => 28 - i).map((n) => <i key={n} className={n === capa ? 'aqui' : n < capa ? 'pasada' : ''} style={{ height: hl - (c ? 3 : 5) }} />)}
      </div>
      <div className="piensa" style={caja(c ? { x: 156, y: 90, w: 236, h: 230, op: v === 6 ? 1 : 0 } : { x: 400, y: H / 2 - 160, w: 430, h: 320, op: v === 6 ? 1 : 0 })}>
        <span>Capa {capa}</span><strong>{apuesta[0][0]}</strong><b>{pct(Number(apuesta[0][1]))}</b>
        <span>Después, «{apuesta[1][0]}» y «{apuesta[2][0]}»</span>
      </div>

      <p className="frase" style={caja(v === 8 ? { x: m, y: c ? 8 : 24, w: W - 2 * m, h: c ? 168 : H * 0.36 } : { x: m, y: c ? 8 : 24, w: W - 2 * m, h: c ? 82 : H * 0.18, op: v === 9 || v === 7 ? 1 : 0 })}>
        {v === 9 ? 'La capital de Canadá es la ciudad de…' : v === 8 ? <span>En verano me gusta ir a la{hecho.map((t, i) => <mark key={i}>{t}</mark>)}</span> : 'En verano me gusta ir a la…'}
      </p>
      {Array.from({ length: 6 }, (_, i) => { const b = barras[i]; return (
        <div key={i} className={`prob ${b?.tono ?? ''}`} style={caja({ x: m, y: zona.y + (v === 7 && !c ? 30 : 0) + i * paso, w: W - 2 * m, h: paso - (c ? 6 : 10), op: b ? 1 : 0 })}>
          <span>{b?.texto}{b?.resto && <em>{b.resto}</em>}</span><div><i style={{ width: `${Math.min(1, (b?.p ?? 0) / tope) * 100}%` }} /></div><b>{b ? pct(b.p) : ''}</b>
        </div>); })}
    </>
  );
}

interface Props { cerebro?: ReactNode; ampliar: { nombre: string; url: string; desc: string }[] }

export default function LeccionLLM({ cerebro, ampliar }: Props) {
  const [eleccion, setEleccion] = useState('');
  const [frase, setFrase] = useState(0);
  const [capa, setCapa] = useState(1);
  const [temp, setTemp] = useState(1);
  const [arbol, setArbol] = useState<Nodo[]>([]);
  const [hecho, setHecho] = useState<string[]>([]);
  const [opciones, setOpciones] = useState<Nodo[]>([]);
  const [elegido, setElegido] = useState(-1);
  const [escribe, setEscribe] = useState(false);

  useEffect(() => { import('../data/llm-arbol.json').then((m) => { const a = m.default as unknown as Nodo[]; setArbol(a); setOpciones(a); }); }, []);

  // Un token cada vez: sortear, añadir y volver a mirar las opciones.
  useEffect(() => {
    if (!escribe) return;
    const t = setTimeout(() => {
      if (elegido < 0) {
        const ps = calentar(opciones.map((n) => ({ l: n[1] })), temp);
        let r = Math.random(), i = 0;
        while (i < ps.length - 1 && (r -= ps[i]) > 0) i++;
        setElegido(i);
        return;
      }
      const n = opciones[elegido];
      setHecho((h) => [...h, n[0]]);
      setElegido(-1);
      setOpciones(n[2] ?? []);
      if (!n[2]) setEscribe(false);
    }, elegido < 0 ? 350 : 450);
    return () => clearTimeout(t);
  }, [escribe, elegido, opciones]);

  const acabado = hecho.at(-1) === '.';
  const otro = acabado && hecho[0].trim() !== 'playa';
  useEffect(() => { if (otro) marcar('llm-final'); }, [otro]);
  const limpiar = () => { setHecho([]); setOpciones(arbol); setElegido(-1); setEscribe(false); };

  const control = <label><span>Temperatura <b>{temp.toFixed(1).replace('.', ',')}</b></span><input type="range" min={0.2} max={2.4} step={0.1} value={temp} onChange={(e) => setTemp(+e.target.value)} /></label>;
  const panel = (e: Escena) => (
    <>
      {dibujo(e.paso) === 1 && <div className="esc-controles"><div className="fila">{['playa', 'montaña', 'biblioteca'].map((o) => <button key={o} type="button" className="chip" aria-pressed={eleccion === o} onClick={() => { setEleccion(o); e.desenlace(); }}>{o}</button>)}</div></div>}
      {dibujo(e.paso) === 5 && <div className="esc-controles"><div className="fila">{datos.frases.map((f, i) => <button key={f.inicio} type="button" className="chip" aria-pressed={frase === i} onClick={() => setFrase(i)}>{f.inicio}</button>)}</div></div>}
      {dibujo(e.paso) === 6 && <div className="esc-controles">
        <label><span>Capa <b>{capa}</b></span><input type="range" min={1} max={28} value={capa} onChange={(ev) => { const n = +ev.target.value; setCapa(n); if (n === 23) marcar('llm-capa'); }} /></label>
        <p role="status" className={capa >= 23 ? 'esc-idea bien' : ''}>{capa < 12 ? 'Aquí todavía no hay nada que se entienda.' : capa < 23 ? 'Va acercándose: lugares, salir de casa…' : capa === 23 ? 'Es esta. Ya lo tiene claro, pero en inglés: «beach».' : capa < 27 ? 'Sigue pensando en el mar, todavía en inglés.' : 'Solo al final lo pasa al español.'}</p>
      </div>}
      {dibujo(e.paso) === 7 && <><div className="esc-controles">{control}</div><p className="suave">Aquí compiten solo las seis palabras más probables.</p></>}
      {dibujo(e.paso) === 8 && <div className="esc-controles">
        {control}
        <button type="button" className="boton" disabled={escribe || !arbol.length} onClick={() => { limpiar(); setEscribe(true); }}>{escribe ? 'Escribiendo…' : hecho.length ? 'Escribir otro final' : 'Escribir el final'}</button>
        <p role="status" className={otro ? 'esc-idea bien' : ''}>{otro ? 'Conseguido. Con otro sorteo, otra historia.' : acabado ? 'Ha vuelto a ganar la playa. Prueba con más temperatura.' : ''}</p>
      </div>}
      {dibujo(e.paso) === 9 && <><Quiz q={quizVerdad} /><p>Por eso conviene darle documentos fiables. Es lo que hace un <a href="/lecciones/rag">RAG</a>.</p></>}
      {e.paso === pasos.length && <p className="suave">Los datos de esta lección son reales, de Qwen 2.5 con 1.500 millones de parámetros.</p>}
    </>
  );

  return <Escenario pasos={pasos} movil={{ w: 400, h: 420 }} esperas={[1]} reto={reto} ampliar={ampliar}
    alEntrar={(n) => { const d = dibujo(n); if (d === 1) setEleccion(''); if (d === 6) setCapa(1); if (d === 8) limpiar(); }}
    escena={(e) => { const fig = pasos[e.v - 1]?.fig; return <><Dibujo {...e} v={dibujo(e.v)} {...{ eleccion, frase, capa, temp, hecho, opciones, elegido, cerebro }} />{fig && <Figura key={fig} id={fig} {...e} />}</>; }} panel={panel} />;
}
