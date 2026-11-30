# Propuesta: fundamentos del fútbol sala en Entrenar y Biblioteca

> **Estado:** estructura **aprobada** el 2026-11-19, con las decisiones del apartado 4. Todavía no implementada: primero se elige el rediseño visual (ver `propuestas-visuales/`).
> Orden acordado: primero se aprueba el rediseño visual y después se amplía la biblioteca.
> Esta estructura es común a las tres propuestas visuales: cambia la forma, no la organización.

## 1. Qué hay hoy (inventario real, 63 ejercicios)

- **5 áreas:** Físico (16 temas), **Habilidad (18 temas)**, Tiro al arco (16), Portero (5) y Táctica (4).
- **El pase no tiene sección propia.** Es uno de los 17 temas de Habilidad y solo **1 ejercicio** lo tiene como tema principal (`tec-pared-pases`); otros 3 lo llevan como etiqueta.
- **Habilidad mezcla en una lista plana** control, pase, regate, conducción, giros, dos piernas y técnica bajo presión. Encontrar «pases» exige saber que están dentro de Habilidad y elegir el tema en un desplegable.
- **Defensa casi no existe:** 1 ejercicio (`tac-cobertura`, colectivo). No hay nada de defensa individual.
- **Las situaciones reales de partido están repartidas** entre Resistencia (`res-2v2`), Técnica (`tec-rondo`), Regate (`reg-1v1`), Tiro (`fin-1v-portero`) y Táctica (`tac-1v1-porteros`).
- Nivel: 36 de iniciación, 26 intermedios y **1 avanzado**.

### Qué se puede reorganizar sin riesgo

| Elemento | ¿Se guarda en los datos del jugador? | Regla |
|---|---|---|
| Id de ejercicio | Sí (historial, plan, copias) | **No se cambia ninguno.** |
| `Categoria` (10 valores) | Sí (plan, sesiones, estadísticas) | **No se cambia.** Los ejercicios nuevos de defensa usarían `tactica`. |
| Área | No (solo la dirección `/entrenar/<area>` y la opción de sesión) | Se pueden añadir áreas. `/entrenar/habilidad` sigue funcionando como portada de la técnica individual. |
| Tema | No (código y anclas `#tema-…`) | Se mantienen todos los ids existentes; un tema puede cambiar de área sin cambiar de id. Los temas nuevos llevan ids nuevos. |

## 2. Estructura propuesta: 9 fundamentos en 3 grupos

```
CON BALÓN (técnica individual)      SIN BALÓN Y EN EQUIPO          ESPECÍFICO
  Control y dominio                   Defensa      (nuevo)           Portero
  Pase         (nuevo)                Táctica                        Físico
  Regate y conducción                 Juego real   (nuevo)         + Mente y Flow (ya existe)
  Tiro al arco
```

«Habilidad» deja de ser un cajón de 18 temas y se reparte en **Control y dominio**, **Pase** y **Regate y conducción**. Sus temas no cambian de id, solo de área.

### Control y dominio del balón (10 temas existentes, en 3 bloques)

| Bloque | Temas (ids actuales) | Ejercicios |
|---|---|---|
| Dominio | `hab-coordinacion-balon`, `hab-tecnica`, `hab-suela` | `tec-toques`, `hab-tecnica-cuadrado`, `reg-suela` |
| Recepción | `hab-control-suelo`, `hab-control-aereo`, `hab-control-orientado`, `hab-primer-toque`, `hab-recepcion-perfilada` | `tec-control-orientado`, `hab-control-aereo-pared`, `hab-giros-espalda` + etiquetas |
| Proteger y girar | `hab-proteccion`, `hab-giros` | `hab-proteccion-suela`, `hab-giros-espalda` |

### Pase (nuevo): los 10 apartados pedidos

Los apartados «Ambas piernas» y «Bajo presión» no son temas nuevos: son **vistas cruzadas** (ejercicios de pase que además llevan `hab-pierna-menos-habil` o `hab-bajo-presion`). Así no se duplica nada.

