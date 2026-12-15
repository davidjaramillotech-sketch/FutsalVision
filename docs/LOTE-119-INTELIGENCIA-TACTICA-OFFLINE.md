# Lote 119: inteligencia táctica, entrenador más preciso y experiencia sin conexión

Fecha: 2026-12-15. Rama `main`. **No hubo push, despliegue ni integración de ramas.** No hubo ninguna llamada real a Gemini.

## 1. Estado inicial

- **HEAD:** `547f007` (lote 118). Su contenido está implementado tal como se describió: 50 temas, «Piensa la jugada», evaluación simulada y búsqueda del lote 118.
- **Pendientes del usuario, que no he tocado:** Mente y Flow, audio, `AGENTS.md`, `.agents/`, `.gitignore` y `registros-validacion/`. En `docs/AVANCE.md`, el bloque de Mente sigue sin incluir en ningún commit.
- **Rama D** (`codex/auditoria-entrenador`, `e70426b`): sin cambios desde el lote anterior. Ahora va **60 commits** por detrás de `main`.
- **Herramientas:** Vitest, `tsc`, ESLint, `next build`, Playwright con axe-core y Chromium.
  - No hay NVDA ni JAWS. El Narrador de Windows está instalado, pero no se puede manejar ni escuchar desde las pruebas.

## 2. Cambios realizados

| Área | Cambio |
|---|---|
| Búsqueda táctica | Modelo de perspectiva general: lado de cada ficha y lado de la pregunta según quién hace la acción. Números relativos a quien pregunta y números con letra. |
| Gemini | Lado estimado en las instrucciones; estructura de decisión para las situaciones de juego; consulta de fichas por título; instrucciones `flujo-4`; lado y situación en las métricas. |
| Rama D | Paso 1: ya estaba en `main` (ver el apartado 7). Paso 2: adaptado como `ficha-por-titulo.ts`, solo para Gemini. |
| Sin conexión | E2E nueva que usa el contenido de aprendizaje sin red. La videoteca ya no crea un aviso accesible por cada vídeo. |
| Aprendizaje | Las fichas de la guía enlazan sus vídeos relacionados, con «(necesita conexión)». Matiz de defensa mixta en «Leer al rival». |
| Revisión profesional | Cuaderno generado desde los datos: `docs/REVISION-PROFESIONAL-GUIA.md`. |
| Evaluación real | Procedimiento, rúbrica y script preparados: `docs/EVALUACION-GEMINI-REAL.md`, `scripts/evaluar-gemini-real.mjs`. No se ha ejecutado. |

## 3. Interpretación táctica: quién ataca y quién defiende

La causa de fondo de los fallos del lote 118 era que la búsqueda solo reconocía la defensa por un puñado de verbos («defender», «frenar»). No sabía quién hacía la acción.

**Solución general** (`guia-tactica.ts`):

1. **Lado de cada ficha** (`ladoFicha`):
   - ataque: las fichas de ataque, los sistemas, recuperar y contraatacar, el portero-jugador y los saques a favor;
   - defensa: las de defensa, «al perder el balón», defender el balón parado, y la colocación, las paradas y las salidas del portero;
   - neutral: posiciones, lectura, físico, elegir sistema, reglas y «atacar sin regalar contraataques», que es equilibrio y sirve a los dos lados.
2. **Lado de la pregunta** (`ladoPregunta`), según quién es el sujeto de la acción:
   - primera persona defensiva («neutralizo», «paramos», «robamos») o atacante («salgo», «aprovecho», «llegar al área»);
   - el rival como sujeto de una acción de ataque («el rival utiliza…», «su ala nos gana», «el pívot rival…», «me tiran»): quien pregunta defiende;
   - el rival como sujeto de una acción defensiva sobre nosotros («me presionan», «nos roban», «el rival está cerrado»): quien pregunta ataca.
   - Si las señales empatan o no hay ninguna, **no se fuerza ningún lado**.
