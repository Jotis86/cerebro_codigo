export const temasRecurso = ['Programación', 'Datos', 'Visualización', 'IA', 'Desarrollo', 'Carrera'] as const;
export const tiposRecurso = ['Curso', 'Práctica', 'Herramienta', 'Referencia'] as const;
export interface Recurso {
  nombre: string; url: string; desc: string;
  tema: (typeof temasRecurso)[number]; tipo: (typeof tiposRecurso)[number]; es?: boolean;
}
const r = (tema: Recurso['tema'], tipo: Recurso['tipo'], nombre: string, url: string, desc: string, es = false): Recurso =>
  ({ tema, tipo, nombre, url, desc, es });

export const recursos: Recurso[] = [
  r('Programación', 'Curso', 'Tutorial de Python', 'https://docs.python.org/es/3/tutorial/', 'La introducción oficial al lenguaje, traducida.', true),
  r('Programación', 'Referencia', 'Aprende con Alf', 'https://aprendeconalf.es/', 'Apuntes y ejercicios resueltos de Python y estadística.', true),
  r('Programación', 'Referencia', 'Pro Git', 'https://git-scm.com/book/es/v2', 'El libro de referencia sobre Git, completo y gratuito.', true),
  r('Programación', 'Práctica', 'Exercism', 'https://exercism.org/', 'Ejercicios en decenas de lenguajes, con mentores.'),
  r('Programación', 'Curso', 'Real Python', 'https://realpython.com', 'Tutoriales de Python, de básico a avanzado.'),
  r('Programación', 'Práctica', 'GitHub Skills', 'https://skills.github.com/', 'Aprende GitHub trabajando dentro de repositorios reales.'),
  r('Programación', 'Herramienta', 'Regex101', 'https://regex101.com/', 'Construye y prueba expresiones regulares paso a paso.'),
  r('Programación', 'Práctica', '100 Days of Code', 'https://www.100daysofcode.com', 'Reto para programar una hora cada día.'),
  r('Programación', 'Herramienta', 'GitDiagram', 'https://gitdiagram.com', 'Convierte un repositorio en un diagrama de su arquitectura.'),
  r('Datos', 'Práctica', 'SQLBolt', 'https://sqlbolt.com/', 'Lecciones cortas de SQL con ejercicios en el navegador.'),
  r('Datos', 'Herramienta', 'DB Fiddle', 'https://www.db-fiddle.com/', 'Prueba consultas en varios motores de bases de datos.'),
  r('Datos', 'Herramienta', 'DrawSQL', 'https://drawsql.app/', 'Dibuja y comparte diagramas de bases de datos.'),
  r('Datos', 'Referencia', 'Kaggle Datasets', 'https://www.kaggle.com/datasets', 'Miles de conjuntos de datos para practicar.'),
  r('Datos', 'Referencia', 'Awesome Public Datasets', 'https://github.com/awesomedata/awesome-public-datasets', 'Datos abiertos clasificados por tema.'),
  r('Datos', 'Referencia', 'datos.gob.es', 'https://datos.gob.es/es', 'Catálogo de datos abiertos de España.', true),
  r('Datos', 'Referencia', 'Public APIs', 'https://github.com/public-apis/public-apis', 'Directorio de APIs gratuitas para tus proyectos.'),
  r('Visualización', 'Referencia', 'From Data to Viz', 'https://www.data-to-viz.com', 'Elige el gráfico adecuado según tus datos.'),
  r('Visualización', 'Referencia', 'Data Viz Project', 'https://datavizproject.com/', 'Catálogo visual de tipos de gráficos.'),
  r('Visualización', 'Herramienta', 'ColorBrewer', 'https://colorbrewer2.org/', 'Paletas de color para mapas y gráficos.'),
  r('Visualización', 'Referencia', 'Python Graph Gallery', 'https://python-graph-gallery.com/', 'Cientos de gráficos en Python con su código.'),
  r('Visualización', 'Curso', 'Power BI en Microsoft Learn', 'https://learn.microsoft.com/es-es/training/powerplatform/power-bi', 'Módulos oficiales de Power BI.', true),
  r('IA', 'Curso', 'Curso intensivo de Machine Learning', 'https://developers.google.com/machine-learning/crash-course?hl=es-419', 'El curso introductorio de Google, con visualizaciones.', true),
  r('IA', 'Curso', 'Curso de LLM de Hugging Face', 'https://huggingface.co/learn/llm-course/es/chapter1/1', 'Transformers desde cero, con código.', true),
  r('IA', 'Referencia', 'Guía de prompt engineering', 'https://www.promptingguide.ai/es', 'Técnicas para escribir mejores instrucciones.', true),
  r('IA', 'Curso', 'fast.ai', 'https://course.fast.ai', 'Deep learning práctico para quien ya programa.'),
  r('IA', 'Curso', 'Kaggle Learn', 'https://www.kaggle.com/learn', 'Microcursos gratuitos de datos y ML.'),
  r('IA', 'Práctica', 'TensorFlow Playground', 'https://playground.tensorflow.org/', 'Entrena una red neuronal sin escribir código.'),
  r('IA', 'Práctica', 'ML Playground', 'https://ml-playground.com/', 'Compara algoritmos de clasificación con tus propios puntos.'),
  r('IA', 'Práctica', 'Transformer Explainer', 'https://poloclub.github.io/transformer-explainer/', 'Mira por dentro cómo un modelo predice la siguiente palabra.'),
  r('IA', 'Herramienta', 'Google Colab', 'https://colab.research.google.com/', 'Notebooks de Python en la nube, con GPU gratuita limitada.'),
  r('IA', 'Herramienta', 'Hugging Face Spaces', 'https://huggingface.co/spaces', 'Prueba modelos de IA publicados por la comunidad.'),
  r('Desarrollo', 'Curso', 'The Missing Semester', 'https://missing.csail.mit.edu/', 'Terminal, editores y Git: lo que la carrera no enseña.'),
  r('Desarrollo', 'Curso', 'Primeros pasos con Docker', 'https://docs.docker.com/get-started/', 'La guía oficial para crear tu primer contenedor.'),
  r('Desarrollo', 'Curso', 'Tutorial de FastAPI', 'https://fastapi.tiangolo.com/es/tutorial/', 'Crea una API con Python paso a paso.', true),
  r('Desarrollo', 'Referencia', 'GitHub Actions', 'https://docs.github.com/es/actions', 'Documentación para automatizar tests y despliegues.', true),
  r('Desarrollo', 'Referencia', 'Streamlit Gallery', 'https://streamlit.io/gallery', 'Aplicaciones de datos de las que tomar ideas.'),
  r('Desarrollo', 'Herramienta', 'draw.io', 'https://www.drawio.com', 'Diagramas técnicos y de flujo, gratis.'),
  r('Desarrollo', 'Herramienta', 'PythonAnywhere', 'https://www.pythonanywhere.com', 'Ejecuta y publica aplicaciones de Python en la nube.'),
  r('Carrera', 'Referencia', 'roadmap.sh', 'https://roadmap.sh', 'Mapas de aprendizaje para distintas profesiones tech.'),
  r('Carrera', 'Práctica', 'DataLemur', 'https://datalemur.com', 'Preguntas de SQL y datos de entrevistas.'),
  r('Carrera', 'Práctica', 'HackerRank', 'https://www.hackerrank.com/', 'Ejercicios técnicos como los de los procesos de selección.'),
  r('Carrera', 'Referencia', 'Tech Interview Handbook', 'https://www.techinterviewhandbook.org/', 'Guía para preparar entrevistas técnicas.'),
  r('Carrera', 'Referencia', 'Levels.fyi', 'https://www.levels.fyi/', 'Compara niveles y sueldos entre empresas tech.'),
];
