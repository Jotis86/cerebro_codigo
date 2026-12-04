import type { Reto } from '../components/RetoSQL';
import type { Pregunta } from '../components/Quiz';

export const semilla = `
CREATE TABLE empleados (id INTEGER PRIMARY KEY, nombre TEXT, equipo TEXT, ciudad TEXT);
INSERT INTO empleados VALUES
 (1,'Lucía Ferrer','Datos','Madrid'),(2,'Marcos Gil','Backend','Valencia'),(3,'Aitana Ruiz','Datos','Bilbao'),
 (4,'Hugo Santos','Soporte','Madrid'),(5,'Nerea Vidal','Backend','Sevilla'),(6,'Iván Prado','Marketing','Madrid'),
 (7,'Carla Montes','Datos','Valencia'),(8,'Omar Nadal','Soporte','Bilbao');
CREATE TABLE accesos (id INTEGER PRIMARY KEY, empleado_id INTEGER, hora TEXT, sistema TEXT);
INSERT INTO accesos VALUES
 (1,1,'08:55','correo'),(2,2,'09:02','produccion'),(3,4,'09:10','soporte'),(4,3,'09:15','pruebas'),(5,5,'09:30','produccion'),
 (6,6,'09:41','correo'),(7,7,'10:05','pruebas'),(8,2,'11:20','produccion'),(9,8,'11:45','soporte'),(10,1,'12:30','produccion'),
 (11,5,'15:10','pruebas'),(12,3,'16:20','produccion'),(13,4,'16:48','correo'),(14,2,'17:05','pruebas'),(15,7,'17:41','produccion'),
 (16,5,'17:46','produccion'),(17,8,'17:52','produccion'),(18,6,'18:10','correo');
CREATE TABLE comandos (id INTEGER PRIMARY KEY, acceso_id INTEGER, hora TEXT, texto TEXT);
INSERT INTO comandos VALUES
 (1,2,'09:05','SELECT * FROM pedidos'),(2,8,'11:24','UPDATE precios SET iva = 21'),(3,10,'12:33','SELECT COUNT(*) FROM clientes'),
 (4,12,'16:25','SELECT * FROM envios'),(5,15,'17:44','SELECT * FROM pedidos LIMIT 10'),(6,16,'17:50','DELETE FROM carritos WHERE caducado = 1'),
 (7,17,'17:55','SELECT * FROM pedidos'),(8,16,'17:58','DROP TABLE pedidos'),(9,15,'18:01','SELECT * FROM pedidos');
`;

export const explorar: Reto = { id: 'sql-explorar', titulo: 'Conoce a la plantilla', codigo: `SELECT *\nFROM empleados;` };
export const equipo: Reto = {
  id: 'sql-equipo', titulo: 'Pista 1: el equipo de Datos',
  enunciado: 'Saca el `nombre` y la `ciudad` de quienes trabajan en el equipo `Datos`.',
  codigo: `SELECT nombre, ciudad\nFROM empleados;`,
  solucion: `SELECT nombre, ciudad FROM empleados WHERE equipo='Datos'`,
  exito: 'Correcto. Son tres personas. Vamos a ver qué hicieron ese día.',
  pista: 'Añade `WHERE equipo = \'Datos\'` al final, antes del punto y coma.',
};
export const tarde: Reto = {
  id: 'sql-tarde', titulo: 'Pista 2: quién entró al final del día',
  enunciado: 'Busca todas las columnas de los `accesos` al sistema `produccion` desde las `17:30`.',
  codigo: `SELECT *\nFROM accesos\nWHERE sistema = 'produccion';`,
  solucion: `SELECT * FROM accesos WHERE sistema='produccion' AND hora>='17:30'`,
  exito: 'Correcto. Quedan tres sospechosos, pero aquí solo ves su número de empleado.',
  pista: 'Une dos condiciones con `AND`. La hora es texto: `hora >= \'17:30\'`.',
};
export const ultimos: Reto = {
  id: 'sql-ultimos', titulo: 'Pista 3: lo último que se ejecutó',
  enunciado: 'Muestra la `hora` y el `texto` de los 3 últimos comandos, con el más reciente primero.',
  codigo: `SELECT hora, texto\nFROM comandos\nORDER BY hora;`,
  solucion: `SELECT hora, texto FROM comandos ORDER BY hora DESC LIMIT 3`, ordenada: true,
  exito: 'Correcto. Ahí está: DROP TABLE pedidos, a las 17:58.',
  pista: '`DESC` invierte el orden y `LIMIT 3` se queda con las tres primeras filas.',
};
export const sistemas: Reto = {
  id: 'sql-sistemas', titulo: 'Pista 4: accesos por sistema',
  enunciado: 'Cuenta cuántos accesos tuvo cada `sistema`. Devuelve el sistema y el total.',
  codigo: `SELECT sistema\nFROM accesos;`,
  solucion: `SELECT sistema, COUNT(*) FROM accesos GROUP BY sistema`,
  exito: 'Correcto. Producción es el sistema con más accesos, y eso ya es un problema.',
  pista: 'Añade `COUNT(*)` a las columnas y termina con `GROUP BY sistema`.',
};
export const nombres: Reto = {
  id: 'sql-nombres', titulo: 'Pista 5: ponles nombre',
  enunciado: 'Repite la pista 2, pero devuelve el `nombre` de la persona y la `hora` del acceso.',
  codigo: `SELECT empleados.nombre, accesos.hora\nFROM accesos\nJOIN empleados ON empleados.id = accesos.empleado_id;`,
  solucion: `SELECT e.nombre, a.hora FROM accesos a JOIN empleados e ON e.id=a.empleado_id WHERE a.sistema='produccion' AND a.hora>='17:30'`,
  exito: 'Correcto. Carla, Nerea y Omar estaban dentro.',
  pista: 'El `JOIN` ya está hecho. Solo falta el `WHERE` de la pista 2.',
};
export const culpable: Reto = {
  id: 'sql-culpable', titulo: 'Cierra el caso',
  enunciado: 'Devuelve solo el `nombre` de quien ejecutó el comando que empieza por `DROP`.',
  codigo: `SELECT *\nFROM comandos\nJOIN accesos ON accesos.id = comandos.acceso_id;`,
  solucion: `SELECT e.nombre FROM comandos c JOIN accesos a ON a.id=c.acceso_id JOIN empleados e ON e.id=a.empleado_id WHERE c.texto LIKE 'DROP%'`,
  exito: 'Caso cerrado. Nerea creía seguir en el sistema de pruebas, donde había entrado a las 15:10. Le puede pasar a cualquiera con permisos de sobra.',
  pista: 'Añade otro `JOIN` con `empleados` y filtra con `WHERE comandos.texto LIKE \'DROP%\'`.',
};
export const quizWhere: Pregunta = {
  id: 'sql-quiz-where', pregunta: '¿Qué ocurre si ejecutas `DELETE FROM clientes` sin `WHERE`?', opciones: ['Da un error', 'Borra la última fila', 'Borra todas las filas'], correcta: 2,
  porque: 'Sin filtro se aplica a toda la tabla. Prueba antes el filtro con un `SELECT`.',
};
export const ids = [equipo, tarde, quizWhere, ultimos, sistemas, nombres, culpable].map((r) => r.id);