3. **Puntuación:** las fichas del lado de la pregunta valen ×1,35; las del lado contrario, ×0,6; las neutrales no cambian. Las anclas (sistemas, pívot, portero-jugador) eligen la ficha de ataque o la de defensa según el lado.
4. **Números relativos:** «dos contra uno» es superioridad para quien ataca e inferioridad para quien defiende. Los números con letra cuentan. «Uno contra uno» es un duelo, no una igualdad numérica de equipo.

En la conversación, si la pregunta es de seguimiento, el lado se estima con la pregunta anterior y la actual.

## 4. Batería ciega del lote 119

- **Composición:** 32 preguntas sueltas y 2 conversaciones (6 turnos).
- **Contenido:**
  - ataque, defensa y preguntas ambiguas;
  - 4-0, 3-1 y 2-2;
  - transiciones, portero-jugador, presión y estrategia;
  - finales de partido y seguimientos.
- **Independencia:** se escribió **antes** de cambiar la búsqueda. De su medición inicial solo miré el total. El ajuste se hizo exclusivamente con las baterías anteriores.

| Medida | Lote 117 | Lote 118 | Lote 119 |
|---|---|---|---|
| Búsqueda en la guía (32 sueltas) | 22 | 22 | **25** |
| Recorrido completo: ficha correcta (38 casos) | — | 27 (71 %) | **31 (82 %)** |
| Seguimiento en conversaciones (6) | — | 6 | 6 |
| Pertinencia de las fichas enviadas | — | 66 % | 71 % |

**Hallazgo:** con preguntas nuevas, la búsqueda del lote 118 **no mejoraba a la del 117** (22 y 22). Su mejora en el lote anterior era sobreajuste. La del lote 119 sí mejora con preguntas que no ha visto, aunque de forma moderada.

**Fallos que siguen, sin corregir a propósito para no contaminar la batería** (detalle en `docs/EVALUACION-GEMINI.md`):

- «Me están presionando arriba»: la forma progresiva «están presionando» no anula la regla de «arriba» como altura defensiva.
- «El portero rival juega adelantado»: no trae «Finalizar» (portero adelantado: colocar o picar).
- «Su cierre sube mucho al ataque, ¿cómo lo aprovecho?»: no relaciona el hueco que deja con la transición.
- «El rival nos roba siempre en la banda»: no trae la salida contra la presión.
- «Su ala nos gana el uno contra uno»: no trae coberturas y ayudas.
- «Último defensor contra dos»: trae contraataque en vez de inferioridad. La forma «contra dos», sin el primer número, no se reconoce.
- «Perdemos el balón y nos pillan descolocados»: «perdemos» no se reconoce como señal de defensa.

## 5. Gemini

- **Lado:** el servidor le dice el lado estimado como «interpretación (puede fallar)»; si no está claro, le pide el caso habitual y qué cambiaría desde el otro lado.
- **Situaciones de juego** («vamos ganando…», «me presionan…», «¿qué hago si…?»): ahora piden desarrollo, con los apartados:
  - **Qué pasa**, con el problema táctico;
  - **Opciones**, cada una con ventaja, riesgo y respuesta del rival;
  - **Qué haría yo**, con su porqué;
  - **Si no sale**.
- **Fichas nombradas por su título:** un ejercicio, una situación o una ficha de la guía nombrados en la pregunta van al contexto. Un ejercicio lleva su objetivo, material, errores y progresiones.
- **Contexto:** comprobado que una pregunta nueva después de una conversación del 4-0 no arrastra las fichas del 4-0.
- **Coste:** el contexto medio por pregunta sube (unos 3100 caracteres en la ciega 119), porque las situaciones reciben más fichas. La pertinencia del control bajó del 88 % al 85 % por esa misma razón.

## 6. Qué se ha evaluado de forma simulada y qué no

- **Simulado** ([Mock], sin modelo):
  - qué fichas recibe Gemini y su pertinencia;
  - el tipo de pregunta;
  - el lado y la continuidad;
  - que las instrucciones contienen la estructura pedida.
