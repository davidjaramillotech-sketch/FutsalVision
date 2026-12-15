# Evaluación simulada de Gemini

Generado por `tests/unit/evaluacion-gemini.test.ts` (no editar a mano; `REGENERAR_INFORME=1` lo regenera).

**Qué mide:** lo que el servidor prepara para Gemini (fichas, tipo de pregunta, tamaño del contexto) con el mismo código que `atenderFlujo`, hasta justo antes de llamar al modelo.

**Qué no mide:** la calidad de lo que Gemini redactaría. No hay ninguna llamada real.

**Columnas de la matriz:**

- **Ficha correcta recibida:** al menos una de las fichas esperadas está entre los documentos. En las comparaciones tienen que estar todas.
- **Pertinencia:** de las fichas de la guía enviadas, qué parte son las esperadas o fichas relacionadas con ellas.

## Baterías

- **Ajuste:** la batería con la que se afinó la búsqueda, con 45 preguntas sueltas y 12 de seguimiento en tres conversaciones.
- **Control:** 20 preguntas escritas después del ajuste. Su primera medición dio un 60 %; después se corrigieron clases de fallos generales que ella mostró, así que ya no es ciega.
- **Ciega:** 10 preguntas escritas antes de medir esas correcciones y no usadas para ajustar nada. Es la cifra más honesta.

## Ajuste

| Categoría | Casos | Ficha correcta recibida | Pertinencia de las fichas de la guía | Tipo de pregunta correcto | Caracteres de contexto (media) |
|---|---|---|---|---|---|
| Sistemas | 5 | 100 % | 80 % | 100 % | 3199 |
| Ataque | 9 | 100 % | 78 % | 100 % | 2771 |
| Defensa | 8 | 100 % | 75 % | 100 % | 2651 |
| Transiciones | 4 | 100 % | 88 % | — | 1691 |
| Porteros | 3 | 100 % | 100 % | — | 2114 |
| Balón parado | 3 | 100 % | 100 % | — | 1758 |
| Lectura y estrategia | 7 | 100 % | 86 % | 100 % | 3053 |
| Físico y técnica | 2 | 100 % | 75 % | — | 1667 |
| Varias condiciones | 2 | 100 % | 83 % | 100 % | 4563 |
| Sin tema | 2 | 100 % | — | — | 0 |
| Seguimiento (conversaciones) | 12 | 100 % | 85 % | 100 % | 3399 |
| **Total** | 57 | 100 % | 83 % | 100 % | 2722 |

## Control

| Categoría | Casos | Ficha correcta recibida | Pertinencia de las fichas de la guía | Tipo de pregunta correcto | Caracteres de contexto (media) |
|---|---|---|---|---|---|
| Control | 20 | 90 % | 78 % | — | 2222 |
| **Total** | 20 | 90 % | 78 % | — | 2222 |

## Ciega

| Categoría | Casos | Ficha correcta recibida | Pertinencia de las fichas de la guía | Tipo de pregunta correcto | Caracteres de contexto (media) |
|---|---|---|---|---|---|
| Ciega | 10 | 60 % | 65 % | — | 2687 |
| **Total** | 10 | 60 % | 65 % | — | 2687 |

Fallos de la batería ciega (sin corregir a propósito):

- Ciega · «¿Cómo defiendo un contraataque de dos contra uno?» → guía: tr-contraataque, tr-evitar-contras
- Ciega · «¿Qué hago cuando el pívot rival se da la vuelta?» → guía: pos-pivot, at-contra-presion
- Ciega · «Nos cuesta mucho llegar al área rival» → guía: dm-presion, pos-pivot
- Ciega · «¿Cómo coordino al portero con los defensas?» → guía: dm-alturas, dm-presion

## Búsqueda en la guía: lote 117 frente a la actual

Preguntas sueltas, dos fichas como máximo y el mismo contenido (incluidas las fichas nuevas). Número de preguntas en las que llega una ficha esperada:

| Batería | Preguntas | Búsqueda del lote 117 | Búsqueda actual |
|---|---|---|---|
| Ajuste | 45 | 34 | 44 |
| Control | 20 | 13 | 20 |
| Ciega | 10 | 4 | 6 |
