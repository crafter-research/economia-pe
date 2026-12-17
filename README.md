<div align="center">

<img src="app/icon.png" width="64" alt="">

# economia-pe

Ponemos a prueba las reglas económicas del Perú. En la primera edición, un sol más cambia el impuesto sobre la renta y los montos de multa compatibles con dos límites.

[![Verificar](https://github.com/crafter-research/economia-pe/actions/workflows/verify.yml/badge.svg)](https://github.com/crafter-research/economia-pe/actions/workflows/verify.yml) [![Lean 4](https://img.shields.io/badge/Lean-4.36.0-19665b)](lean-toolchain) [![MIT](https://img.shields.io/badge/licencia-MIT-292d29)](LICENSE)

[Laboratorio](https://economia-pe.crafter.ing) · [Research notes in English](https://economia-pe.crafter.ing/en) · [Cuaderno en Colab](https://colab.research.google.com/github/crafter-research/economia-pe/blob/main/notebooks/peru.ipynb) · [Fuentes y alcance](WHAT_LEAN_PROVES.md) · [Cómo citar](CITATION.cff)

</div>

[![¿Qué cambia por un sol?](public/og/portada.png)](https://economia-pe.crafter.ing/)

La portada (`/`, `/en`) compara dos ejemplos hipotéticos. El expediente real está en `/multas` y `/en/multas`. Los enlaces antiguos de la simulación con `?c=…&r=…` siguen abriendo el caso de multas.

## Hallazgo 01: cuando la multa mínima supera el tope

En `/hallazgos/multas-mype` se puede probar qué cambia al subir una oferta en un sol. Si exigimos simultáneamente una UIT de S/ 5,500 y un máximo del 8 % de la oferta, S/ 68,749 admite cero montos, S/ 68,750 admite uno y S/ 68,751 admite nueve, contando en céntimos. Las tres ofertas son hipotéticas. [Prueba y límites](WHAT_LEAN_PROVES.md#hallazgo-01-el-umbral-de-una-multa).

## ¿Qué puedes comprobar?

| Caso                                                                                                | Experimento                                                                                       | Prueba                                  |
| --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- | --------------------------------------- |
| [Multas MYPE](https://economia-pe.crafter.ing/multas?c=100000&r=4#simulador)                        | Fija la oferta y el contrato en S/ 100,000. Compara el mínimo de una UIT con S/ 8,000 y S/ 4,000. | [Multas.lean](public/Multas.lean)       |
| [Impuesto a la renta](https://economia-pe.crafter.ing/renta?base=27500#simulador)                   | Añade un sol a una base anual de S/ 27,500. Solo ese sol entra al siguiente tramo.                | [Renta.lean](public/Renta.lean)         |
| [AFP y ONP](https://economia-pe.crafter.ing/pensiones?sueldo=3000&prima=137&comision=163#simulador) | Encuentra la igualdad entre descuentos de planilla, sin proyectar una pensión.                    | [Pensiones.lean](public/Pensiones.lean) |
| [Canon minero](https://economia-pe.crafter.ing/canon?canon=1#simulador)                             | Sigue los 100 céntimos de un sol de canon en el reparto inicial.                                  | [Canon.lean](public/Canon.lean)         |

Cada caso distingue la norma, los supuestos y el resultado. Las pruebas verifican las consecuencias de esas definiciones, no la interpretación jurídica ni una recomendación financiera. El ejercicio de multas separa el cálculo de la decisión que tomó el Tribunal de Contrataciones Públicas. Las tasas editables de AFP son ilustrativas. [Qué demuestra Lean](WHAT_LEAN_PROVES.md).

## Reproducir localmente

Requisitos: Bun 1.3.14, Node.js 24 y [elan](https://github.com/leanprover/elan) con la versión fijada en `lean-toolchain`. Sin cuentas, claves de API ni base de datos.

```sh
bun install --frozen-lockfile --registry https://registry.npmjs.org/
lean --version
bun run build
bun run start
```

Abre `http://127.0.0.1:3000`. `bun run dev` sirve para desarrollo. `bun run verify` ejecuta los teoremas, la auditoría de axiomas, los cotejos, las pruebas, Biome y TypeScript. En CI se comprueba además que los registros publicados estén al día. `bun run build:web` comprueba los archivos contra los registros y compila solo la web; no sustituye la verificación de Lean.

El [cuaderno Python](notebooks/peru.ipynb) usa solo la biblioteca estándar. Se puede abrir en Jupyter, Colab o importar a Kaggle. Los [registros de verificación](public/pruebas.json) y los archivos `.lean` se distribuyen junto a la aplicación. Hay un [índice de texto](https://economia-pe.crafter.ing/llms.txt) y [notas completas](https://economia-pe.crafter.ing/llms-full.txt).

## Imágenes para compartir

`bun run og` regenera las dos portadas, las ocho tarjetas de casos, el hallazgo y la simulación en `public/og/` con el grabado, la moneda, el expediente y los textos de `scripts/og.ts`. Son PNG de 1200 × 630. Para reproducir la tipografía original, usa Times New Roman, Helvetica Neue y Menlo. El servidor entrega los archivos ya generados.

## Investigación y correcciones

Proyecto de [Crafter Research](https://crafter.ing), [Crafter Station](https://crafter.run), por [Railly Hugo](https://www.railly.dev). El primer caso procede del laboratorio de [leyes-pe](https://github.com/crafter-research/leyes-pe). Referencia metodológica: [FormalEcon](https://arxiv.org/abs/2612.23709).

[Reportar una discrepancia](CORRECTIONS.md) · [Citación](CITATION.cff) · [Licencia MIT](LICENSE) · [Procedencia](NOTICE)
