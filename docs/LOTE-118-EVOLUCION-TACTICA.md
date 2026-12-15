# Lote 118: evolución táctica y entrenador que aprovecha la guía

Fecha: 2026-12-15. Rama `main`, sin push, despliegue ni integración de ramas. No ha habido ninguna llamada real a Gemini.

## Cómo leer este informe

| Etiqueta | Significado |
|---|---|
| **[Verificado]** | Comprobado con pruebas automáticas reales en este equipo (unitarias, E2E, build) o con fuentes ya verificadas. |
| **[Revisado]** | Revisado por mí contra el reglamento ya documentado en la app y el resto de fichas. No es una validación profesional. |
| **[Pendiente profesional]** | Necesita la revisión de un entrenador titulado. |
| **[Simulado]** | Medido sin modelo real: dice qué recibiría Gemini, no cómo respondería. |

## 1. Estado inicial

- **HEAD:** `058359e` (lote 117), sobre `c64eaa0` y `27add3b`.
- **Árbol de trabajo:** solo tus cambios pendientes, que no he tocado: Mente y Flow, audio, `AGENTS.md`, `.agents/`, `.gitignore` y `registros-validacion/`.
- **Ramas:** las `codex/*` y sus worktrees siguen como estaban. La rama D (`codex/auditoria-entrenador`, `e70426b`) solo se ha leído.
- **Herramientas:** Vitest, `tsc`, ESLint, `next build`, Playwright con axe-core y `curl` para comprobar URLs.
  - No hay NVDA ni JAWS instalados. El Narrador de Windows existe, pero no se puede manejar ni escuchar desde las pruebas.

## 2. Auditoría de los 47 temas

La lectura completa, campo a campo, se hizo en el lote 117. En este lote he contrastado las 47 fichas con la lista de comprobación del encargo y he buscado contradicciones y huecos entre ellas.

**Resultado:**

- **Contradicciones:** ninguna.
  - El 4-0 se describe igual en `pos-*`, `sis-40` y en la ficha nueva de defensa.
  - Las disposiciones del portero-jugador (3-2 o 2-1-2 en ataque; rombo, cuadrado o 1-3 en defensa) coinciden con los casos documentados.
- **Terminología:** «media pista» (guía) y «presión media» (fichas defensivas de Conceptos) eran la misma altura con dos nombres. Ahora se dice explícitamente. **[Revisado]**
- **Clasificación:** ningún tema mal clasificado. El bloque «Leer el juego» pasa a llamarse «Leer el juego y el partido» porque ahora incluye la estrategia de partido.
- **Defensa individual, zonal y mixta:** no tienen ficha en la guía. Las fichas defensivas de Conceptos ya las explican, y la guía enlaza a ellas desde `dm-alturas`, `dm-segun-sistema` y `lec-leer-rival`. He decidido no duplicarlas.
- **Huecos reales, medidos con la batería del apartado 6** (preguntas sin ninguna ficha adecuada):
  - cómo defender cada sistema rival;
  - cómo leer al rival (su sistema, su tipo de defensa, cuándo acelerar o pausar);
  - el plan de partido (preparación, ajustes y final).

## 3. Contenido nuevo

| Ficha | Bloque | Qué cubre |
|---|---|---|
| `dm-segun-sistema` | Defensa | Defender contra el 3-1 (quitar la referencia del pívot), el 4-0 (seguir o entregar a quien corta, proteger el centro) y el 2-2 (tapar el vertical y la diagonal). Recuerda que el ataque cambia de dibujo durante la jugada. |
| `lec-leer-rival` | Lectura | Reconocer su ataque y su defensa (al hombre o en zona, con un desmarque largo como prueba), sus espacios y cuándo acelerar o pausar. |
| `lec-plan-partido` | Lectura | Dos o tres claves por partido, situaciones especiales preparadas, ajustes de uno en uno y gestión del final ganando o perdiendo. |

- La guía pasa de 47 a **50 temas**.
- Cada ficha nueva enlaza solo con lecciones, ejercicios, jugadas, situaciones y conceptos que existen; la prueba de enlaces lo comprueba.
- Las tres llevan «Si no sale», y `dm-segun-sistema` también «Cuándo no conviene». Ahora tienen «Si no sale» 36 temas y «Cuándo no conviene» 33.
- **[Revisado]** **[Pendiente profesional]**

