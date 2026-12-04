// Examen de búsqueda de la lección de RAG: 19 preguntas con respuesta conocida sobre tres textos.
// Compara la búsqueda por palabras (BM25, se calcula aquí) con dos modelos de embeddings.
//   node scripts/rag-examen.mjs   →   src/data/rag-examen.json
//
// `minilm` y `e5` son el puesto en el que cada modelo colocó la frase correcta. Se midieron una vez en Chrome con
// transformers.js 4.3.2 (q8): paraphrase-multilingual-MiniLM-L12-v2 y multilingual-e5-small.
import { writeFileSync } from 'node:fs';

const textos = {
  contrato: ['El contrato tiene una duración de un año y se prorroga automáticamente hasta un máximo de cinco.', 'La renta mensual es de 850 euros y se paga dentro de los siete primeros días de cada mes.', 'El inquilino entrega una fianza de 850 euros, que se devolverá en el plazo de un mes desde la entrega de las llaves.', 'El inquilino puede marcharse a partir del sexto mes si avisa con 30 días de antelación.', 'Los gastos de comunidad y el impuesto de bienes inmuebles corren a cargo del propietario.', 'El agua, la luz, el gas e internet los paga el inquilino.', 'Las pequeñas reparaciones por el uso diario corresponden al inquilino; las averías de la caldera, al propietario.', 'No se permiten obras sin el permiso escrito del propietario.', 'Se admite un gato o un perro pequeño, siempre que no cause molestias a los vecinos.', 'Está prohibido subarrendar la vivienda o alquilarla a turistas.'],
  apuntes: ['La fotosíntesis transforma la luz del sol en energía química que la planta puede usar.', 'Ocurre en los cloroplastos, que contienen la clorofila y dan a las hojas su color verde.', 'La planta absorbe dióxido de carbono por los estomas de las hojas.', 'Las raíces toman el agua y las sales minerales del suelo.', 'Como resultado se libera oxígeno a la atmósfera.', 'La fase luminosa necesita luz y produce ATP.', 'La fase oscura, o ciclo de Calvin, fabrica glucosa a partir del dióxido de carbono.', 'Con poca luz o mucho frío, el proceso se vuelve más lento.'],
  receta: ['Pela las patatas y córtalas en láminas finas.', 'Fríelas a fuego suave durante 20 minutos en abundante aceite de oliva.', 'Bate seis huevos con una pizca de sal.', 'Escurre las patatas y mézclalas con el huevo; deja reposar 10 minutos.', 'Cuaja la tortilla dos minutos por cada lado si te gusta jugosa.', 'Se conserva un día en la nevera, bien tapada.', 'Para la versión con cebolla, póchala aparte hasta que esté dorada.'],
};
// [texto, pregunta, frase correcta, puesto MiniLM, puesto E5]
const preguntas = [
  ['contrato', '¿Con cuánto tiempo tengo que avisar si me voy?', 3, 1, 1], ['contrato', '¿Puedo tener mascota?', 8, 1, 1], ['contrato', '¿Quién paga si se rompe la calefacción?', 6, 2, 2], ['contrato', '¿Cuándo me devuelven el depósito?', 2, 1, 1], ['contrato', '¿Puedo poner el piso en Airbnb?', 9, 1, 1], ['contrato', '¿Cuánto cuesta al mes?', 1, 1, 1], ['contrato', '¿Puedo tirar un tabique?', 7, 7, 3], ['contrato', '¿La factura de la electricidad es cosa mía?', 5, 1, 1],
  ['apuntes', '¿Por qué las plantas son verdes?', 1, 1, 1], ['apuntes', '¿Por dónde entra el CO2?', 2, 1, 1], ['apuntes', '¿Qué gas expulsan las plantas?', 4, 2, 3], ['apuntes', '¿Cómo se fabrica el azúcar?', 6, 1, 1], ['apuntes', '¿Qué pasa en invierno?', 7, 1, 3], ['apuntes', '¿Para qué sirven las raíces?', 3, 1, 1],
  ['receta', '¿Cuántos huevos necesito?', 2, 1, 1], ['receta', '¿La puedo guardar para mañana?', 5, 1, 1], ['receta', '¿Cómo hago que quede poco hecha por dentro?', 4, 3, 7], ['receta', '¿Lleva cebolla?', 6, 1, 1], ['receta', '¿Cuánto tiempo se cocinan las patatas?', 1, 5, 3],
];
// Parecido de la mejor frase (MiniLM): preguntas con respuesta en el texto y preguntas sin ella.
const parecidos = { con: [0.23, 0.28, 0.31, 0.32, 0.39, 0.41, 0.43, 0.45, 0.53, 0.54, 0.55, 0.57, 0.59, 0.65, 0.65, 0.66, 0.68, 0.69, 0.69], sin: [0.16, 0.22, 0.25, 0.32] };

const vacias = new Set('a al como con cuando cuanto cuantos cosa de del desde donde el en es esta este hasta la las lo los me mi mia o para por que quien se si sin son su tu un una y ya e'.split(' '));
const palabras = (t) => t.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').match(/[a-z0-9]+/g).filter((w) => !vacias.has(w)).map((w) => (w.length > 4 ? w.replace(/e?s$/, '') : w));

function bm25(frases, pregunta, k1 = 1.5, b = 0.75) {
  const D = frases.map(palabras), media = D.reduce((s, d) => s + d.length, 0) / D.length;
  return D.map((d) => [...new Set(palabras(pregunta))].reduce((s, w) => {
    const df = D.filter((x) => x.includes(w)).length, tf = d.filter((x) => x === w).length;
    return s + Math.log(1 + (D.length - df + 0.5) / (df + 0.5)) * ((tf * (k1 + 1)) / (tf + k1 * (1 - b + (b * d.length) / media)));
  }, 0));
}
const examen = preguntas.map(([texto, pregunta, ok, minilm, e5]) => {
  const s = bm25(textos[texto], pregunta);
  // Sin ninguna palabra en común no hay resultado (0).
  return { pregunta, frase: textos[texto][ok], minilm, e5, palabras: s[ok] > 0 ? 1 + s.filter((x) => x > s[ok]).length : 0 };
});
writeFileSync(new URL('../src/data/rag-examen.json', import.meta.url), JSON.stringify({ contrato: textos.contrato, examen, parecidos }, null, 1));
const en3 = (k) => examen.filter((e) => e[k] && e[k] <= 3).length;
console.log({ palabras: en3('palabras'), minilm: en3('minilm'), e5: en3('e5'), palabrasOMinilm: examen.filter((e) => (e.palabras && e.palabras <= 3) || e.minilm <= 3).length });