- **No evaluado:** la calidad de lo que Gemini escribe. La evaluación real está preparada:
  - procedimiento y rúbrica de 7 criterios en `docs/EVALUACION-GEMINI-REAL.md`;
  - las 38 peticiones de la batería ciega en `tests/evaluacion/preguntas-reales.json`;
  - el script `scripts/evaluar-gemini-real.mjs`, que exige `--confirmo`, un servidor y una ruta de salida.
- **Necesita tu autorización** porque gasta cuota.

## 7. Rama D: adaptación selectiva

- **Paso 1 (service worker): no había nada que adaptar.** La tolerancia a fallos de caché (`intentarCache`) ya está en `main` desde el commit `ab3680d` («PWA: tolerar fallos de caché…», de la rama de estabilidad offline). Hoy `scripts/sw-plantilla.js` es idéntico en `main` y en D. La prueba «usa la red si falla una lectura en caché…» ya la cubre.
  - **Corrección:** el informe del lote 118 se equivocó al presentarla como una aportación pendiente de D.
- **Paso 2 (consulta por título): adaptado** como `src/domain/ficha-por-titulo.ts`.
  - **Una sola fuente:** lee las fichas publicadas (ejercicios, situaciones y guía) y no copia ningún texto.
  - **Más precisa que la de D:** no depende de una frase fija («qué material necesito para…»), basta con que la pregunta nombre la ficha. No cuenta títulos de menos de 12 caracteres. No elige nada si un título se repite.
  - **Solo para Gemini:** la IA propia no la usa.
  - **Nombre distinto** del archivo de D, para que no choquen si algún día se integra.
- **No adaptado:**
  - `conversacion-local.ts` y los cambios en `asistente.ts`: tocan la IA propia;
  - los cambios de `EntrenadorIA.tsx` y de `/api/entrenador` (comprobación de origen), que son zonas protegidas;
  - `MAX_RESPUESTA` y el traslado de `MAX_TEXTO_TOTAL`;
  - las pruebas de D.
- **Conflictos con D y C:** los mismos que antes (5 archivos con D, 2 documentos con C). Este lote no toca ninguno de los archivos en conflicto.

## 8. Videoteca sin conexión: estado real

- **No hay ningún vídeo local en la app:** `public/` ocupa 75 KB, sin archivos `.mp4` ni `.webm`. Los 140 recursos de la videoteca son de otros autores (YouTube, TikTok, FIFA y similares) y se ven con conexión. El reproductor propio (`ReproductorVideo`) está preparado, pero ninguna ficha tiene vídeo propio. Las demostraciones son animaciones de la app y funcionan sin red.
- **Ya estaba bien:** la videoteca abre sin conexión, se puede buscar y leer qué enseña cada vídeo, «Ver el vídeo» se desactiva y un aviso lo explica. Las lecciones y ejercicios enlazados funcionan, y ningún vídeo externo se presenta como disponible sin red.
- **Corregido:** cada tarjeta de vídeo tenía su propio `role="status"`. Al perder la conexión, un lector de pantalla podía leer decenas de avisos seguidos. Ahora el texto sigue visible en cada tarjeta, pero los avisos son solo los de la pantalla. Una E2E impide que vuelva a pasar.
- **No aplicable hoy:** descargas interrumpidas, almacenamiento lleno o duplicados de archivos pesados, porque no hay vídeos que descargar.
- **Para el futuro:** si se añaden vídeos o audios locales (por ejemplo, el audio de Mente), el service worker guardaría la respuesta completa y no atiende peticiones parciales (`Range`). El avance y retroceso en el reproductor podría fallar sin red. Habrá que revisarlo entonces, sin tocar ahora el trabajo de audio.

## 9. Funcionamiento sin conexión