## 4. Decisiones tácticas: «Piensa la jugada»

**Formato nuevo** (`guia-escenarios.ts`), en 6 fichas y con 15 opciones en total:

- qué está pasando y qué mirar;
- varias opciones, cada una con su ventaja, su riesgo y lo que puede responder el rival;
- qué hacer si falla y qué aprendizaje deja.

**Escenarios:**

- `sis-40`: atacar en 4-0 contra una defensa de media pista (el ejemplo del encargo).
- `sis-31`: el pívot recibe de espaldas.
- `dm-segun-sistema`: un atacante corta en el 4-0; seguirlo o entregarlo.
- `tr-contraataque`: tres contra dos.
- `at-contra-presion`: presión al hombre en vuestra salida.
- `lec-ritmo-marcador`: ganando por uno, con cinco faltas y contra el portero-jugador.

**Criterios de redacción:**

- Ningún escenario impone una única respuesta: el título de la lista dice «más de una puede valer».
- No describen partidos reales.
- Nivel de evidencia «P».

**[Revisado]** **[Pendiente profesional]**

**Dónde aparece:**

- En la ficha visible: un bloque «Piensa la jugada», con encabezado de nivel 4 bajo el título de la ficha. Revisado a 360 y 1280 px, sin desbordamiento.
- En el documento que recibe Gemini: la situación, las opciones con su riesgo y el aprendizaje. Además, ahora el documento incluye «Cuándo no conviene» y «Si no sale», con un máximo de 1600 caracteres por ficha.

## 5. Casos reales

- **Casos nuevos:** no he añadido ninguno. Hacerlo con hechos verificables exige leer y contrastar cada fuente, y no lo he podido garantizar en esta sesión. Prefiero no presentar casos sin verificar.
- **Comprobación de las fuentes existentes:** he pedido cada URL de las 14 fuentes que usan los 18 casos.
  - Las 10 del FIFA Training Centre responden 200.
  - Las 4 de uefa.com (S61–S64) no dieron una página: tres no respondieron a la petición automática y una (S63) terminó en una redirección 301 sin contenido. Eso no demuestra que se hayan retirado, pero no puedo confirmarlas.
- **Estructura:** los casos siguen separando hecho (con fuente obligatoria), análisis y propuesta, con certeza y límites. `casos-tacticos.test.ts` lo vigila.

## 6. Evaluación simulada de Gemini

**[Simulado]** El detalle completo, regenerable, está en `docs/EVALUACION-GEMINI.md`. Lo produce `tests/unit/evaluacion-gemini.test.ts` con el mismo código que `atenderFlujo`, hasta justo antes de llamar al modelo.

**Tres baterías:**

| Batería | Contenido | Uso |
|---|---|---|
| Ajuste | 45 preguntas sueltas, en 11 categorías, y 3 conversaciones con 12 preguntas de seguimiento | Para afinar la búsqueda |
| Control | 20 preguntas escritas después | Su primera medición dio un 60 %. Después se corrigieron clases de fallos generales que mostró, así que ya no es ciega |
| Ciega | 10 preguntas escritas antes de medir esas correcciones | No se ha usado para ajustar nada. **Es la cifra honesta** |

**Resultados:**

| Medida | Antes (lote 117) | Ahora |
|---|---|---|
| Ajuste: ficha correcta recibida (camino completo) | 65 % | 100 % |
| Ajuste: tipo de pregunta (breve o desarrollo) correcto | 74 % | 100 % |
| Ajuste: seguimiento en conversaciones | 42 % | 100 % |
| Ajuste: pertinencia de las fichas enviadas | 74 % | 83 % |
| Solo búsqueda en la guía, ajuste (45) | 34 | 44 |
| Solo búsqueda en la guía, control (20) | 13 | 20 |
| **Solo búsqueda en la guía, ciega (10)** | **4** | **6** |
| Caracteres de contexto por pregunta (media) | 1683 | 2722 |

**Fallos de la batería ciega, sin corregir a propósito:**

- «¿Cómo defiendo un contraataque de dos contra uno?»: trae las fichas de contraataque y no la de defender en inferioridad.
- «¿Qué hago cuando el pívot rival se da la vuelta?»: trae la ficha del pívot atacante, no la de defenderlo.
- «Nos cuesta mucho llegar al área rival»: no trae fichas de ataque posicional.
- «¿Cómo coordino al portero con los defensas?»: no trae fichas de porteros.