| Apartado | Cómo se implementa | Ejercicios que ya lo cubren (versión principal, no solo progresión) | Estado |
|---|---|---|---|
| Pase corto | tema nuevo `pas-corto` | `tec-pared-pases` (4 m), `tec-rondo`, `hab-paredes-movimiento`, `tac-pared` | Cubierto |
| Pase largo | tema nuevo `pas-largo` | — (`por-pies-pared` llega a 7 m solo como progresión) | **Falta** |
| Interior | tema nuevo `pas-interior` | `tec-pared-pases` | Cubierto (1) |
| Exterior | tema nuevo `pas-exterior` | — (el exterior solo aparece en tiro y conducción) | **Falta** |
| Suela | tema nuevo `pas-suela` | — (la suela aparece en control y protección, nunca para pasar) | **Falta** |
| De primera | tema nuevo `pas-primera` | `tac-pared`, `fin-pared-tiro` (devolución a un toque) | Parcial: solo dentro de combinaciones |
| Paredes | `hab-paredes` (existente, pasa a Pase) | `hab-paredes-movimiento`, `tac-pared`, `fin-pared-tiro` | Cubierto |
| Precisión | tema nuevo `pas-precision` | `tec-pared-pases` (zona marcada en la pared) | Cubierto (1) |
| Bajo presión | vista: Pase ∩ `hab-bajo-presion` | `tec-rondo` | Cubierto (1) |
| Ambas piernas | vista: Pase ∩ `hab-pierna-menos-habil` | `tec-pared-pases`, `hab-pierna-menos-habil` | Cubierto |

`hab-pase` (existente) queda como «Fundamentos del pase».

### Regate y conducción (4 temas existentes)

`hab-conduccion`, `hab-regate`, `hab-fintas`, `hab-cambio-ritmo` → `reg-zigzag`, `reg-1v1`, `hab-fintas-cono`, `hab-cambio-ritmo`, y `tiro-tras-regate` por etiqueta. `hab-pierna-menos-habil` y `hab-bajo-presion` pasan a ser **filtros transversales** («Con las dos piernas», «Con rival encima») disponibles en todos los fundamentos con balón.

### Defensa (nueva)

| Tema propuesto | Qué es | Hoy |
|---|---|---|
| `def-posicion` Posición y distancia | Perfil, apoyos y distancia al atacante | **Falta** |
| `def-temporizar` Temporizar y orientar | Frenar al rival y llevarlo hacia la banda | **Falta** |
| `def-robo` Robo e interceptación | Entrada, anticipación y cortar líneas de pase | **Falta** |
| `def-1v1` 1 contra 1 defensivo | Defender a un atacante que busca la portería | **Falta** (en `reg-1v1` hay defensor, pero la ficha solo enseña a atacar) |
| `tac-defensa` Coberturas y ayudas (existente) | Presión y cobertura en pareja | `tac-cobertura` |
| `def-presion-perdida` Presión tras pérdida | Reaccionar al perder el balón | Parcial: `tac-1v1-porteros` |

### Táctica (colectiva, ya existe)

`tac-combinaciones`, `tac-rotaciones`, `tac-transiciones` (y `tac-defensa` se comparte con Defensa). Faltan salida de balón contra presión y portero-jugador (el concepto existe en Conceptos, pero no hay ejercicio).

### Juego real (nuevo, vista transversal)

Los ejercicios no se mueven: siguen en su área y aparecen aquí por un tema-etiqueta `jue-situacion`.

| Situación | Ejercicios que ya existen | Estado |
|---|---|---|
| 1 contra 1 | `reg-1v1`, `fin-1v-portero`, `tac-1v1-porteros`, `por-salida-1v1` | Cubierto |
| Rondos y posesión | `tec-rondo` | Cubierto |
| 2 contra 2 | `res-2v2`, `tac-cobertura` | Cubierto |
| Superioridad 2 contra 1 / 3 contra 2 | — | **Falta** (fundamental en fútbol sala) |
| Juego reducido con porteros (3v3, 4v4) | — (`res-2v2` usa porterías de conos) | **Falta** |
| Balón parado: saque de banda, córner | — | **Falta** |
| Finalizar con defensor | `tiro-espacio-reducido` | Cubierto |

## 3. Cómo se encuentra desde Entrenar y Biblioteca

**Entrenar** (móvil):

