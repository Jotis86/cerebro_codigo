import type { Reto } from '../components/RetoPython';
import type { Pregunta } from '../components/Quiz';

export const temperatura: Reto = {
  id: 'llm-codigo', titulo: 'Reto: programa la temperatura',
  enunciado: 'Convierte las puntuaciones en probabilidades. A cada palabra le toca `math.exp(puntos / temperatura)`, dividido entre la suma de todas.',
  codigo: `import math

# Puntuaciones reales del modelo, sumándoles 5
puntos = {"playa": 4.90, "montaña": 1.39, "piscina": 0.90}

def probabilidades(puntos, temperatura):
    pesos = {}
    for palabra, p in puntos.items():
        pesos[palabra] = p
    total = sum(pesos.values())
    return {palabra: peso / total for palabra, peso in pesos.items()}

for t in [0.5, 1, 2]:
    r = probabilidades(puntos, t)
    print(t, {palabra: round(v, 2) for palabra, v in r.items()})`,
  test: `import math
for t in (1, 2):
    r = probabilidades(puntos, t)
    s = sum(math.exp(p / t) for p in puntos.values())
    for palabra, p in puntos.items():
        e = math.exp(p / t) / s
        assert abs(r[palabra] - e) < 1e-6, f"Con temperatura {t}, «{palabra}» tiene {r[palabra]:.2f} y se espera {e:.2f}."`,
  pista: 'Solo hay que cambiar una línea: `pesos[palabra] = math.exp(p / temperatura)`.',
};
export const quizVerdad: Pregunta = {
  id: 'llm-quiz', pregunta: '¿Por qué prefiere Toronto?', opciones: ['Porque lo ha buscado mal en internet', 'Porque le encaja más con lo que ha leído', 'Porque tiene la temperatura alta'], correcta: 1,
  porque: 'Continúa con lo que le parece más probable, y no comprueba si es verdad.',
};
export const ids = ['llm-capa', 'llm-final', quizVerdad.id, temperatura.id];