Todas tienen la misma raíz: la búsqueda no entiende la perspectiva (quién ataca y quién defiende) cuando no hay un verbo explícito. Es la mejora pendiente más clara.

**Qué ha cambiado:**

- **Búsqueda:**
  - pesos por rareza de cada palabra;
  - raíces y sinónimos de juego;
  - expresiones de dos palabras;
  - anclas: un sistema, el portero-jugador o el pívot nombrados traen su ficha, la de ataque o la de defensa según el verbo, y no cuentan si están negados («no tengo pívot»);
  - perspectiva: «me presionan» o «me defienden» la dice quien ataca, y «el rival tiene el balón» es una pregunta de defensa;
  - los bloques especializados solo compiten si la pregunta habla de lo suyo;
  - la segunda ficha solo entra si se acerca a la primera.
- **Contexto:** las preguntas de seguimiento usan el hilo hasta tres preguntas atrás, y las largas o de seguimiento pueden llevar tres fichas.
- **Tipo de pregunta:** las de «cómo», las hipótesis («¿y si…?», «¿qué cambiarías…?») y las peticiones de explicación se tratan como preguntas de desarrollo.
- **Instrucciones (`flujo-3`):**
  - concretar con puestos, zonas y señales, y evitar consejos genéricos;
  - si falta un dato, responder para el caso habitual y decir qué cambiaría;
  - no imponer una sola opción cuando la ficha trae varias.

**Lo que no se ha medido:**

- La calidad de lo que Gemini redactaría: claridad, contradicciones, invenciones, adaptación del nivel. Sin llamadas reales, no se puede.
- El efecto de las instrucciones `flujo-3`.

La matriz mide si Gemini recibe el conocimiento correcto, que es requisito para que razone bien, pero no prueba que lo haga. **No afirmo que Gemini responda mejor: afirmo que recibe mejor información.**

## 7. Conexión con otros módulos

- **Ficha visible:** cada ficha nueva lleva a la Cancha, a «Decide tú», a Academia y a ejercicios. Los escenarios dan el paso intermedio entre entender y practicar.
- **Gemini:** cita la ficha y su enlace `/conceptos#guia-<id>`, que abre directamente esa ficha (desde el lote 116).
- **Sin duplicar:** no hay módulos nuevos ni funciones repetidas, y la IA propia no se ha tocado.

## 8. Auditoría de la rama D (solo lectura; no integrada)

**Situación de la rama:**

- **Nombre y punto:** `codex/auditoria-entrenador`, en `e70426b`.
- **Worktree:** `C:/Users/david/.codex/worktrees/entrenador-dual`.
- **Base:** `ef3b0a6` (lote 65, 2026-12-08), con 3 commits propios. `main` va **59 commits** por delante.
- **Tamaño:** 18 archivos, +533 y −49 líneas.

**Qué aporta:**

1. **`conversacion-local.ts` (IA propia):** seguimiento local en el chat sin conexión.
   - Entiende «Explícame el 3-1» → «¿Y cómo se defiende?» → «¿Qué hace el cierre?», con textos propios para el 3-1, el 4-0 y el 2-2.
   - Responde «Dame un ejemplo» o «¿Qué errores evitar?» con la lección del turno anterior.
2. **`consulta-ficha.ts`:** consulta exacta por título («qué material necesito para…», «qué errores evitar en…», «de qué depende la decisión en…»).
3. **`entrenador-servicio.ts`:**
   - añade al contexto de la ruta clásica la ficha consultada y el tema de la lección reconstruido con las tres últimas preguntas;
   - las respuestas del historial pueden tener hasta 4000 caracteres;
   - `MAX_TEXTO_TOTAL` pasa a `limites-conversacion.ts`.
4. **`/api/entrenador`:** `mismoOrigen` compara el `origin` completo (esquema, servidor y puerto), no solo el servidor. Es más estricto.
5. **Service worker:** tolera fallos de la caché en tiempo de ejecución (`intentarCache`); la instalación sigue exigiendo la precarga completa.
6. **`EntrenadorIA.tsx`:** guarda el tema local entre turnos y abre los enlaces del chat a través del service worker cuando no hay conexión.

**Qué duplica o choca con `main`:**

