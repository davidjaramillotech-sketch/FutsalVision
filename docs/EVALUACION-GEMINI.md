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
- **Ciega (lote 118):** 10 preguntas escritas antes de medir las correcciones del lote 118. En el lote 119 se usó para ajustar el modelo de perspectiva, así que ya no es ciega.
- **Ciega del lote 119:** 32 preguntas sueltas y 2 conversaciones (6 turnos) escritas antes de cambiar la búsqueda en el lote 119 y no usadas para ajustarla. **Es la cifra honesta de este lote.**

## Ajuste

| Categoría | Casos | Ficha correcta recibida | Pertinencia de las fichas de la guía | Tipo de pregunta correcto | Caracteres de contexto (media) |
|---|---|---|---|---|---|
| Sistemas | 5 | 100 % | 80 % | 100 % | 3384 |
| Ataque | 9 | 100 % | 89 % | 100 % | 2619 |
| Defensa | 8 | 100 % | 75 % | 100 % | 2651 |
| Transiciones | 4 | 100 % | 88 % | — | 1691 |
| Porteros | 3 | 100 % | 100 % | — | 2114 |
| Balón parado | 3 | 100 % | 100 % | — | 1821 |
| Lectura y estrategia | 7 | 100 % | 86 % | 100 % | 3069 |
| Físico y técnica | 2 | 100 % | 75 % | — | 1667 |
| Varias condiciones | 2 | 100 % | 67 % | 100 % | 4712 |
| Sin tema | 2 | 100 % | — | — | 0 |
| Seguimiento (conversaciones) | 12 | 100 % | 78 % | 100 % | 3477 |
| **Total** | 57 | 100 % | 83 % | 100 % | 2741 |

## Control

| Categoría | Casos | Ficha correcta recibida | Pertinencia de las fichas de la guía | Tipo de pregunta correcto | Caracteres de contexto (media) |
|---|---|---|---|---|---|
| Control | 20 | 100 % | 85 % | — | 2379 |
| **Total** | 20 | 100 % | 85 % | — | 2379 |

## Ciega (lote 118; usada para ajustar en el 119)

| Categoría | Casos | Ficha correcta recibida | Pertinencia de las fichas de la guía | Tipo de pregunta correcto | Caracteres de contexto (media) |
|---|---|---|---|---|---|
| Ciega | 10 | 100 % | 80 % | — | 2506 |
| **Total** | 10 | 100 % | 80 % | — | 2506 |

## Ciega del lote 119

| Categoría | Casos | Ficha correcta recibida | Pertinencia de las fichas de la guía | Tipo de pregunta correcto | Caracteres de contexto (media) |
|---|---|---|---|---|---|
| Ciega 119 | 32 | 78 % | 70 % | — | 2853 |
| Seguimiento (conversaciones) | 6 | 100 % | 72 % | — | 4355 |
| **Total** | 38 | 82 % | 71 % | — | 3090 |

Fallos de la batería ciega del lote 119 (sin corregir a propósito):

- Ciega 119 · «Me están presionando arriba, ¿qué hago?» → guía: dm-alturas, sis-31
- Ciega 119 · «¿Qué hago cuando el portero rival juega adelantado?» → guía: dm-presion, pt-juego-pies
- Ciega 119 · «Su cierre sube mucho al ataque, ¿cómo lo aprovecho?» → guía: pos-pivot
- Ciega 119 · «El rival nos roba siempre en la banda» → guía: tr-contraataque, at-finalizacion
- Ciega 119 · «Su ala nos gana siempre el uno contra uno» → guía: tr-evitar-contras
- Ciega 119 · «¿Qué hago si me quedo de último defensor contra dos?» → guía: tr-contraataque, pos-portero
- Ciega 119 · «Perdemos el balón y nos pillan descolocados» → guía: tr-tras-recuperar

## Búsqueda en la guía: lotes 117, 118 y actual

Preguntas sueltas, dos fichas como máximo y el mismo contenido (incluidas las fichas nuevas). Número de preguntas en las que llega una ficha esperada:

| Batería | Preguntas | Lote 117 | Lote 118 | Actual |
|---|---|---|---|---|
| Ajuste | 45 | 33 | 44 | 44 |
| Control | 20 | 13 | 20 | 20 |
| Ciega del lote 118 | 10 | 4 | 6 | 10 |
| **Ciega del lote 119** | 32 | 22 | 22 | 25 |