```
┌───────────────────────────────┐
│ ¿Qué quieres entrenar hoy?    │
│ CON BALÓN                     │
│ [Control 11] [Pase 6]         │
│ [Regate 7]   [Tiro 12]        │
│ SIN BALÓN Y EN EQUIPO         │
│ [Defensa 1·pocos] [Táctica 5] │
│ [Juego real 8]                │
│ ESPECÍFICO                    │
│ [Portero 5] [Físico 26]       │
│ Mente y Flow →                │
└───────────────────────────────┘
```
- Las cifras del boceto son el total actual de la biblioteca, contando temas principales y etiquetas (un ejercicio puede estar en varios fundamentos).
- Cada tarjeta dice cuántos ejercicios son **posibles hoy** con las personas y el material elegidos, y avisa con honestidad cuando hay pocos.
- La página de un fundamento muestra sus apartados como fichas horizontales (en Pase, los 10 apartados), con su número de ejercicios y el estado vacío explicado («Todavía no hay ejercicios de pase largo»).

**Biblioteca:**
- Primera fila: fichas de fundamento (no un desplegable). Segunda fila: apartados del fundamento elegido.
- Filtros transversales: «Con las dos piernas», «Con rival encima», **«Solo / en pareja / en grupo»** y «Con portero». Hoy la búsqueda por número de personas no existe y es lo primero que necesita quien entrena solo.
- La ficha de un ejercicio muestra su ruta («Pase › De primera») y enlaza al concepto relacionado (pared, suela…).

## 4. Decisiones (aprobadas el 2026-11-19)

1. **Sesión de un fundamento:** usará ejercicios con ese fundamento como tema principal **o secundario**, siempre que sean relevantes, sin duplicar ejercicios y respetando participantes, porteros, material, dificultad, duración y reglas deportivas. Si se queda corta, avisa (ya lo hace).
2. **`tiro-segundo-palo` corregido:** era un centro cruzado sin devolución, no una pared. Pierde `hab-paredes` y gana `tiro-movimiento`, con el mismo id, la misma categoría y el mismo historial. Por eso Pase pasa de 7 a 6 ejercicios.
3. **Filtro Solo / En pareja / En grupo aprobado**, más «Solo los que necesitan portero».
4. Se conservan todos los ids y las rutas, especialmente `/entrenar/habilidad`.
5. Cambian pruebas que fijan la estructura actual (`tests/unit/taxonomia.test.ts`, `tests/e2e/areas.spec.ts`) y la regla categoría → área, que pasa a admitir varias áreas por categoría (`tecnica` → Control o Pase).

## 5. Faltantes reales, por prioridad (ejercicios nuevos para la fase de ampliación)

> **Estado (lote 1 de la ampliación, 2026-11):** hechos 1–5, 7, 11 y 13 (más «Perfil defensivo y desplazamientos», para entrenar la defensa solo). Pendientes: 6, 8, 9, 10 y 12, previstos para el lote de Juego real. Ver `docs/AMPLIACION.md`.

Ninguno repite uno existente. Entre paréntesis, el mínimo de personas.

**Alta**
1. Pase largo raso y cambio de orientación (2; solo, con pared y 10–12 m libres).
2. Pase con el exterior en carrera (1 con pared).
3. Pase con la suela al compañero que llega (2).
4. Posición defensiva y temporización: orientar hacia la banda (2).
5. Robo e interceptación de líneas de pase (3).
6. Superioridad 2 contra 1 hasta finalizar (3; mejor con portero).

**Media**
7. 1 contra 1 defensivo con portería (2).
8. Salida de balón contra presión con el portero (4 + portero).
9. Juego reducido 3 contra 3 con porteros (6 + 2).
10. Saque de banda y córner: 2 o 3 variantes básicas (3).

**Baja**
11. Rombo de pases a un toque (4): hoy el pase de primera solo aparece dentro de combinaciones.
12. Portero-jugador (5 + portero, avanzado).
13. Defensa en inferioridad 1 contra 2 (3).

**No hacen falta ejercicios nuevos** para pase corto, interior, paredes, precisión, ambas piernas ni bajo presión. Basta con etiquetar los existentes. Para precisión es mejor ampliar la progresión de `tec-pared-pases` (dianas a 4, 6 y 8 m) que crear una ficha casi igual.