- Los textos de sistemas de `conversacion-local.ts` repiten, con otras palabras, lo que hoy está en `sis-31`, `sis-40`, `sis-22` y `dm-segun-sistema`. Integrarlos tal cual crearía dos fuentes que pueden divergir.
- La reconstrucción del tema en el servidor es para la ruta clásica. La ruta progresiva ya tiene `esSeguimiento` y `contextoFlujo` con la guía, así que se solaparían.
- **Conflictos reales** (`git merge-tree` contra `058359e`, sin cambios en este lote): `asistente.ts`, `entrenador-servicio.ts`, `EntrenadorIA.tsx`, `tests/e2e/entrenador.spec.ts` y `tests/e2e/offline.spec.ts`.

**Riesgos de integrarla:**

- Modifica la IA propia (`asistente.ts` y el chat local), que está protegida: necesita tu autorización expresa.
- `asistente.ts` ha cambiado mucho desde el lote 65 (lotes 66–115): el orden de intenciones habría que revisarlo a mano.
- El cambio de `origin` podría rechazar peticiones legítimas detrás de un proxy que termine TLS si la URL interna llega con otro esquema. Hay que comprobarlo en el despliegue real.

**Plan propuesto, por pasos y con autorización:**

1. Rama nueva desde `main`, copiando a mano (sin merge ni cherry-pick):
   - la tolerancia de caché del service worker y sus pruebas. Riesgo bajo;
   - y, tras comprobar el proxy, la comprobación de origen en las dos rutas.
2. `consulta-ficha.ts` como módulo de dominio con sus pruebas, usado primero solo como contexto del servidor.
3. **Con autorización sobre la IA propia:** `conversacion-local.ts`, sacando los textos de sistemas de la guía (no duplicarlos), y su integración en la vía local de `EntrenadorIA.tsx` junto al aviso de estado y las respuestas incompletas del lote 117.
4. Enlaces del chat sin conexión a través del service worker y la prueba PWA de D adaptada a `offline.spec.ts`.
5. **Pruebas:** unitarias completas, `offline` (con el service worker controlando la página y la caché HTTP vacía), `entrenador`, `entrenador-flujo`, `entrenador-accesible` y `entrenador-generativo` con un servidor nuevo por archivo, y build.

**Recomendación: adaptar por partes, no integrar tal cual.** Los pasos 1 y 2 aportan sin tocar la IA propia. Los pasos 3 y 4 son valiosos para el uso sin conexión, pero requieren tu decisión y conviene rehacerlos sobre el `main` actual.

## 9. Accesibilidad

- **[Verificado] con el árbol de accesibilidad de Chromium y axe**, en `tests/e2e/entrenador-accesible.spec.ts` y `guia-tactica.spec.ts`:
  - mientras Gemini escribe hay una sola región de estado con la espera, y la burbuja que crece no es una región viva (no se lee trozo a trozo);
  - «Detener respuesta» es el siguiente elemento enfocable después del campo;
  - el estado final se anuncia («Respuesta de Gemini lista.»);
  - el escenario se abre con teclado, cuelga del título de su ficha (h3 → h4) y no tiene violaciones de axe.
- **No verificado: lectura real con un lector de pantalla.**
  - Lo que falta: con NVDA (gratuito) o el Narrador, recorrer `/entrenador` con Gemini simulado.
  - Qué comprobar: que se anuncia «Esperando a Gemini…», que no se lee el texto mientras crece, que «Detener respuesta» se anuncia como botón, que al detener se anuncia «se ha quedado a medias» y que la respuesta final se puede leer.
  - Y en `/conceptos#guia-sis-40`: el recorrido por encabezados hasta «Piensa la jugada».

## 10. Pruebas (resultados exactos)

| Prueba | Resultado |
|---|---|
| Unitarias | 3351 pasan + 1 pendiente, 96 archivos (incluidas 6 nuevas de evaluación y 2 nuevas de instrucciones) |
| `tsc --noEmit` y ESLint (`src`, `tests`, script de medición) | Limpios |
| `next build` | Correcto |
| E2E `entrenador-flujo` (simulado) | 4/4 en móvil y escritorio |
| E2E `entrenador-accesible` (simulado, nueva) | 1/1 en móvil y escritorio |
| E2E `entrenador-generativo` (simulado) | 4/4 en móvil y escritorio |
| E2E `entrenador` (IA propia y selector) | 8/8 en móvil y escritorio |
| E2E `guia-tactica` | 3/3 en móvil y escritorio (1 nueva) |
| E2E `offline` | 13/13 en móvil |
| E2E `responsive` | 7/7 en móvil |
| E2E `formacion` | 6/6 en móvil |
| E2E `centro-tactico` | 24/24 en móvil |

