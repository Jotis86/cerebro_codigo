import type { Reto } from '../components/RetoPython';
import type { Pregunta } from '../components/Quiz';

export const ejemplo: Reto = {
  id: 'py-ejemplo', titulo: 'Pruébalo',
  codigo: `cancion = "Malamente"
segundos = 150

print("Suena:", cancion)
print(f"Dura {segundos} segundos")`,
};
export const minutos: Reto = {
  id: 'py-minutos', titulo: 'Reto: de segundos a minutos',
  enunciado: 'Una canción dura 215 segundos. Calcula los `minutos` completos y los segundos que `sobran`.',
  codigo: `segundos = 215

minutos = 0
sobran = 0

print(f"{minutos} min {sobran} s")`,
  test: `assert minutos == 3, f"minutos vale {minutos}. En 215 segundos caben 3 minutos completos."
assert sobran == 35, f"sobran vale {sobran}. Tras quitar 3 minutos quedan 35 segundos."`,
  pista: '`//` divide sin decimales y `%` da el resto. Prueba con `segundos // 60`.',
};
export const total: Reto = {
  id: 'py-total', titulo: 'Reto: ¿cuánto dura la lista?',
  enunciado: 'Recorre `duraciones` y acumula la suma en `total`.',
  codigo: `duraciones = [215, 187, 342, 98, 251]
total = 0

for duracion in duraciones:
    print(duracion)

print("Total:", total)`,
  test: `assert total == 1093, f"total vale {total}, pero debería ser 1093."`,
  pista: 'Dentro del bucle, añade `total = total + duracion`.',
};
export const largas: Reto = {
  id: 'py-largas', titulo: 'Reto: solo las largas',
  enunciado: 'Guarda en `largas` las duraciones de más de 200 segundos.',
  codigo: `duraciones = [215, 187, 342, 98, 251]
largas = []

for duracion in duraciones:
    largas.append(duracion)

print(largas)`,
  test: `assert largas == [215, 342, 251], f"largas contiene {largas}. Solo deben quedar las de más de 200."`,
  pista: 'Pon `if duracion > 200:` antes del `append` y deja el `append` con más sangría.',
};
export const formato: Reto = {
  id: 'py-formato', titulo: 'Reto: tu primera función útil',
  enunciado: 'Completa `formato` para que convierta 215 en `"3:35"` y 65 en `"1:05"`.',
  codigo: `def formato(segundos):
    return f"{segundos}"

print(formato(215))
print(formato(65))`,
  test: `assert formato(215) == "3:35", f"formato(215) devuelve {formato(215)!r} y se espera '3:35'."
assert formato(65) == "1:05", f"formato(65) devuelve {formato(65)!r} y se espera '1:05'. Falta el cero."
assert formato(600) == "10:00", f"formato(600) devuelve {formato(600)!r} y se espera '10:00'."`,
  pista: 'En un f-string, `{n:02}` escribe el número con dos cifras.',
};
export const generos: Reto = {
  id: 'py-generos', titulo: 'Reto final: ¿qué escuchas más?',
  enunciado: 'Cuenta cuántas veces aparece cada género y guárdalo en el diccionario `cuenta`.',
  codigo: `generos = ["pop", "rock", "pop", "jazz", "pop", "rock"]
cuenta = {}

for genero in generos:
    cuenta[genero] = 1

print(cuenta)`,
  test: `assert cuenta == {"pop": 3, "rock": 2, "jazz": 1}, f"cuenta contiene {cuenta}. Se espera pop 3, rock 2 y jazz 1."`,
  pista: '`cuenta.get(genero, 0)` devuelve lo que llevas contado, o 0 si es la primera vez. Súmale 1.',
};
export const quizLista: Pregunta = {
  id: 'py-quiz-lista', pregunta: 'Si `notas = [7, 9, 4]`, ¿qué devuelve `notas[1]`?', opciones: ['`7`', '`9`', '`4`'], correcta: 1,
  porque: 'Python empieza a contar en 0, así que la posición 1 es la segunda.',
};
export const quizReturn: Pregunta = {
  id: 'py-quiz-return', pregunta: '¿Qué hace `return` en una función?', opciones: ['Muestra el valor en pantalla', 'Repite la función', 'Entrega el valor a quien la llamó'], correcta: 2,
  porque: 'Para mostrarlo en pantalla hace falta `print`.',
};
export const ids = [minutos, total, quizLista, largas, formato, quizReturn, generos].map((r) => r.id);