| Función | Sin conexión | Comprobado |
|---|---|---|
| Guía táctica: búsqueda, ficha y «Piensa la jugada» | Sí | E2E nueva `offline-aprendizaje` |
| Cancha: jugada paso a paso | Sí | E2E nueva |
| Lecciones | Sí | E2E nueva y `offline` |
| Biblioteca: favoritos y comparación | Sí | `offline` (lote 106) |
| Entrenar y guardar sesión | Sí | `offline` |
| IA propia | Sí | `offline` (lote 95) |
| Videoteca: consulta | Sí | E2E nueva |
| Videoteca: ver vídeos | No (externos), avisado | E2E nueva |
| Entrenador Gemini | No; se marca como dependiente de la red y responde la IA propia | `offline` y `entrenador` |
| Enlaces a vídeos desde la guía | Necesitan conexión, y así se indica | E2E de la guía |

## 10. Aprendizaje

- **Recorrido completo desde la ficha** (lote 116): comprenderla, ver una situación, analizar sus opciones, verla en la cancha, hacer un ejercicio y comprobar lo aprendido en «Decide tú».
- **Nuevo en este lote:** los vídeos relacionados. Las 50 fichas tienen al menos uno, enlazado a la videoteca y con «(necesita conexión)».
- **Pendiente: «Preguntar al entrenador» con la pregunta ya escrita.** Exige cambiar `EntrenadorIA.tsx`, que también modifica D. Queda pendiente de tu decisión sobre D.
- **Consistencia del contenido:** sin contradicciones nuevas. Matizado en «Leer al rival»: si unos defensores siguen y otros entregan, es una defensa mixta.

## 11. Accesibilidad

**Verificado con Chromium y axe:**

- 0 violaciones en 16 rutas a 360 y 1280 px;
- ningún área táctil por debajo de 24 px en los 5 anchos intermedios;
- un solo aviso de estado mientras Gemini escribe, y «Detener» justo después del campo (lote 118);
- los avisos de la videoteca sin red, ya no uno por vídeo.

**No verificado con un lector de pantalla real.** Guía manual para NVDA (gratuito) o el Narrador (Win + Ctrl + Intro):

1. **`/entrenador`, solo con teclado:**
   - el selector se anuncia como grupo de opciones con «Entrenador Futsal Vision» y «Gemini»;
   - con Gemini en modo simulado, al preguntar se oye «Esperando a Gemini…» y no se lee el texto mientras crece;
   - Tab lleva a «Detener respuesta», anunciado como botón;
   - al detener se oye «se ha quedado a medias», y al terminar, «Respuesta de Gemini lista»;
   - la respuesta se puede leer con las flechas.
2. **Errores:** sin conexión, que se anuncie el indicador de conexión y que el entrenador propio responda.
3. **`/conceptos#guia-sis-40`:**
   - la navegación por encabezados (tecla H) llega del título de la ficha (h3) a «Piensa la jugada» (h4);
   - los enlaces de cada grupo se anuncian con su texto.
4. **`/biblioteca/videos` sin conexión:** que se oiga un único aviso y que «Ver el vídeo» se anuncie como no disponible.
5. **Anotar:** qué se oye, qué falta y qué sobra en cada paso.

## 12. Resultados de pruebas

| Prueba | Resultado |
|---|---|
| Unitarias | 3364 pasan + 1 pendiente, 97 archivos |
| `tsc --noEmit` y ESLint (`src`, `tests` y los dos scripts) | Limpios |
| `next build` | Correcto |
| E2E `entrenador-flujo` | 4/4 en móvil y escritorio |
| E2E `entrenador-generativo` | 4/4 en móvil y escritorio |
| E2E `entrenador-accesible` | 1/1 en móvil y escritorio |
| E2E `entrenador` (IA propia y selector) | 8/8 en móvil y escritorio |
| E2E `guia-tactica` | 4/4 en móvil y escritorio (1 nueva) |
| E2E `videoteca` | 7/7 en móvil y escritorio |
| E2E `videos` | 4/4 en móvil |
| E2E `offline-aprendizaje` (nueva) | 3/3 en móvil y escritorio |
| E2E `offline` (incluye el service worker) | 13/13 en móvil |
| E2E `responsive` | 7/7 en móvil |
| E2E `centro-tactico` (cancha) | 24/24 en móvil |
| E2E `formacion` | 6/6 en móvil |
| E2E `lecciones` | 5/5 en móvil |
| E2E `demostraciones` | 11/11 en móvil |
| E2E `app` | 8/9 en la batería; la que falló (captura de pantalla a los 45 s, con poca memoria) pasa aislada (2/2) |
| Barrido de 7 anchos y 16 rutas | Sin desbordamiento; axe sin violaciones a 360 y 1280 px |