**Incidencias durante la validación, explicadas:**

- La prueba de teclado nueva falló primero por dos carreras con la respuesta simulada, que dura menos de un segundo. Ahora comprueba el orden de foco en un solo paso síncrono.
- Después falló porque el modo simulado admite 6 preguntas por minuto y era la séptima de su archivo. Va en su propio archivo; los límites no se han tocado.
- También hubo fallos por reutilizar un servidor que yo había dejado abierto. Se repitió todo con un servidor nuevo por archivo.

**Sin cambios:** la IA propia (`asistente*.ts`, `eleccion-entrenador.ts`), el selector, `/api/entrenador`, `entrenador-servicio.ts` y `EntrenadorIA.tsx`. Este lote no añade conflictos con C ni con D.

## 11. Matriz de calidad

| Área | Estado | Verificado | Revisado | Pendiente |
|---|---|---|---|---|
| Fichas nuevas (3) | Hechas | Enlaces y estructura | Contenido táctico | Revisión profesional |
| Escenarios (6) | Hechos | Render, teclado y axe | Opciones y riesgos | Revisión profesional |
| Decisiones (36 «Si no sale» y 33 «Cuándo no conviene») | Hechas | Cobertura | Textos | Revisión profesional |
| Búsqueda para Gemini | Mejorada | Baterías simuladas (ciega 4 → 6 de 10) | Fallos de la batería ciega analizados | Perspectiva sin verbo explícito |
| Instrucciones `flujo-3` | Hechas | Pruebas de que están en las instrucciones | Redacción | Efecto real [Autorización] |
| Casos reales | Sin cambios | 10/14 fuentes accesibles | — | 4 fuentes de UEFA por confirmar a mano; casos nuevos con fuentes |
| Rama D | Analizada | `merge-tree` | Plan por pasos | Tu decisión |
| Accesibilidad | Mejorada | Árbol accesible y axe | — | Prueba con lector de pantalla real |

## 12. Riesgos y limitaciones

- **Sobreajuste:** la búsqueda se afinó con la batería de ajuste y luego con clases de fallos del control. La única medida ciega tiene 10 preguntas: es una muestra pequeña.
- **Reglas a mano:** los sinónimos, las raíces y las anclas habrá que mantenerlos al añadir fichas. La prueba de no regresión frente al lote 117 ayuda.
- **Más contexto:** cada pregunta envía de media un 62 % más de caracteres (unos 2700, por debajo de 1000 tokens). Es más contenido útil, pero sigue sin medirse con Gemini real.
- **Sin modelo real:** nada de este informe mide la calidad de las respuestas de Gemini.

## 13. Recomendaciones para el lote 119

1. **Con tu autorización,** medir con Gemini real: `scripts/medir-gemini.mjs` y un muestreo de respuestas a la batería ciega, puntuadas con una rúbrica (corrección, uso de las fichas, concreción, honestidad).
2. **Perspectiva en la búsqueda** (quién ataca y quién defiende) para los cuatro fallos de la batería ciega, midiendo con una batería ciega nueva y más grande (al menos 30 preguntas).
3. **Revisión profesional** de las 3 fichas nuevas, los 6 escenarios y los textos de decisión.
4. **Rama D:** decidir sobre los pasos 1–2 del plan, que no tocan la IA propia.
5. **Prueba manual con NVDA o el Narrador** siguiendo el guion del apartado 9.
6. **Casos reales nuevos** solo con fuentes leídas y contrastadas, empezando por confirmar a mano las 4 fuentes de UEFA.

## Corrección (lote 119)

En el apartado 8, el «paso 1» del plan para la rama D (la tolerancia del service worker a fallos de caché) **ya estaba en `main`**: entró con el commit `ab3680d`, de la rama de estabilidad offline. `scripts/sw-plantilla.js` es idéntico en `main` y en D. No era una aportación pendiente de D. Detalle en `docs/LOTE-119-INTELIGENCIA-TACTICA-OFFLINE.md`.
