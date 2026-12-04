import type { Reto } from '../components/RetoPython';
import type { Pregunta } from '../components/Quiz';

export const error: Reto = {
  id: 'ml-error', titulo: 'Reto: mide el error en Python',
  enunciado: 'Completa `error_medio`: para cada punto, resta la predicción a la nota real, elévalo al cuadrado y haz la media.',
  codigo: `horas = [1, 2, 4, 6]
notas = [3, 4, 5, 8]

def error_medio(a, b):
    suma = 0
    for x, y in zip(horas, notas):
        prediccion = a * x + b
        suma += 0
    return suma / len(horas)

print(error_medio(1, 2))
print(error_medio(0, 5))`,
  test: `assert abs(error_medio(1, 2) - 0.25) < 1e-9, f"error_medio(1, 2) devuelve {error_medio(1, 2)} y se espera 0.25."
assert abs(error_medio(0, 5) - 3.5) < 1e-9, f"error_medio(0, 5) devuelve {error_medio(0, 5)} y se espera 3.5."`,
  pista: 'La potencia se escribe con `**`. Cambia el 0 por `(y - prediccion) ** 2`.',
};
export const quizTipo: Pregunta = {
  id: 'ml-quiz-tipo', pregunta: 'Quieres predecir el precio de un piso. ¿Qué tipo de problema es?', opciones: ['Clasificación', 'Regresión', 'Agrupamiento'], correcta: 1,
  porque: 'La respuesta es un número. Si fuera una categoría, como «caro» o «barato», sería clasificación.',
};
export const ids = ['ml-ajusta', 'ml-descenso', quizTipo.id, 'ml-sobreajuste', error.id];
