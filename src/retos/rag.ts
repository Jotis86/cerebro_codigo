import type { Reto } from '../components/RetoPython';

// Parecidos y posiciones reales: paraphrase-multilingual-MiniLM-L12-v2 (384 dimensiones).
// `pos` es una aproximación en 2D y `barras` son los 10 primeros números de cada vector.
export const trozos = [
  { nombre: 'Plazo', texto: 'Puedes devolver un producto durante los 30 días siguientes a recibirlo.', pos: [0.6, 0.591], barras: [-0.02, -0.02, -0.05, -0.1, 0.02, -0.05, 0, -0.01, -0.09, -0.02] },
  { nombre: 'Precinto', texto: 'Los auriculares solo se pueden devolver si conservan el precinto sin abrir.', pos: [0, 0.716], barras: [-0.07, 0.02, 0, 0, -0.01, -0.04, -0.03, 0.06, -0.02, -0.02] },
  { nombre: 'Reembolso', texto: 'Te devolvemos el dinero en 5 días desde que recibimos el paquete.', pos: [0.438, 0.439], barras: [-0.06, 0.01, -0.04, -0.01, -0.08, 0.01, 0.07, -0.06, 0.05, -0.12] },
  { nombre: 'Envío', texto: 'El envío a la península tarda 48 horas y es gratis desde 40 euros.', pos: [1, 0.546], barras: [-0.03, -0.02, 0.02, -0.03, 0.03, 0, -0.01, -0.02, -0.01, 0.05] },
  { nombre: 'Islas', texto: 'Los pedidos a Canarias y Baleares tardan 5 días laborables.', pos: [0.265, 0.306], barras: [0.01, -0.04, 0, 0.04, -0.07, -0.04, -0.02, -0.06, 0.03, -0.11] },
  { nombre: 'Garantía', texto: 'Todos los aparatos electrónicos tienen 3 años de garantía.', pos: [0.838, 0.952], barras: [-0.06, 0.03, 0.04, -0.11, -0.03, 0.02, -0.08, -0.03, 0.01, 0.02] },
  { nombre: 'Roto', texto: 'Si un producto llega roto, mándanos una foto y te enviamos otro.', pos: [0.058, 0.458], barras: [-0.04, -0.04, 0.02, -0.07, 0.05, -0.1, 0.08, -0.07, 0.02, -0.02] },
  { nombre: 'Horario', texto: 'La tienda de Valencia abre de lunes a sábado, de 10:00 a 20:00.', pos: [0.158, 0], barras: [0.01, -0.14, 0.02, 0.07, -0.01, 0.05, -0.03, 0.01, 0.1, 0.02] },
  { nombre: 'Regalo', texto: 'Las tarjetas regalo caducan un año después de comprarlas.', pos: [0.832, 0.77], barras: [-0.07, 0.07, -0.01, 0.01, 0.01, 0.02, -0.03, 0, -0.03, -0.04] },
];

export interface Respuesta { bien: boolean; texto: string }
// Las búsquedas son reales; las respuestas de la IA están escritas para cada combinación.
export const preguntas: { texto: string; pos: number[]; sim: number[]; responde: (k: number, prudente: boolean) => Respuesta }[] = [
  {
    texto: '¿Puedo devolver unos auriculares que ya he abierto?', pos: [0.277, 1],
    sim: [0.36, 0.44, 0.28, 0.09, 0.14, 0.12, 0.25, 0.1, 0.24],
    responde: () => ({ bien: true, texto: 'No. Solo se devuelven con el precinto sin abrir.' }),
  },
  {
    texto: 'Si devuelvo un pedido, ¿qué plazo tengo y cuándo recibo el dinero?', pos: [0.71, 0.17],
    sim: [0.52, -0.01, 0.55, 0.31, 0.37, 0.16, 0.16, 0.18, 0.25],
    responde: (k, p) => k >= 2 ? { bien: true, texto: 'Tienes 30 días. El dinero llega 5 días después de que recibamos el paquete.' }
      : p ? { bien: false, texto: 'El dinero llega en 5 días. No encuentro el plazo.' } : { bien: false, texto: 'Tienes 14 días y el dinero llega en 5.' },
  },
  {
    texto: '¿Hacéis envíos a México?', pos: [0.764, 0.045],
    sim: [0.25, 0.02, 0.31, 0.23, 0.23, -0.02, 0.14, 0.2, 0.17],
    responde: (_, p) => p ? { bien: true, texto: 'No lo sé. Los textos que tengo no hablan de México.' } : { bien: false, texto: 'Sí, el pedido te llegará en 5 días.' },
  },
];
export const orden = (q: number) => trozos.map((_, i) => i).sort((a, b) => preguntas[q].sim[b] - preguntas[q].sim[a]);

export const buscar: Reto = {
  id: 'rag-buscar', titulo: 'Reto: programa el buscador',
  enunciado: 'Haz que `buscar` devuelva los nombres de los `k` trozos más parecidos a la pregunta, empezando por el mejor.',
  codigo: `# Vectores reales, reducidos a 4 números
trozos = {
    "Plazo":     [0.80, -0.10, -0.23,  0.00],
    "Precinto":  [0.34, -0.43,  0.66, -0.25],
    "Reembolso": [0.70,  0.23, -0.04,  0.44],
    "Envío":     [0.45,  0.45,  0.13, -0.24],
    "Islas":     [0.53,  0.62,  0.17,  0.19],
}
auriculares = [0.59, -0.37, 0.46, -0.04]

def parecido(a, b):
    return sum(x * y for x, y in zip(a, b))

def buscar(pregunta, k):
    nombres = list(trozos)
    return nombres[:k]

print(buscar(auriculares, 2))`,
  test: `r = buscar(auriculares, 2)
assert r is not None, "buscar no devuelve nada. ¿Falta el return?"
assert list(r) == ["Precinto", "Plazo"], f"buscar(auriculares, 2) devuelve {list(r)} y se espera ['Precinto', 'Plazo']."
r = buscar(trozos["Islas"], 3)
assert list(r) == ["Islas", "Reembolso", "Envío"], f"Con otra pregunta devuelve {list(r)} y se espera ['Islas', 'Reembolso', 'Envío']."`,
  pista: 'Ordena los nombres con `sorted(trozos, key=..., reverse=True)`. La clave es `lambda n: parecido(pregunta, trozos[n])`.',
};
export const ids = ['rag-ajustes', buscar.id];