- Las E2E se ejecutaron con un worker y un servidor nuevo por archivo.
- Una prueba nueva (`offline-aprendizaje`) falló una vez porque yo contaba mal las regiones de estado: no incluía el contador de resultados, que es legítimo. Ahora comprueba que ninguna tarjeta de vídeo tenga aviso propio.

## 13. Problemas pendientes

- Los 7 fallos de la batería ciega 119 (apartado 4).
- La evaluación real de Gemini y su rúbrica, que necesitan tu autorización.
- La prueba con un lector de pantalla real.
- La revisión profesional del cuaderno `docs/REVISION-PROFESIONAL-GUIA.md`.
- «Preguntar al entrenador» con la pregunta ya escrita, pendiente de la decisión sobre D.
- Las peticiones parciales (`Range`) del service worker, si algún día hay vídeo o audio locales.

## 14. Archivos

- **Producción:**
  - `src/domain/guia-tactica.ts`: perspectiva y números;
  - `src/domain/entrenador-flujo.ts`: lado, situación, fichas nombradas y `flujo-4`;
  - `src/domain/ficha-por-titulo.ts` (nuevo);
  - `src/domain/guia-especificos.ts`: matiz de defensa mixta;
  - `src/components/GuiaTactica.tsx`: vídeos relacionados;
  - `src/components/VideoExterno.tsx`: avisos accesibles.
- **Pruebas y evaluación:**
  - `tests/unit/perspectiva-y-fichas.test.ts` y `tests/unit/revision-profesional.test.ts` (nuevos);
  - `tests/unit/evaluacion-gemini.test.ts`;
  - `tests/evaluacion/` (batería 119, búsqueda congelada del lote 118, preguntas para la evaluación real);
  - `tests/e2e/offline-aprendizaje.spec.ts` (nuevo) y `tests/e2e/guia-tactica.spec.ts`.
- **Documentos y scripts:**
  - este informe;
  - `docs/EVALUACION-GEMINI.md` (regenerado), `docs/EVALUACION-GEMINI-REAL.md` y `docs/REVISION-PROFESIONAL-GUIA.md`;
  - `scripts/evaluar-gemini-real.mjs`;
  - la nota de corrección en `docs/LOTE-118-EVOLUCION-TACTICA.md`;
  - la sección del lote en `docs/AVANCE.md`.
- **Sin tocar:** la IA propia, el selector, `entrenador-servicio.ts`, `EntrenadorIA.tsx`, `/api/entrenador`, el service worker, Mente y Flow, y el audio.

## 15. Commits

Un commit local con los cambios de este lote (ver `git log`). No incluye cambios ajenos.

## 16. Push y despliegue

No se ha hecho push, despliegue ni integración de ninguna rama.

## 17. Próximos pasos recomendados

1. **Con tu autorización:** la evaluación real con `scripts/evaluar-gemini-real.mjs` y la rúbrica.
2. **Perspectiva en la búsqueda:**
   - formas progresivas («están presionando»), «perdemos» y «contra dos» sin el primer número;
   - el hueco que deja un rival que sube.
   - Medirlo con una **batería ciega nueva**: la del lote 119 ya está vista.
3. **Decidir sobre `EntrenadorIA.tsx` y la rama D,** para añadir «Preguntar al entrenador» desde la ficha con la pregunta ya escrita.
4. **Revisión profesional** con el cuaderno y **prueba con NVDA o el Narrador** con la guía del apartado 11.
