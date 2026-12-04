<a href="https://cerebrocodigo.vercel.app"><img src="public/og.png" width="100%" alt="Cerebro y Código: mira cómo piensa la IA por dentro" /></a>

# Cerebro y Código

Tres lecciones interactivas para entender la IA por dentro, con gráficos que puedes tocar y ejercicios de Python que se corrigen en el navegador.

*Interactive lessons, in Spanish, on how LLMs, RAG and machine learning work inside.*

[![Abrir la web](https://img.shields.io/badge/Abrir%20la%20web-5A36E0?style=for-the-badge&logo=vercel&logoColor=white)](https://cerebrocodigo.vercel.app)
[![Tests](https://img.shields.io/github/actions/workflow/status/Jotis86/cerebro_codigo/ci.yml?style=for-the-badge&label=tests)](https://github.com/Jotis86/cerebro_codigo/actions)

## Las lecciones

| [LLM](https://cerebrocodigo.vercel.app/lecciones/llm) | [RAG](https://cerebrocodigo.vercel.app/lecciones/rag) | [Machine learning](https://cerebrocodigo.vercel.app/lecciones/machine-learning) |
|:---:|:---:|:---:|
| <img src="docs/leccion-llm.png" width="250" alt="A qué palabras atiende el modelo" /> | <img src="docs/leccion-rag.png" width="250" alt="Qué textos encuentra el buscador" /> | <img src="docs/leccion-machine-learning.png" width="250" alt="Cuánto se equivoca una recta" /> |
| Cómo decide la siguiente palabra | Cómo funciona y por qué falla | Del dato al modelo |

## Arquitectura

![Astro](https://img.shields.io/badge/Astro-BC52EE?style=flat-square&logo=astro&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Python](https://img.shields.io/badge/Python-3670A0?style=flat-square&logo=python&logoColor=ffdd54)
![Pyodide](https://img.shields.io/badge/Pyodide-306998?style=flat-square)
![Playwright](https://img.shields.io/badge/Playwright-2EAD33?style=flat-square)

Web estática sin backend. El modelo se ejecuta una vez, fuera de la web, y sus resultados se guardan como JSON.

```mermaid
flowchart LR
  Q["Qwen 2.5 1.5B"] --> S["scripts/llm_datos.py"] --> J[("src/data/*.json")]
  R["19 preguntas"] --> E["scripts/rag-examen.mjs"] --> J
  J --> A["Astro build"] --> H["HTML estático + islas React"]
  H <--> W["Web Worker: Pyodide"]
```

| Ruta | Qué hace |
|---|---|
| `src/components/Escenario.tsx` | Motor común: capítulos, navegación, escala y fases de la animación |
| `src/components/Leccion*.tsx` | Páginas de cada lección y posición de cada pieza en cada paso |
| `src/components/Figuras*.tsx` | Gráficos interactivos, en SVG y HTML |
| `src/lib/py.worker.ts` | Ejecuta y corrige el Python de los ejercicios |
| `src/lib/ml.ts` | Regresión y ajuste polinómico por mínimos cuadrados |

## Datos del LLM

`scripts/llm_datos.py` usa PyTorch y Transformers para extraer de Qwen 2.5:

- los tokens, sus identificadores y parte de sus embeddings;
- los pesos de una cabeza de atención (capa 10, cabeza 2);
- la predicción en cada una de las 28 capas, con *logit lens*;
- un árbol de 2.754 nodos con continuaciones y sus log-probabilidades, que permite generar texto con temperatura sin ejecutar el modelo.

Los dos JSON ocupan 11 KB comprimidos.

## Evaluación de la búsqueda

19 preguntas en español con una frase correcta conocida, sobre tres textos cortos:

| Método | Recall@1 | Recall@3 | MRR |
|---|:---:|:---:|:---:|
| BM25 | 4/19 | 5/19 | 0,23 |
| `paraphrase-multilingual-MiniLM-L12-v2` | **14/19** | 17/19 | **0,83** |
| `multilingual-e5-small` | 13/19 | **18/19** | 0,79 |

Las preguntas evitan a propósito las palabras del texto, lo que perjudica a BM25. Con 19 casos, la diferencia entre los dos modelos de embeddings no es concluyente.

## Decisiones

- **Datos precalculados en lugar de una API.** Sin coste por visita, sin claves y con resultados reproducibles. A cambio, las frases de ejemplo son fijas.
- **Python en un Web Worker.** No bloquea la interfaz y se puede detener: si el código pasa de 8 segundos, el worker se reinicia.
- **Búsqueda en el navegador, descartada.** Funcionaba con transformers.js, pero exigía descargar 135 MB.

## Desarrollo

```bash
npm install
npm run dev      # http://localhost:4321
npm run check    # tipos
npm test         # build y Playwright (necesita Chrome)
```

Los tests recorren las 99 páginas en escritorio y en móvil. Fallan si hay errores de JavaScript, si un gráfico se sale de su marco o si la página se desplaza de lado. Se ejecutan en GitHub Actions con cada push.

Para regenerar los datos:

```bash
pip install torch transformers
python scripts/llm_datos.py     # la primera vez descarga unos 3 GB
node scripts/rag-examen.mjs     # recalcula BM25; los puestos de los embeddings están guardados
```
