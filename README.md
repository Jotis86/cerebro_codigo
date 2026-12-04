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

## Cómo está hecho

![Astro](https://img.shields.io/badge/Astro-BC52EE?style=flat-square&logo=astro&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Python](https://img.shields.io/badge/Python-3670A0?style=flat-square&logo=python&logoColor=ffdd54)
![Pyodide](https://img.shields.io/badge/Pyodide-306998?style=flat-square)
![Playwright](https://img.shields.io/badge/Playwright-2EAD33?style=flat-square)

- **Datos de un modelo real.** Se ejecutó Qwen 2.5 una vez y se guardó lo que hace por dentro. La web no necesita servidor.
- **Búsquedas medidas.** De 19 preguntas, buscar por palabras encuentra la respuesta en 5 y buscar por significado, en 17.
- **Python en el navegador.** Los ejercicios se ejecutan con Pyodide, sin enviar nada a ningún sitio.
- **Una función descartada.** Hubo un buscador sobre tu propio texto. Se quitó porque obligaba a descargar 135 MB.

## Probarlo en tu ordenador

```bash
npm install
npm run dev
```

Hay más detalles en las [notas de desarrollo](docs/desarrollo.md).
