# Registro de avance

Para continuar el trabajo sin repetirlo. Un apartado por lote: qué se hizo, qué se probó y qué falta.
Los registros completos de cada ejecución quedan en `registros-validacion/` (fuera de Git).

## Cómo validar en este equipo (poca memoria)

1. `npx tsc --noEmit`, `npx eslint`, `npx vitest run`.
2. `npm run build` (genera el service worker).
3. Playwright archivo por archivo y proyecto por proyecto, con `--workers=1`.

## Lote 1: Pase, Defensa y Recuperación — cerrado

- **Hecho:** 14 ejercicios (63 → 77), 12 demostraciones, página `/recuperacion`, sesión por fundamento; revisión y correcciones descritas en `AMPLIACION.md`.
- **Pruebas:** TypeScript y ESLint sin errores ni avisos; 1076 unitarias (+1 `todo`); build correcto; e2e en móvil y escritorio: recuperación, demostraciones, app, áreas, recorridos, sesión persistente y guía sobre el build final; responsive, offline y sesión-robustez sobre el build previo a las correcciones (no tocan sus rutas).
- **Commit:** «Ampliación (lote 1): Pase, Defensa y Recuperación».
- **Pendiente:** `rec-movilidad-columna` y `rec-cadera-90-90` sin demostración (el modelo de figura no puede representarlas).
- **Siguiente:** Juego real.

## Lote 2: Juego real — cerrado

- **Hecho:** 11 situaciones de partido (77 → 88) con su esquema 2D: 2 contra 1, pívot de espaldas, 2c2 y 3c3 con porteros, 3c2, 4c3, 4c4 condicionado, salida de presión, transición 3c2 + 2c1, presión tras pérdida y finalización perseguido. Temas nuevos `tac-superioridades`, `tac-juego-reducido`, `tac-salida-presion`; entran en el fundamento Juego real y en su sesión. Todas dicen que no se pueden hacer solo y proponen otro trabajo.
- **Archivos:** `ejercicios-juego-real.ts`, `esquemas-juego-real.ts`, `tests/unit/ampliacion-lote2.test.ts`.
- **Pruebas:** TypeScript y ESLint limpios; 1191 unitarias (+1 `todo`); build; e2e móvil y escritorio de demostraciones, recorridos, áreas, responsive, offline y app (12/12). Revisión visual de capturas en móvil sin errores de consola.
- **Pendiente:** revisión de un entrenador titulado; ejercicios de balón parado y portero-jugador.
- **Siguiente:** Defensa colectiva.

## Lotes 3 a 7 — cerrados (commit conjunto, 2026-11-30)

El 2026-11-29 el sistema detuvo por falta de memoria la tanda e2e del lote 3. El 2026-11-30 se completó la validación sobre el build final, por tandas y en primer plano: **13 suites e2e en móvil y escritorio, 261 pruebas en verde y 1 omitida a propósito** (registros `V2` a `V6`). La suite nueva `lecciones` tenía dos selectores ambiguos propios (no fallaba la app); se afinaron sin quitar comprobaciones. Los lotes van en un solo commit porque comparten `taxonomia.ts`, `fundamentos.ts`, `ejercicios.ts`, `esquemas.ts` y `Academia.tsx`.

| Lote | Contenido | Archivos principales | Verificado |
|---|---|---|---|
| 3 · Defensa colectiva | 7 ejercicios (88 → 95) con esquema: basculación, cambio de marca, repliegue, segundo palo, pívot, rombo, presión alta. Temas `def-basculacion`, `def-repliegue`, `def-presion` | `ejercicios-defensa-colectiva.ts`, `esquemas-defensa-colectiva.ts`, `ampliacion-lote3.test.ts` | tsc, eslint, unitarias, build, capturas, e2e `demostraciones` (14/14) |
| 4 · Microlecciones | 23 lecciones en `/lecciones` (4 niveles, 8 temas) con pregunta razonada; enlazadas desde Academia, fundamentos, fichas, Conceptos y menú. Fuente S24 (reglas 2026-27) | `lecciones.ts`, `vistas/Leccion*.tsx`, `app/lecciones/`, `lecciones.test.ts`, `e2e/lecciones.spec.ts` | tsc, eslint, unitarias, build, revisión móvil (axe 0, sin desbordamiento, sin errores de consola) |
| 5 · Centro táctico | 9 jugadas nuevas (9 → 18), ficha por jugada (objetivo, claves, errores, práctica), filtro por tipo, «ver todas», 4 situaciones «Decide tú» (12 consecuencias); 3 ejercicios de balón parado y portero-jugador (95 → 98) | `escenas-ampliacion.ts`, `fichas-tacticas.ts`, `decisiones.ts`, `DecideTu.tsx`, `CanchaTactica.tsx`, `ejercicios-balon-parado.ts`, `centro-tactico.test.ts` | tsc, eslint, unitarias, build, revisión móvil |
| 6 · Demostraciones | 3 esquemas (`vel-reaccion`, `hab-tecnica-cuadrado`, `tiro-espacio-reducido`): 89 de 98 con demostración | `esquemas-pendientes.ts` | unitarias, build, capturas |
| 7 · Recuperación y Entrenar | Señales de alarma marcables que detienen la rutina; «Por qué» de cada ejercicio en la sesión | `recuperacion.ts`, `vistas/Recuperacion.tsx`, `motivos.ts`, `motivos.test.ts` | tsc, eslint, unitarias, build, revisión móvil de Recuperación (no de Entrenar) |

**Revisión de solo lectura (tras los lotes 2–7), corregida:** regla del expulsado (no vuelve; entra un sustituto); 10 jugadas y esquemas en los que un pase o tiro atravesaba a un rival o al portero (ahora lo vigila `tests/unit/trayectorias.test.ts`); último defensor mal colocado en la presión alta; 2 contra 1 que pasaba demasiado tarde; lecciones mal asignadas a Tiro; texto y repetición de «Decide tú»; una errata. Además, en la sesión por fundamento los ejercicios principales van ya antes que los secundarios de cualquier foco. Estas correcciones tocan también archivos del lote 2 (`esquemas-juego-real.ts`) y del lote 1 (`sesion.ts`).

**Estado final de las comprobaciones ligeras:** TypeScript y ESLint limpios; 1516 unitarias (+1 `todo`); build correcto (165 páginas en el service worker). Registros `N5` a `N10` en `registros-validacion/`.

**Cómo correr las e2e en este equipo:** tandas de 2–4 suites en primer plano (cada una arranca y cierra su servidor); en segundo plano el sistema puede detenerlas por falta de memoria.

**Pendientes conocidos:** 9 ejercicios sin demostración (documentados en `calidad-demostraciones.test.ts`); progreso de lecciones sin guardar (requiere cambiar la persistencia y las copias, con pruebas de compatibilidad); posiciones secundarias, espacio disponible e historial en la selección de la sesión; ningún contenido revisado por entrenador ni fisioterapeuta; la skill global `futsal-research-evidence` no registra S24 (no se tocó la configuración global).

## Lote 8: Portero — cerrado (2026-11-30)

- **Investigación:** manual de porteros de FIFA (S4) leído en los capítulos de técnica y planes de sesión; páginas de The FA descartadas como respaldo (solo vídeo, no visto). Ver `INVESTIGACION.md`.
- **Hecho:** 10 ejercicios de portero (98 → 108; portero 5 → 15): arco y colocación, salir y volver, la cruz, apertura en X, desvío a banda, atrapar y reiniciar, saque con la mano, segundo balón, segundo palo y juego con pies bajo presión. Temas `por-figuras` y `por-saque`. 8 esquemas y 2 ilustraciones de frente (cruz y apertura en X): 99 de 108 con demostración.
- **Archivos:** `ejercicios-portero.ts`, `esquemas-portero.ts`, `gestos-portero.ts`, `ampliacion-portero.test.ts`.
- **Pruebas:** tsc, ESLint, 1617 unitarias (+1 `todo`), build, revisión visual, e2e demostraciones, áreas y offline en móvil y escritorio (46/46).
- **Pendiente:** revisión de un entrenador de porteros; caída desde de pie (necesita otra vista de la figura).
- **Siguiente:** técnica individual (control, protección, fintas, pase y tiro con una sola variante).

## Lote 9: Técnica individual y juegos técnicos — cerrado (2026-12-02)

- **Origen:** lote escrito y sin confirmar al final de la sesión anterior; se revisó el contenido y se validó antes de confirmarlo.
- **Hecho:** 9 ejercicios (108 → 117) con demostración: mirar antes de recibir, posesión 4c4 con comodín, protección alrededor del cono, 2c2 con calle lateral, pase de primera contra pared, triángulo con señal, control con suela y tiro, juego de zonas 3c1 con tiro rápido, pasar para avanzar 3c2. Fuentes S25–S28 (FIFA Training Centre, leídas completas; los montajes son propios). Control orientado y protección ya se pueden entrenar en solitario.
- **Archivos:** `ejercicios-tecnica.ts`, `esquemas-tecnica.ts`, `ampliacion-tecnica.test.ts`.
- **Pruebas:** tsc y ESLint limpios; 1719 unitarias (+1 `todo`); build (184 páginas en el service worker); e2e de demostraciones, áreas y offline en móvil y escritorio con 1 worker (24 + 22 en verde). Registros `W1-*`.

## Lote 10: Arquitectura del aprendizaje — cerrado (2026-12-02)

- **Hecho:** primera experiencia completa de estudiar → responder → explicación → practicar → registrar → conservar → recordar. Progreso de lecciones guardado (campo opcional `DatosApp.aprendizaje`, sin migración y compatible con copias antiguas y nuevas); estado por lección derivado de las sesiones reales; repaso espaciado; sesión centrada en una lección (`/entrenar?leccion=`); práctica pendiente que abre la sesión habitual; «Tu siguiente paso» en Inicio; etiqueta de estado en cada tarjeta de lección. Detalle en `ARQUITECTURA.md`.
- **Archivos:** `aprendizaje.ts`, `almacenamiento.ts`, `copia.ts`, `sesion.ts`, `motivos.ts`, `vistas/Leccion.tsx`, `Lecciones.tsx`, `Entrenar.tsx`, `Inicio.tsx`; pruebas `aprendizaje.test.ts`, `aprendizaje-sesion.test.ts`, `e2e/aprendizaje.spec.ts`.
- **Pruebas:** tsc y ESLint limpios; 1769 unitarias (+1 `todo`) con casos de datos antiguos, valores dañados (el almacén conserva el original), copia con hash, copia antigua y combinación; build; e2e en móvil y escritorio: aprendizaje + lecciones (12), copias + sesión persistente + app (134 en total con regresión), axe sin infracciones. Registros `W2-*`.
- **Pendiente:** la valoración propia de cómo salió cada ejercicio (más allá de series hechas y esfuerzo), mostrar el progreso de lecciones en `/estadisticas`, y que un resumen del aprendizaje viaje en la copia legible por personas (hoy va en el JSON).
- **Siguiente:** motor de entrenamiento personalizado (posiciones secundarias, historial, carga reciente) con explicación de cada decisión.

## Lote 11: Motor de entrenamiento personalizado — cerrado (2026-12-02)

- **Hecho:** `personalizacion.ts` (señales con puntos, texto y fuente: perfil, historial, evaluaciones, criterio general); la sesión ordena los ejercicios posibles por esas señales; posiciones secundarias en el perfil (opcional, compatible); «Por qué» con fuente y «Ojo» con avisos; desplegable «Cómo se ha preparado esta sesión» (datos usados y datos que faltan). Tabla de señales en `ARQUITECTURA.md`.
- **Pruebas:** 18 unitarias del motor (cada señal, falta de datos, estancamiento solo con dos medidas, orden por fecha, ninguna sesión con ejercicios excluidos durante 28 días, menos repeticiones tras ayer, sesión más suave tras fatiga alta, validación de posiciones secundarias); e2e nuevas de personalización (4 × 2 proyectos); regresión e2e de app, recorridos, áreas, aprendizaje, sesión persistente, robustez, guía, responsive y copias (en verde; se acotó un selector de `app.spec.ts` que ahora tenía dos «Cierre»). tsc, ESLint y build limpios; 1787 unitarias (+1 `todo`). Registros `W3-*`.
- **Pendiente:** espacio disponible como dato del perfil (requiere clasificar el espacio de cada ejercicio); resultados de los ejercicios (cómo salió) como señal; participantes y porteros ya filtran, pero no ordenan; ningún umbral está validado por un entrenador.
- **Siguiente:** ampliar ejercicios reales (defensa 1c1 y temporización, físico y prevención, finalización) con fuentes comprobadas.

## Lote 12: Físico, pase y sistemas — cerrado (2026-12-02)

- **Investigación:** FIFA Futsal Fitness Manual 2024 (S29, descargado y leído en su sección de sesiones y en partes de las demandas del partido), sesión «1-3 system» (S30) y revisión S10 leída en métodos y resultados (se actualiza a «consulta»). Tres sesiones de sistemas más leídas y sin usar. Ver `INVESTIGACION.md`. Se descartaron cuatro ideas por duplicar ejercicios existentes.
- **Hecho:** 8 ejercicios (117 → 125): reacción al color y sprint, sprint y frenada controlada, calentamiento neuromuscular de 10 minutos, resistir la rotación con banda, sentadilla a una pierna con el pie trasero apoyado (avanzado), pase con el interior a una diana, multibalón con contacto visual y «elige el balón y ataca 4 contra 2» (avanzado). Primer ejercicio de Estabilidad con banda y primeros de nivel avanzado en Físico. Fuentes S29 y S30.
- **Demostraciones:** 4 con demostración real (3 esquemas nuevos y el calentamiento, que reúne cuatro gestos existentes); 4 sin ella y **documentadas como pendientes** en `calidad-demostraciones.test.ts` (banda, silla, varios balones, dos balones: el modelo no los dibuja con fidelidad). 103 de 125 con demostración.
- **Pruebas:** tsc y ESLint limpios; 1837 unitarias (+1 `todo`), incluidas las de física y colisiones de los esquemas nuevos; build (192 páginas en el service worker); e2e de demostraciones, áreas y offline en móvil y escritorio (24 + 36 en verde); revisión visual en móvil de los esquemas nuevos (se acortó una etiqueta tapada por el jugador). Registros `W4-*`.
- **Pendiente:** revisión de un entrenador y de un profesional de la preparación física; ilustraciones del gesto para antirrotación y sentadilla a una pierna; permitir varios balones en los esquemas.
- **Siguiente:** centro táctico (jugadas con las sesiones de sistemas leídas) y «Decide tú».

## Lote 13: Centro táctico (sistemas) — cerrado (2026-12-02)

- **Hecho:** 2 jugadas nuevas (18 → 20): «Pívot: proteger, girar y tirar» (3-1, con cobertura atrás) y «Contra marcaje al hombre: vaciar el centro y entrar» (4-0), cada una con su ficha pedagógica (objetivo, claves, errores, práctica); 1 situación «Decide tú» nueva (4 → 5): «Pívot de espaldas», con tres consecuencias explicadas. Fuentes S31 y S32 (FIFA Training Centre, páginas leídas completas).
- **Archivos:** `escenas-sistemas.ts`, `decisiones-sistemas.ts`, `fichas-tacticas.ts`, `tests/e2e/centro-tactico.spec.ts`.
- **Pruebas:** las comprobaciones generales de física, solapes y trayectorias (que no deja atravesar a rivales ni portero) pasan para las dos jugadas y las tres ramas; 1859 unitarias (+1 `todo`); tsc, ESLint y build limpios; e2e nuevas del centro táctico (3 × 2 proyectos) y regresión de app y responsive (32). Registros `W5-*`. Se corrigió la geometría de las jugadas hasta pasar esas pruebas (un jugador atravesaba a otro; el que pasaba no era el más cercano al balón).
- **Pendiente:** jugadas de 2-2 con 1 contra 1 por banda, 1-3, presión y repliegue, inferioridades y balón parado ampliado; revisión de un entrenador de las consecuencias de «Decide tú».
- **Siguiente:** academia y conceptos (microlecciones nuevas) y recuperación.

## Lote 14: Reglamento 2026-27 — cerrado (2026-12-02)

- **Hecho:** se verificaron contra el texto oficial 2026-27 (S24, en vigor desde el 22-10-2026) las 8 afirmaciones de reglas de la app (cancha, jugadores, tiempo, 4 segundos, faltas acumuladas, balón, saque de banda y de meta): todas correctas. Los 6 conceptos de reglas pasan de S1 (2025-26) a S24 y ganan matices verificados (reducciones de dos minutos, lugar de lanzamiento de la sexta falta, rebote del balón); la lección de saques añade que el techo también da saque de banda. Detalle en `INVESTIGACION.md`.
- **Límite:** la edición 2025-26 ya no se puede descargar (403), así que no se comparó entre ediciones; no se leyó el reglamento completo.
- **Pruebas:** tsc, ESLint, 1859 unitarias, build y e2e de lecciones y app en móvil y escritorio (26) en verde. Registros `W6-*`.

## Lote 15: Microlecciones de sistemas — cerrado (2026-12-02)

- **Hecho:** 2 microlecciones (23 → 25): «Pívot: proteger, girar o descargar» y «Marcaje al hombre: vaciar y entrar», enlazadas con las jugadas del lote 13, ejercicios y lecciones relacionadas. Fuentes S31 y S32.
- **Pruebas:** tsc, ESLint, 1865 unitarias (+1 `todo`), build y **todas** las suites e2e en móvil y escritorio: tandas A (52) y B (133, 1 omitida a propósito) el 2026-12-02 (`W7-*`). La tanda C se cortó al terminar la sesión (fallos en cascada a 0 ms); se repitió archivo por archivo y pasó completa (94/94, `W8-*`).
- **Siguiente:** recuperación guiada por duración.

## Lote 16: Regate, duelos y repliegue (vídeo especializado) — cerrado (2026-12-02)

- **Investigación:** tres vídeos de futsal en YouTube (S33–S35), transcripción automática leída completa; **imágenes no vistas**. Método y descartes en `INVESTIGACION.md`.
- **Hecho:** 5 ejercicios (125 → 130) con esquema propio: pie a pie y recorte, frenar con la suela y arrancar, duelo a un balón lanzado, 2 contra 1 a la portería elegida con repliegue y 3 contra 3 con cambio al fallar.
- **Motor corregido:** tras una sesión reciente con mucha carga, la sesión podía llevar *más* trabajo intenso (solo reordenaba). Ahora no entra ningún ejercicio intenso y se avisa; la prueba lo exige.
- **Pruebas:** tsc, ESLint, 1941 unitarias (+1 `todo`), build, capturas en móvil de los 5 esquemas y e2e de demostraciones, personalización, app, áreas, recorridos y offline en móvil y escritorio. Un tiempo agotado en «la navegación lleva a todas las pantallas» (0,75 GB libres) no se reprodujo en 4 repeticiones. Registros `W9-*`.
- **Pendiente:** revisión de un entrenador; la sesión no avisa por qué quedan fuera los intensos más allá del mensaje general.
- **Siguiente:** microlecciones de defensa 1 contra 1 y de 3 contra 2.

## Lote 17: Academia, 1 contra 1, inferioridad, regate, remate y portero — cerrado (2026-12-03)

- **Hecho:** 12 microlecciones (26 → 38) con representación ya existente, ejercicios enlazados y pregunta razonada: control orientado, ángulo del portero, 1 contra 1 defensivo, interceptar, regatear, elegir remate, repliegue, córner, tercer hombre, defender al pívot, defender en inferioridad y salida del portero. Campo nuevo de **prerrequisitos** (mapa en `lecciones.ts`, sin bloquear nada, sin datos nuevos guardados), mostrado en la lección con «ya la has respondido».
- **Archivos:** `lecciones.ts`, `components/Prerrequisitos.tsx`, `vistas/Leccion.tsx` (solo importar y colocar el componente), `lecciones-prerrequisitos.test.ts`, `e2e/lecciones.spec.ts`. La prueba de lecciones de «Tiro» pasa a esperar también «elegir-remate».
- **Pruebas:** tsc, ESLint, 1992 unitarias (+1 `todo`), build y e2e de lecciones y aprendizaje en móvil y escritorio (14/14). Registros `L17-*`.
- **Fuentes:** contexto S3, S4, S24, S25, S26, S28, S34, S35; textos propios, práctica de campo [P].
- **Posible conflicto con `codex/copias-concurrencia` (`8538c4f`):** esa rama cambia 2–3 líneas de `Leccion.tsx` (guardar con `actualizar` asíncrono); aquí se añaden dos líneas en otras zonas. No se ha fusionado.
- **Siguiente:** ejercicios de defensa, técnica y portero.

## Lote 18: Marcaje, coberturas, salto de presión y fintas — cerrado (2026-12-03)

- **Investigación:** S36–S40 (transcripciones automáticas leídas; imágenes no vistas). Detalle en `INVESTIGACION.md`.
- **Hecho:** 6 ejercicios (130 → 136) con esquema propio, enlazados desde cinco lecciones.
- **Archivos:** `ejercicios-marcaje-fintas.ts`, `esquemas-marcaje-fintas.ts`, `fuentes.ts`, `lecciones.ts`, `ampliacion-marcaje-fintas.test.ts`.
- **Pruebas:** tsc, ESLint, 2061 unitarias (+1 `todo`), build; capturas en móvil de los 6 esquemas en 4 instantes (sin errores de consola ni desbordamiento); e2e de demostraciones, app, áreas, recorridos y personalización en móvil y escritorio (59, 1 omitida a propósito). Registros `L18-*`.
- **Pendiente:** revisión de un entrenador.
- **Siguiente:** técnica y finalización poco cubiertas, y portero.

## Lote 19: El «pasito» del portero, pies del portero y dos finalizaciones — cerrado (2026-12-04)

- **Investigación:** S41–S43 (transcripciones automáticas leídas completas; imágenes no vistas). Detalle en `INVESTIGACION.md`.
- **Hecho:** 4 ejercicios (136 → 140) con esquema propio: pasito antes del tiro, pisar y cambiar de pie, pase atrás con la suela y tiro de primera, y banda-corte-tiro. Enlazados desde dos lecciones de portero.
- **Archivos:** `ejercicios-portero-finalizacion.ts`, `esquemas-portero-finalizacion.ts`, `fuentes.ts`, `lecciones.ts`, `ampliacion-portero-finalizacion.test.ts`.
- **Pruebas:** tsc, ESLint, 2107 unitarias (+1 `todo`), build; capturas de los 4 esquemas en 4 instantes (se corrigió la orientación del atacante, que terminaba de lado a la portería); e2e de demostraciones, app, recorridos, personalización y lecciones en móvil y escritorio (59 pasan, 1 omitida a propósito). Registros `L19-*`.
- **Fallo intermitente:** en «desde Entrenar se llega a un área» (móvil) la lista de áreas tardó más de 5 s en aparecer con 0,47 GB libres. El archivo repetido dos veces dio 20/20; no se cambió la prueba. Si reaparece, mirar la hidratación de `/entrenar` en equipos lentos.
- **Pendiente:** revisión de un entrenador de porteros.

## Lote 20: Táctica defensiva y «Decide tú» — cerrado (2026-12-04)

- **Hecho:** 4 jugadas (20 → 24): bascular en bloque, 1 contra 2 temporizando, aislar al ala y repliegue 3 contra 2, cada una con ficha (objetivo, claves, errores y ejercicios que existen). 3 situaciones «Decide tú» (5 → 8): lado lejano, reacción tras perder y dejar espacio al compañero.
- **Fuentes:** dibujos y textos propios, práctica de campo [P]; S3 solo como contexto. No se ha visto vídeo para este lote.
- **Archivos:** `escenas-defensa.ts`, `decisiones-defensa.ts`, `escenas.ts`, `decisiones.ts`, `fichas-tacticas.ts`, `e2e/centro-tactico.spec.ts`.
- **Pruebas:** tsc, ESLint, 2159 unitarias (+1 `todo`), build; capturas en móvil de las 4 jugadas y las 9 ramas (se corrigieron tiros por dentro del portero, un pase a través de un jugador, una carrera de 9,5 m/s y dos finales con el balón sin dueño); e2e de centro táctico, app y recorridos (35 pasan, 1 omitida a propósito). Registros `L20-*`.
- **Pendiente:** revisión de un entrenador; con 24 jugadas la lista de la cancha táctica empieza a ser larga (valorar agruparla).
- **Siguiente:** personalización (explicar el aviso de carga) y ejercicios de físico.

## Lote 21: El aviso de carga dice con qué datos — cerrado (2026-12-04)

- **Hecho:** el aviso «terminó con mucha carga» ahora indica cuándo fue la sesión, la fatiga y el esfuerzo que lo activaron. No cambia la selección de ejercicios ni los datos guardados.
- **Archivos:** `sesion.ts`, `personalizacion.ts` (se exporta `hace`), `personalizacion.test.ts` (2 pruebas, vistas fallar antes).
- **Pruebas:** tsc, ESLint, 2161 unitarias (+1 `todo`), build y e2e de personalización (7/8; el caso restante cayó con `ERR_NETWORK_IO_SUSPENDED` y repetido pasa en móvil y escritorio).

## Lote 22: Control aéreo, equilibrio con pases y saque de banda — cerrado (2026-12-04)

- **Hecho:** 3 ejercicios (140 → 143) con esquema propio: controlar un lanzamiento y salir por una puerta, devolver pases a la pata coja y saque de banda jugado atrás con tiro. Enlazados desde las lecciones de saques y de control orientado.
- **Fuentes:** el saque de banda cita S24 (reglas comprobadas en el lote 14). Los otros dos no citan ninguna fuente: práctica de campo [P] sin respaldo propio.
- **Archivos:** `ejercicios-control-balon-parado.ts`, `esquemas-control-balon-parado.ts`, `ejercicios.ts`, `esquemas.ts`, `lecciones.ts`, `ampliacion-control-balon-parado.test.ts`.
- **Pruebas:** tsc, ESLint, 2196 unitarias (+1 `todo`), build, capturas de los 3 esquemas (se añadió la línea de banda) y e2e de demostraciones y lecciones en móvil y escritorio (24/24). Registros `L22-*`.
- **Límite de la representación:** vista desde arriba; la altura del balón y el apoyo a una pierna los explican los pasos.

## Ramas de Codex pendientes de integrar (revisado 2026-12-04, sin fusionar)

| Rama | Commit | Toca |
|---|---|---|
| `codex/copias-concurrencia` | `8538c4f` | almacén, copias, respaldo y cinco vistas; hace asíncronos `actualizar`, `guardarBorrador` y `descartarBorrador` |
| `codex/estabilidad-offline` | `ab3680d` | `scripts/generar-sw.ts`, `scripts/sw-plantilla.js`, `offline.spec.ts`, `service-worker.test.ts`, `ARQUITECTURA.md` |

`git merge-tree` no detecta conflictos de texto con `main` (`00ba378`) ni entre las dos. Eso **no** prueba que funcionen juntas: falta ejecutar la suite sobre la fusión. Sus correcciones **no** están en `main`.

## Lote 23: Buscador de la biblioteca — cerrado (2026-12-04)

- **Hecho:** cada palabra se busca por separado y en cualquier orden, un plural encuentra el singular («paredes» → «pared») y también se busca en la categoría. Los filtros, la búsqueda y la paginación se conservan al volver de una ficha, solo en memoria: no se guarda nada en el equipo y al recargar se empieza de cero.
- **Archivos:** `domain/busqueda.ts` (nuevo), `vistas/Biblioteca.tsx`, `busqueda.test.ts` (nuevo), `e2e/areas.spec.ts` (una prueba más).
- **Pruebas:** tsc, ESLint, 2202 unitarias (+1 `todo`) con un proceso, build y e2e con un worker en móvil y escritorio: áreas 12/12 y app 18/18 (incluye axe en `/biblioteca`). Registros `L23-*`.
- **Memoria:** la primera compilación falló con «JavaScript heap out of memory» (0,13–0,39 GB de RAM libre). El reintento figura como detenido por Claude Code por memoria crítica, pero sus registros están completos: compilación y las dos e2e terminaron antes, y ningún fuente cambió después, así que no se repitieron.
- **Siguiente (no empezado):** agrupar la lista de la cancha táctica, calentamiento y recuperación, y más demostraciones pendientes.

## Lote 24: Cancha táctica por categorías — cerrado (2026-12-04)

- **Hecho:** filtros y lista agrupada en Ataque (10), Defensa (4), Sistemas (4), Transiciones (3), Balón parado (2) y Portero (1). Enlaces para ir de la lista a la jugada elegida y volver. «Sistemas» es un tipo nuevo (rotación 4-0, 3-1, 2-2 y portero-jugador, antes en Ataque). No cambian IDs, escenas, animaciones ni datos guardados.
- **Archivos:** `fichas-tacticas.ts`, `CanchaTactica.tsx`, `cancha-categorias.test.ts` (nuevo, visto fallar antes), `e2e/centro-tactico.spec.ts` (una prueba más: grupos, filtro, enlaces, desbordamiento y axe).
- **Pruebas:** tsc, ESLint, 2206 unitarias (+1 `todo`), build y e2e con un worker en móvil y escritorio: centro táctico 10, responsive 14, guía 12, app 18, demostraciones 14 y offline 22 (90/90). Captura móvil de la lista sin errores de consola. Registros `L24-*`.
- **Codex:** `codex/copias-concurrencia` (`8538c4f`) y `codex/estabilidad-offline` (`ab3680d`) siguen sin integrar; no se tocaron sus archivos.

## Lote 25: Calentamiento de 5 a 20 minutos — cerrado (2026-12-04)

- **Hecho:** pantalla nueva `/calentamiento` (Academia, menú y «Más»): 5, 10, 15 o 20 minutos, jugador de campo o portero, adaptada a nivel, material y molestias del perfil, con las mismas señales de alarma que Recuperación. Solo usa fichas ya publicadas. El neuromuscular (con saltos) no entra en iniciación ni con molestias en las piernas. No guarda nada.
- **Archivos:** `domain/calentamiento.ts`, `vistas/Calentamiento.tsx`, `app/calentamiento/page.tsx`, `components/SenalesAlarma.tsx` (sacado de Recuperación), `Shell.tsx`, `Academia.tsx`, `Iconos.tsx`, `calentamiento.test.ts` (visto fallar antes), `e2e/calentamiento.spec.ts`, ruta añadida a `app.spec` y `responsive.spec`.
- **Pruebas:** tsc, ESLint, 2238 unitarias (+1 `todo`), build y e2e con un worker en móvil y escritorio: calentamiento 6 (incluye sin conexión con caché HTTP vaciada), recuperación 6, responsive 14, app 18, offline 22, recorridos 9 (+1 omitida a propósito) y guía 12. Captura móvil sin errores de consola. Registros `L25-*`.
- **Base:** orden y minutos son práctica de campo [P]; no se afirma que evite lesiones.
- **Pendiente:** revisión de un preparador físico.

## Lote 26: Dos demostraciones con varios balones — cerrado (2026-12-04)

- **Hecho:** esquemas para «Multibalón: mira a los ojos y pasa» (6 jugadores, 3 balones) y «Elige el balón y ataca 4 contra 2» (6 de campo, 2 porteros, 2 balones). Quedan 11 ejercicios sin demostración (antes 13). El esquema admite ahora hasta 6 balones (antes 1): cambio de contrato deliberado, con su prueba actualizada; las comprobaciones de «sale de los pies» y «no atraviesa a un rival» miran cada balón.
- **Archivos:** `esquemas-dos-balones.ts` (nuevo), `demostraciones.ts`, `VistaEsquema.tsx`, `esquemas.ts`, `ejercicios-fisico-sistemas.ts` (solo `multimedia`), y pruebas `demostraciones`, `calidad-demostraciones`, `trayectorias` y `ampliacion-fisico-sistemas`.
- **Pruebas:** tsc, ESLint, 2260 unitarias (+1 `todo`), build, e2e de demostraciones 14 y lecciones 10 (un worker, móvil y escritorio) y capturas de los dos dibujos en 4 instantes, sin desbordamiento ni errores. Registros `L26-*`.
- **Límite:** cada dibujo muestra una ronda posible, no la única; práctica de campo [P], sin revisión de un entrenador.
- **Siguen sin demostración:** los demás necesitan altura, apoyos o giros que ni la figura ni la vista cenital representan con fidelidad (motivos en `calidad-demostraciones.test.ts`).

## Lote 27: Rutas de aprendizaje y prueba inicial — cerrado (2026-12-05)

- **Hecho:** `/rutas` con 7 recorridos ordenados de las 38 lecciones (todas quedan en alguno), avance calculado de las respuestas y sesiones reales, y botón con el siguiente paso de cada ruta. `/prueba-inicial`: 10 preguntas ya publicadas, una por pantalla, que proponen una ruta y explican los fallos. Enlaces desde Academia, menú y Lecciones.
- **Datos:** no cambia ningún formato. La prueba no guarda nada ni marca lecciones como estudiadas; su resultado vive en memoria.
- **Archivos:** `domain/rutas.ts`, `domain/prueba-inicial.ts`, `vistas/Rutas.tsx`, `vistas/PruebaInicial.tsx`, `app/rutas`, `app/prueba-inicial`, `Shell.tsx`, `Iconos.tsx`, `Academia.tsx`, `Lecciones.tsx`, `rutas.test.ts` (visto fallar antes), `e2e/rutas.spec.ts`, rutas añadidas a `app.spec` y `responsive.spec`. No se toca `Leccion.tsx` (lo modifica Codex).
- **Pruebas:** tsc, ESLint, 2273 unitarias (+1 `todo`), build y e2e con un worker en móvil y escritorio: rutas 6, lecciones 10, aprendizaje 4, responsive 14, app 18 y offline 22. Capturas móviles sin errores (se corrigió una barra vacía que parecía llena). Registros `L27*`.
- **Base:** el orden de las rutas y la regla de la propuesta son criterio propio [P], sin validar con jugadores.

## Lote 28: «Si ves esto, haz esto» y repaso con tarjetas — cerrado (2026-12-05)

- **Hecho:** cada una de las 38 lecciones se explica de una segunda forma (2–3 señales situación → decisión). `/repaso`: tarjetas interactivas con lo estudiado (primero lo fallado) o con una ruta, hasta 12, intercaladas; no puntúa ni guarda. Enlaces desde Academia y Rutas.
- **Contenido:** las señales resumen lo que cada lección ya decía; no añaden reglas ni afirmaciones y comparten su nivel de evidencia.
- **Archivos:** `domain/senales.ts`, `domain/repaso.ts`, `components/OtraForma.tsx`, `vistas/Repaso.tsx`, `app/repaso`, `Leccion.tsx` (solo importar y colocar el componente), `Academia.tsx`, `Rutas.tsx`, `Shell.tsx`, `senales.test.ts`, `e2e/rutas.spec.ts`, rutas en `app.spec` y `responsive.spec`.
- **Pruebas:** tsc, ESLint, 2279 unitarias (+1 `todo`), build y e2e con un worker en móvil y escritorio: rutas 8, lecciones 10, aprendizaje 4, responsive 14 y app 18. Registros `L28-*`.
- **Incidencia:** el equipo entró en suspensión a las 15:40 durante `lecciones` (eventos de energía 42/1) y un caso agotó su tiempo al crear la página; repetido, 10/10.
- **Codex:** `git merge-tree` de `main` con `codex/copias-concurrencia` sigue sin conflictos de texto antes de este commit.

## Lote 29: Puntera, saques del portero, suela, exterior y repliegue — cerrado (2026-12-05)

- **Hecho:** 5 ejercicios (143 → 148), cada uno con dibujo propio: 3 contra 2 en el que el tercero toca el poste y repliega, puntera en tres pasos, saque del portero según la distancia, pared dejando el balón pisado y pase de exterior a la carrera. Tres enlazados desde lecciones.
- **Fuentes:** S44–S47 (transcripciones; imágenes no vistas), S24 para los 4 segundos. El de exterior no tiene fuente [P]. Detalle en `INVESTIGACION.md`.
- **Archivos:** `ejercicios-superficies-saques.ts`, `esquemas-superficies-saques.ts`, `ejercicios.ts`, `esquemas.ts`, `fuentes.ts`, `lecciones.ts`, `ampliacion-superficies-saques.test.ts`.
- **Corregido durante la validación:** un balón sin dueño al empezar, un defensor corriendo de lado, un cruce con el portero y una categoría incoherente; se corrigieron los datos, no las pruebas.
- **Pruebas:** tsc, ESLint, 2339 unitarias (+1 `todo`), build, capturas de los 5 dibujos en 4 instantes sin errores y e2e de demostraciones 14, lecciones 10 y áreas 12. Registros `L29-*`.
- **Pendiente:** revisión de un entrenador.

## Lote 30: El contador de Entrenar respeta la carga reciente — cerrado (2026-12-05)

- **Fallo corregido:** tras una sesión con mucha carga el generador no mete intensidad alta, pero el contador de «ejercicios que puedes hacer hoy» sí la contaba (prometía de más). Ahora los dos usan el mismo filtro y la pantalla lo dice. Como efecto, un enfoque cuyos ejercicios fueran todos intensos cae a la sesión habitual con aviso.
- **Archivos:** `sesion.ts`, `Entrenar.tsx` (dos líneas y una frase, lejos de los cambios de Codex), `contador-carga.test.ts` (visto fallar antes).
- **Pruebas:** tsc, ESLint, 2350 unitarias (+1 `todo`), build y e2e con un worker: personalización 8, áreas 12, recorridos 9 (+1 omitida a propósito), sesión robustez 12, sesión persistente 32 y app 18. Registros `L30-*`.
- **Incidencia:** el equipo se suspendió varias veces; un caso de sesión persistente y otro de app agotaron su tiempo durante la suspensión y, repetidos, pasan.

## Lote 31: «Decide tú» de transición, banda y portero-jugador — cerrado (2026-12-05)

- **Nuevo:** 3 situaciones (8→11): contraataque 3 contra 2, recibir presionado en tu banda y defender al portero-jugador, cada una con tres opciones animadas (`decisiones-transicion.ts`). Práctica de campo [P]; S3 solo como contexto de los principios.
- **Criterio:** las 11 situaciones dicen ahora «Cuándo cambiaría», para no presentar una decisión como válida en todos los casos.
- **Fallo corregido:** «Decide tú» mostraba la fuente dos veces (la ya pone el reproductor).
- **Datos corregidos antes de publicar:** requisito de participantes y varias trayectorias del balón que atravesaban a un jugador; se corrigieron las jugadas, no las pruebas.
- **Pruebas:** tsc, ESLint, 2375 unitarias (+1 `todo`), build y e2e con un worker: centro táctico 12, responsive 14 y app 18. Captura móvil revisada sin errores de consola. Registros `L31-*`.
- **Pendiente:** el selector de situaciones ya tiene 11 opciones y en móvil empuja la cancha hacia abajo; conviene agruparlo. Falta la revisión de un entrenador.

## Integración de prueba de las ramas de Codex — PENDIENTE de validar (2026-12-05)

- **Dónde:** rama local `integracion/codex-sobre-lote31` (worktree temporal `scratchpad/integracion`; si la carpeta desaparece, la rama sigue en el repositorio). `main`, `codex/copias-concurrencia` y `codex/estabilidad-offline` no se han tocado.
- **Hecho:** las dos ramas fusionan sin conflictos de texto sobre el lote 31. En la mezcla pasaron tsc, ESLint, 2388 unitarias y, en navegador, 17 de 18 archivos.
- **Regresión encontrada:** `guia.spec` falla 2 de 12 en la mezcla y pasa 12/12 en `main`. La rama de copias hace que el guardado al cerrar (`pagehide`) espere un bloqueo entre pestañas; la página muere antes y se pierden hasta 10 s de cronómetro. **No fusionar la rama de copias sin resolverlo.**
- **Corrección propuesta (commit `efd3884`, SIN validar en navegador):** `guardarBorradorAlCerrar` escribe en el momento con las mismas comprobaciones de conflicto y no toca nada con una restauración a medias. Pasan tsc, ESLint y 2392 unitarias (4 nuevas, vistas fallar antes).
- **Falta:** compilar la rama y repetir `guia`, `sesion-persistente`, `sesion-robustez`, `copias`, `offline`, `app` y `recorridos`. La tanda se detuvo por falta de memoria del equipo antes de generar resultados.

## Lote 32: Selector de «Decide tú» agrupado — cerrado (2026-12-06)

- **Hecho:** las 11 situaciones pasan de 11 botones a una lista desplegable agrupada (Atacando 6, Defendiendo 3, Al perder o recuperar 2). En móvil la cancha aparece de inmediato en vez de quedar bajo la lista. No cambian ids, escenas ni datos guardados.
- **Archivos:** `decisiones*.ts` (campo `fase`), `CanchaTactica.tsx`, `centro-tactico` (unitaria y e2e: agrupación y elección solo con el teclado).
- **Pruebas:** tsc, ESLint, 2376 unitarias (+1 `todo`), build y e2e con un worker: centro táctico 14, responsive 14 y app 18 (incluye axe en `/cancha`). Captura móvil sin errores de consola. Registros `L32-*`.
- **Nota:** la primera ejecución falló 2 pruebas por mi propia etiqueta ambigua («Situación» coincidía también con «Momento de la situación»); se corrigió la prueba con coincidencia exacta, no el comportamiento.

## Lote 33: Tiro — superficie, altura, pierna menos hábil y control de pecho — cerrado (2026-12-06)

- **Nuevo (148→152 ejercicios, todos de finalización):** `tiro-empeine-tras-enganche` (elegir empeine o puntera según dónde queda el balón), `tiro-tres-alturas` (el punto de contacto decide la altura), `tiro-pierna-menos-habil-doble-valor` (2 contra 1 donde el gol con la pierna menos hábil vale doble) y `tiro-control-pecho-y-tiro` (control de pecho, dos pasos y tiro). Cada uno aporta un estímulo que no tenían los 4 ejercicios de tiro anteriores sobre los mismos temas (todos en fila o individuales).
- **Demostraciones:** 2 nuevas (vista cenital, una ronda posible). `tiro-tres-alturas` y `tiro-control-pecho-y-tiro` quedan sin demostración y documentados en la lista de pendientes (la altura del balón no se ve desde arriba): sin demostración hay 13 ejercicios (antes 11).
- **Fuentes:** S48 (FIFA Training Centre, plan de fútbol playa, leído completo con su dibujo) solo respalda la secuencia de `tiro-control-pecho-y-tiro`. Los otros tres son práctica de campo [P] sin fuente. Se leyó y **no se cita** un vídeo de entrenador porque incluye publicidad de una casa de apuestas (inapropiada para menores). YouTube limitó las peticiones (429): tres transcripciones quedan sin leer. Detalle en `docs/INVESTIGACION.md`.
- **Lecciones:** los dos ejercicios de suelo se enlazan desde «Elige el remate según lo que veas».
- **Pruebas:** tsc, ESLint, 2406 unitarias (+1 `todo`; la geometría, velocidades y trayectorias de los dos dibujos las revisan las pruebas generales, comprobado con filtro), build y e2e con un worker: demostraciones 14, áreas 12, lecciones 10 y app 18. Captura de los dos dibujos en 4 instantes, sin desbordamiento ni errores. Registros `L33-*`.
- **Hallazgo para los siguientes lotes:** la FIFA publica planes de sesión de **futsal** en español en `fifatrainingcentre.com/media/native/test/` (presión, bloque bajo, bloque medio, defender el borde del área, superar la presión con el pívot, salida bajo presión…). Se descargaron nueve; se leyeron cuatro (`futsal_pressing-ES`, `futsal_low-block-press-ES`, `futsal_Defending-in-a-mid-block-ES`, `futsal_using-the-pivot-overcome-press-ES`).

## Lote 34: Presión y salida desde planes de futsal de la FIFA — cerrado (2026-12-06)

- **Nuevo (152→156 ejercicios, tácticos):** `def-presion-cruce-conduciendo` (la línea de medio campo solo se cruza conduciendo), `def-presion-bloque-bajo-pase-banda` (el pase a banda es la señal), `def-bloque-medio-franjas` (defender solo dos franjas centrales) y `jue-pivot-salida-por-zonas` (nadie avanza sin pasar por el pívot). Cada uno aporta una regla que no tenía ningún ejercicio anterior de presión o salida.
- **Fuentes:** S49–S52, cuatro planes oficiales de **futsal** (FIFA Training Centre), leídos completos con su dibujo. Detalle y límites de la adaptación en `docs/INVESTIGACION.md`.
- **Demostraciones:** ninguna. Los cuatro quedan en la lista de pendientes (8 de campo y 2 porteros en pista completa; un dibujo recortado no sería fiel). Sin demostración hay 17 ejercicios.
- **Lecciones:** enlazados desde «Presión alta», «Salida de presión» y «Presionar y cubrir».
- **Pruebas:** tsc, ESLint y 2418 unitarias, build y e2e con un worker: demostraciones 14, áreas 12, lecciones 10 y app 18 (registros `L34-*`).

## Lote 35: Portero desde planes de futsal de la FIFA — cerrado (2026-12-06)

- **Nuevo (156→159 ejercicios, de portero):** `por-borde-area-tres-segundos` (el atacante tiene 3 segundos y el portero solo sale a despejar), `por-leer-primer-toque-media-distancia` (salir si el atacante controla, quedarse si tira de primeras) y `por-linea-meta-dos-opciones` (balón al área o a la banda, siempre entre el balón y la línea de meta). Los tres se pueden hacer con un portero y de 2 a 3 compañeros.
- **Fuentes:** S53–S55, tres planes oficiales de **futsal** de la FIFA, leídos completos con sus dibujos (`docs/INVESTIGACION.md`).
- **Demostraciones:** ninguna (rotación de porteros, dos bandas y zonas con conos); sin demostración hay 20 ejercicios.
- **Lecciones:** enlazados desde «Portero: muévete en arco y espera el golpeo» y «Portero: cuándo salir en el 1 contra 1».
- **Pruebas:** tsc, ESLint y 2428 unitarias, build y e2e con un worker: demostraciones 14, áreas 12, lecciones 10 y app 18 (registros `L35-*`).

## Lote 36: «Decide tú» — defender al pívot y atacar con portero-jugador — cerrado (2026-12-06)

- **Nuevo (11→13 situaciones):** `decide-defender-pivot` (defensa: pegarse a su espalda sin agarrar, saltar por delante o apartarse) y `decide-portero-jugador-propio` (ataque 5 contra 4: tirar desde un ángulo cerrado, devolver y cambiar de lado, o conducir al centro). Cada respuesta explica la consecuencia más probable y la ficha dice cuándo cambiaría la mejor opción; ninguna se presenta como verdad universal.
- **Geometría:** las dos situaciones y sus seis ramas pasan las pruebas de física (velocidades, solapes, trayectorias del balón sin atravesar rivales, continuidad desde el momento de decidir) sin ajustar los datos.
- **Pruebas:** tsc, ESLint y 2448 unitarias en verde (repetidas las 240 de decisiones, centro táctico y trayectorias). Build de producción con el lote incluido; e2e con 1 worker: `centro-tactico` 14/14 y `responsive` 14/14. Un primer intento de `responsive` dio 8 en verde y 6 caídas del navegador por falta de memoria («Target crashed», código 0xC0000142), sin ninguna aserción fallida; la repetición aislada pasó entera.
- **Revisión visual (móvil, 393 px):** las seis ramas capturadas al final de su animación, sin errores de consola. El balón termina siempre en un jugador o en la portería; en «conducir», el tiro largo a la portería vacía pasa a casi 3 m del portero-jugador. Detalle menor: en «pegarse», la ficha T tapa parte de la letra del pívot (1,1 m entre ellos, fiel al marcaje pegado).


## Lote 37: demostraciones corporales con balón físico — piloto del control de pecho — cerrado (2026-12-06)

- **Comparación de opciones (resumen):** el motor de figuras articuladas 2D (vista lateral y frontal, cinemática inversa, rangos articulares, apoyos y contactos) ya cubría la opción «personajes articulados» y ya se reproducía con pasos, cámara lenta, paso a paso con movimiento reducido y anuncios accesibles. Lo que impedía mostrar el control de pecho y la altura del balón no era la proyección sino el modelo del balón y del contacto. Por eso se amplía el motor actual en lugar de añadir 3D o una vista de tres cuartos: cero dependencias nuevas, SVG que funciona sin conexión y el mismo coste de autoría por puntos. La vista de tres cuartos y una cámara con encuadre quedan propuestas (abajo).
- **Contrato ampliado (`gestos.ts`, todo opcional):** superficies `pecho` y `muslo:i`; tramos de `vuelo` en parábola con gravedad real; `contactoInicial`; `contacto.amortigua`; modo `balonFisico` (fuera del suelo, solo vuelo o llevado por el cuerpo; sin atravesar a nadie; bote de balón de futsal según la Regla 2, S1); `fidelidad` (qué muestra el dibujo y qué queda en el texto); `contactosEn` para la marca de contacto. Detalle en `docs/ARQUITECTURA.md`.
- **Vista:** anillo blanco con el nombre de la superficie («Pecho», «Empeine») alrededor del toque, líneas de altura a 1 y 2 m con balón físico, y en la ficha un bloque «Lo que muestra el dibujo / Lo que no muestra (solo en el texto)».
- **Piloto `control-pecho`** para `tiro-control-pecho-y-tiro` (sale de `PENDIENTES`): quien lanza a 5 m, lanzamiento por abajo en parábola que sube hasta casi 2 m (llega a unos 6,7 m/s), pecho hacia fuera, contacto, el pecho retrocede 8 cm y baja 6 cm con el balón (sale a 0,7 m/s), caída delante de las rodillas, bote bajo (52 % de la velocidad vertical) y primer toque con el empeine. El portero cuenta como persona fuera de la imagen. Declara lo que no muestra: la apertura lateral de los brazos, los hombros que se redondean (tronco rígido) y la conducción, el tiro y el portero. Técnica [P] (S48 es un plan de fútbol playa del que solo se adapta la secuencia; la física del bote es de futsal, S1).
- **Pruebas:** tsc y ESLint limpios; 2472 unitarias en verde (+24: `gestos-vuelo` 15, `demo-control-pecho` 7 y 2 de las pruebas generales de calidad que ahora recorren el gesto nuevo; con la de pendientes del lote 33 actualizada para el nuevo contrato). Build de producción; e2e `demostraciones` 16/16 con 1 worker (incluye axe a 360 y 1280 px en la ficha nueva). El primer intento falló 2 veces por un patrón de la prueba (el nombre del botón de paso empieza por su número); corregido y repetido.
- **Revisión visual (móvil):** seis pasos y un instante de vuelo capturados, sin errores de consola. Se lee la parábola, el anillo «Pecho» en el contacto y «Empeine» en el primer toque. **Limitación:** con dos personas a 5 m la ilustración mide unos 130 px de alto en un móvil de 393 px; es legible, pero pequeña.
- **Propuesto, sin hacer:** encuadre de cámara (acercar a quien recibe tras el lanzamiento sin que cambie el alto del bloque), vista de tres cuartos para las caídas del portero, y aplicar el modo de balón físico al control aéreo con muslo (`hab-control-aereo-pared`) y a las tres alturas de tiro (`tiro-tres-alturas`).

## Lote 38: mapa de competencias en la Academia — cerrado (2026-12-07)

- **Modelo (`src/domain/competencias.ts`, puro y derivado):** 37 competencias estables en cinco bloques (técnica 6, táctica ofensiva 9, táctica defensiva 8, portero 6, preparación física y mental 8), cada una con su tipo (destreza, comprensión o capacidad), lo que vería un entrenador, sus lecciones, temas de ejercicio, situaciones de «Decide tú», pruebas medibles y prerrequisitos. Cada lección, tema de ejercicio y situación pertenece al menos a una competencia; los prerrequisitos no tienen ciclos.
- **Evidencias que se leen (sin guardar nada nuevo ni migrar):** respuestas a las lecciones (conocimiento), sesiones terminadas con series hechas en las últimas 8 semanas (práctica declarada; cuenta el tema principal del ejercicio o que lo proponga una lección de la competencia) y evaluaciones registradas (medidas, mostradas con fecha y sin calcular «mejora»). La app no registra lecturas ni respuestas de «Decide tú», y lo dice.
- **Estados explicables:** sin datos, para repasar, toca repasar, en estudio, en práctica y evidencias sólidas (preguntas acertadas + 4 sesiones en 3 semanas distintas: regla orientativa [H]). Ninguno certifica el dominio; cada competencia dice qué no puede saber la app. Las reglas son la excepción declarada: las preguntas bastan. Cada estado propone un siguiente paso (repasar, estudiar, practicar con `/entrenar?leccion=` o `?area=`, o registrar una prueba).
- **Vista:** sección «Tus competencias» en la Academia (componente cliente nuevo `MapaCompetencias`), con bloques plegables, resumen por estados, motivos con cifras y «Qué no puede saber la app». Solo lee.
- **Pruebas:** tsc y ESLint limpios; 2490 unitarias en verde (+18 de `competencias`: coherencia del mapa, datos antiguos e incompletos, fallos, repaso por intervalos, práctica fuera de ventana, series sin hacer, mediciones y control de la carga). Build; e2e con 1 worker: `aprendizaje` 6/6 (nuevo: estado, enlace del siguiente paso, axe, sin desbordamiento y sin cambiar lo guardado) y `app` 18/18.
- **Revisión visual (móvil):** encontró «Sus pregunta está sin responder» y fechas en formato ISO; corregidos con prueba, recompilado, e2e repetido y captura revisada.
- **Pendiente:** guardar las respuestas de «Decide tú» daría evidencia de decisión, pero exige un campo persistido nuevo: queda para coordinarlo con Codex (almacenamiento y copias).

## Lote 39: «Decide tú» con contexto — anticipar al pívot con o sin cobertura — cerrado (2026-12-07)

- **Extensión compatible del motor:** campo opcional `contexto` en `Situacion` (grupo, variable, valor, entidades que difieren, qué información importa, alternativa razonable y error a evitar) y `gemelas()`. Las gemelas son situaciones completas, así que heredan todas las pruebas de física existentes. No es una reescritura ni un motor de IA: es determinista y explicable.
- **Piloto (13→15 situaciones):** `decide-anticipar-pivot-con-cobertura` y `-sin-cobertura`. Misma jugada, mismas tres opciones y el MISMO pase; solo cambia dónde está el compañero 3 (detrás de ti o marcando al otro ala). Con cobertura, adelantarse es la buena opción (si no llegas, el 3 sale al pívot y recupera); sin cobertura, quedarse pegado (si te adelantas y no llegas, el pívot queda solo ante el portero). Separarse para verlo de frente es el error en las dos.
- **Pruebas de coherencia entre gemelas:** misma variable y distinto valor; mismas opciones; distinta mejor opción; idéntica escena al decidir salvo las entidades declaradas (y esas sí se ven distintas); textos de información, alternativa, error y «cuándo cambiaría». Del piloto: el 3 está de verdad detrás de ti con cobertura (a menos de 3,5 m y más cerca de la portería) y a más de 6 m sin ella; el defensor, el pívot, el ala y el balón se mueven igual en las dos ramas de anticipar y solo cambia el desenlace (robo del 3 o gol).
- **Vista:** antes de elegir se dice el dato que cambia; al elegir, qué información importa, la alternativa y el error a evitar; botón «La misma jugada: sin/con cobertura» que salta a la gemela y lleva el foco al dato que cambia.
- **Pruebas:** tsc y ESLint limpios; 2512 unitarias en verde (+22: 6 de coherencia de contexto y 16 de física general de las nuevas situaciones; el mapa de competencias detectó que las dos situaciones no tenían competencia y se asignaron a defensa del pívot e interceptación). Build; e2e `centro-tactico` 16/16 con 1 worker (nuevo: el mismo pase con y sin cobertura, el salto a la gemela con el foco y axe).
- **Revisión visual (móvil):** en el final con cobertura, el 3 tapaba la letra del pívot, y sin cobertura se montaba sobre el ala B; separados (sin cambiar la jugada), repetidas las pruebas y el e2e, y capturas revisadas sin errores de consola.

## Lote 40: práctica recomendada por competencia (Academia → Entrenar) — cerrado (2026-12-07)

- **Función pura (`src/domain/practica-competencias.ts`):** para una competencia, el perfil, los participantes de hoy y el historial, propone hasta 3 ejercicios CANDIDATOS con sus motivos (lo propone una lección, su tema principal, cuándo lo hiciste, el requisito de participantes) y cuenta los descartados por motivo. No construye sesiones ni toca el planificador ni los datos guardados.
- **Seguridad y disponibilidad:** `motivoNoDisponible` aplica las mismas reglas y en el mismo orden que `ejerciciosDisponibles` (participantes, nivel, material, menores, modo y molestias); una prueba comprueba la equivalencia ejercicio a ejercicio en cinco perfiles y repartos. Además aplica la regla de carga del planificador: tras una sesión de los últimos 2 días con fatiga ≥ 4 o esfuerzo ≥ 9, nada de intensidad alta, y lo explica. Prioriza lo no hecho en los últimos 3 días, como el planificador.
- **Sin candidatos:** dice por qué (p. ej. «Sus N ejercicios necesitan más participantes de los que sois hoy») y ofrece la lección, la práctica guiada (Mente y Flow) o «Decide tú» si la competencia tiene situaciones.
- **Vista:** en el mapa de competencias, cada una tiene «Qué practicar con tus compañeros habituales» (perfil: nivel, material y participantes habituales); sin perfil, enlaza a completarlo.
- **Conexión con el planificador (propuesta, sin hacer):** `/entrenar?competencia=<id>` pasaría `ejerciciosDeCompetencia(id)` como foco a `construirSesion`, igual que hoy `?leccion=`; el filtro de seguridad seguiría siendo `ejerciciosDisponibles`.
- **Pruebas:** tsc y ESLint limpios; 2524 unitarias en verde (+12: equivalencia con el planificador, sin material, portero solo, pocos participantes, niveles, molestias y menores, fatiga, sin historial y variedad, competencia sin ejercicios, prioridad de la lección y competencia inexistente). Build; e2e con 1 worker: `aprendizaje` 6/6 y `app` 18/18. El primer intento de `aprendizaje` falló porque la prueba suponía que «Juego con pívot» no tenía ejercicios individuales y sí los tiene (la app acertaba); se cambió a «Defensa del pívot».
- **Revisión visual (móvil):** bloque de práctica legible, sin errores de consola.

## Lote 41: evaluación por módulos (piloto) — cerrado (2026-12-07)

- **Dominio (`src/domain/evaluacion-jugador.ts`, puro):** seis módulos, cada uno con su tipo de dato (respuestas comprobables, práctica registrada, autopercepción, medido o incompleto), qué mide, qué NO mide y su incertidumbre: conocimiento (preguntas de las lecciones), decisiones bajo contexto («Decide tú» no se guarda: incompleto), práctica registrada, autoevaluación por posición (campo o portero, contrastada con las evidencias del mapa de competencias), pruebas físicas y lo que más pesa en la posición. Ninguna pregunta teórica produce datos físicos ni de dominio.
- **Pruebas físicas prudentes:** protocolos para las cuatro pruebas que ya se registran (sprint de 10 m, zigzag con balón, salto vertical y toques) con qué miden y qué no, material, pasos repetibles, calentamiento, cuándo no hacerlas, parar ante dolor o mareo y adaptación para menores (supervisión, sin forzar al límite). Las comparaciones respetan un margen de ruido de la medición manual [H] y piden confirmar repitiendo. Próxima evaluación orientativa a las 6 semanas de la última [P].
- **Sin persistencia nueva:** la autoevaluación vive solo en la pantalla (al recargar desaparece) y no cambia ningún dato; las pruebas se siguen registrando en Progreso con el formato de siempre.
- **Vista:** página nueva `/evaluacion` (enlazada desde la Academia y resaltada en su menú), con los módulos, la autoevaluación y los protocolos plegables.
- **Pruebas:** tsc y ESLint limpios; 2534 unitarias en verde (+10). Build; e2e con 1 worker: `aprendizaje` 8/8 (nuevo: tipos de dato, autoevaluación que no se guarda, protocolo y axe), `responsive` 14/14 y `app` 18/18 (las dos con `/evaluacion` añadida a sus rutas).
- **Revisión visual (móvil):** encontró «1 acertadas» y «tiene evidencias («evidencias sólidas»)»; corregidos con prueba, recompilado, e2e repetido y captura revisada sin errores de consola.
- **Pendiente:** guardar la autoevaluación y nuevas pruebas (p. ej. una de resistencia intermitente) exige campos persistidos: queda para coordinarlo con Codex.

## Lote 42: segundo gesto con balón físico — control con el muslo — cerrado (2026-12-07)

- **Gesto `control-muslo`** para «Controles de balón aéreo» (`hab-control-aereo-pared`, sale de `PENDIENTES`): una persona lanza el balón con las manos a unos 2 m (la cima se calcula para que sea 2 m), sube el muslo horizontal sobre la otra pierna, el muslo baja para amortiguar (sale a menos de la mitad de la velocidad), el balón cae delante del pie sin tocar la rodilla y bota a la mitad de su velocidad vertical. Declara que no muestra el control con el interior (necesita vista de frente) ni con el empeine, el cambio de pierna ni la orientación del control.
- **Revisión visual:** en el vuelo el balón rozaba la cabeza a la vista (0,22 m entre centros). La causa era la postura: la cabeza inclinada hacia delante mientras se espera un balón que cae. Corregido con la cabeza mirando hacia arriba y el tronco ligeramente atrás, y fijado con una prueba (más de 0,30 m en todo el vuelo; queda en 0,32).
- **Pruebas:** tsc y ESLint limpios; 2539 unitarias en verde (+5: 3 del gesto y 2 de las pruebas generales de calidad). Build; e2e `demostraciones` 16/16 con 1 worker (recorre todas las fichas con demostración). Capturas paso a paso en móvil sin errores de consola.

## Lote 43: rendimiento del mapa de competencias — cerrado (2026-12-07)

- **Medido (Node en este equipo, 300 sesiones registradas, media de 10 ejecuciones):** el mapa tardaba 47,6 ms por dibujado y la práctica sugerida de las 37 competencias, 117,2 ms más, aunque estuviera plegada. En un móvil eso puede multiplicarse varias veces y bloquear la Academia al abrirla.
- **Causa:** cada competencia volvía a convertir las fechas de todas las sesiones (unas 11 000 conversiones) y la práctica se calculaba para todas de entrada.
- **Arreglo:** `evaluarCompetencias` precalcula una sola vez el estado de cada lección, las sesiones recientes y qué competencias practica cada sesión (47,6 → 1,4 ms con los mismos datos); la práctica de cada competencia se calcula al abrir su desplegable (unos 3 ms cada una).
- **Sin cambio de comportamiento:** 2539 unitarias en verde (incluidas las 18 del mapa y las 12 de la práctica); build y e2e `aprendizaje` 8/8 con 1 worker. No se añade una prueba de tiempo porque en este equipo la contención de CPU da cifras inestables.

## Lote 44: cámara que sigue la acción en las ilustraciones del gesto — cerrado (2026-12-07)

- **Problema:** en el móvil, la ilustración del control de pecho (escena de 6,4 m de ancho para ver a quien lanza y a quien recibe) dejaba a cada persona en unos 85 px de alto.
- **Solución incremental, sin motor nuevo:** campo opcional `camara` en el gesto. Una ventana de 3,4 m sigue la acción (primero quien lanza y, con el balón en el aire, quien recibe) sin recortar la altura, de modo que la persona se ve 1,77 veces más grande. Se activa por defecto en pantallas de menos de 640 px. El botón «Seguir la acción» (con casilla visible y `aria-pressed`) permite volver a la escena entera, y en el escritorio está desactivado por defecto. Quien queda fuera del encuadre se señala en el borde del dibujo.
- **Garantías comprobadas en `validarGesto`:**
  - La cámara no sale de la escena.
  - No pasa de 5 m/s.
  - El balón y la superficie del cuerpo que lo toca se ven enteros en todo momento.
- **Pruebas:**
  - tsc y ESLint limpios.
  - 2545 unitarias en verde (+6 en `gestos-camara.test.ts`).
  - Build y e2e `demostraciones` 20/20 con 1 worker, con 2 pruebas nuevas en móvil y escritorio: el ancho visible, que la figura sale más de 1,6 veces más alta, las marcas del borde y el anillo dentro del dibujo. Incluye axe y desbordamiento a 360 px con la cámara activa.
  - Capturas paso a paso en móvil sin errores de consola.
- **Defectos encontrados durante la validación:**
  - En pleno vuelo no se veía a nadie. Se resolvió con las marcas del borde.
  - El primer criterio de «fuera del encuadre» no marcaba a una persona de la que solo asomaba una mano. Ahora se decide por la cabeza y la cadera.
  - Dos suposiciones de mis pruebas eran falsas: pulsar un paso desplaza la página, así que ahora se compara con la caja del dibujo y no con la pantalla.

## Lote 45: «Tres alturas» con balón físico — cerrado (2026-12-07)

- **Ilustración `tiro-tres-alturas`** para la ficha del mismo nombre, que sale de `PENDIENTES`. Muestra tres tiros desde el mismo sitio, con la portería a 8 m fuera de la imagen.
  - **Rasa:** el empeine golpea el centro del balón y este sale por el suelo a 14 m/s.
  - **Media:** golpea unos 18° por debajo del centro y sale a 18°. A 8 m pasaría a 1,0 m.
  - **Alta:** golpea unos 26° por debajo, con el pie menos estirado y el final del golpeo hacia arriba. Sale a 30° y a 8 m pasaría a 1,7 m, por debajo del larguero.
  - Los tres recorridos se quedan dibujados con su nombre y un punto en el balón marca dónde lo toca el pie. Los pasos calculan las alturas con la misma parábola que el dibujo.
- **Motor:**
  - Hasta 3 balones, con `aparece` y `desaparece`.
  - `huella` para el recorrido de cada tiro.
  - La zona golpeada en `contactosEn`.
  - La pierna y el brazo del lado lejano no cuentan como choque en la vista lateral, porque el pie de apoyo va junto al balón, en profundidad.
- **Fidelidad declarada:** no muestra la portería ni dónde entra el balón, solo la altura calculada. Tampoco muestra la fuerza ni el efecto, porque supone un balón sin giro, ni el pie de apoyo apuntando a la portería.
- **Límites:**
  - Ángulos y velocidades [H]: elegidos para que las alturas en la portería sean las del ejercicio, no medidos.
  - El punto de contacto y el ángulo de salida se relacionan de forma cualitativa, no con un modelo de impacto.
  - Sin revisión de un entrenador.
- **Pruebas:**
  - 2554 unitarias en verde (+9: 7 en `demo-tres-alturas.test.ts` y el contrato del lote 33 actualizado de forma explícita, porque el ejercicio pendiente ya tiene ilustración).
  - tsc y ESLint limpios.
  - Build y e2e `demostraciones` 22/22 con 1 worker (test nuevo, más axe y desbordamiento de la ficha a 360 y 1280 px).
- **Revisión visual con un renderizador rápido (SVG de React fotografiado con Chromium, sin compilar):** en el armado la pierna del golpeo quedaba estirada atrás con el pie en el aire. Se corrigió con el talón alto y la rodilla flexionada.

## Lote 46: los dos planes de la FIFA pendientes (salida y control bajo presión) — cerrado (2026-12-07)

- **Comprobado antes de crear nada:**
  - «Control de la pelota bajo presión» (S56) ya estaba cubierto por «Posesión 4 contra 4 con comodín», cuya fuente S25 es el mismo material de la FIFA en inglés. Solo se amplía su progresión con la variante del plan, con porteros y toda la pista tras tres pases, y se cita.
  - «Sacar el balón jugado bajo presión» (S57) se parece a «El pívot como salida por zonas» (S52), pero cambia el problema: tres pases obligados y bloqueos sin balón antes de buscar al pívot, que después ataca. Ningún ejercicio trabajaba los bloqueos en la salida.
- **Ejercicio nuevo `jue-salida-tres-pases-bloqueo`:**
  - Pista completa, 8 de campo y 2 porteros, nivel avanzado.
  - El bloqueo, de forma prudente: quieto, sin empujar y sin contacto en la iniciación.
  - Sin demostración, documentado en `PENDIENTES`: es pista completa con 10 personas, como en el lote 34.
- **Pruebas:**
  - 2561 unitarias en verde (+5 en `ampliacion-salida-fifa.test.ts`, incluido que el planificador no lo propone con 7 de campo o 1 portero).
  - tsc y ESLint limpios.
  - Build (246 páginas y archivos) y e2e `app` y `areas` 30/30 con 1 worker.
  - Capturas en móvil de las dos fichas: axe sin infracciones, sin desbordamiento y sin errores de consola.

## Lote 47: «Decide tú» con contexto: defender 1 contra 2 con el balón pegado o con un toque largo — cerrado (2026-12-07)

- **Idea:** la frase «cambiaría» de «Defender 1 contra 2» («si el balón se le va largo, puedes salir a robarlo») se convierte en una gemela jugable, `decide-defensa-1v2-toque-largo`. Tiene la misma jugada, los mismos movimientos de los atacantes, del defensor y del portero, y las mismas tres opciones. Solo cambia el balón: con el toque largo, en el momento de decidir está más cerca del defensor que del poseedor.
- **Cómo cambia la decisión:**
  - Con el balón pegado, lo preferible es retroceder por el centro y amagar.
  - Con el toque largo, salir a robar: llega antes, protege y sale conduciendo hacia la banda.
  - Retroceder se explica como «no es un error grave», para no tratar la decisión como si solo hubiera una respuesta correcta.
- **Variable nueva:** el control del poseedor, distinta de la cobertura del lote 39.
- **Contexto:** la situación original recibe `contexto` sin cambiar su escena ni sus opciones. La nueva se asigna a la competencia de defensa en inferioridad del mapa.
- **Pruebas:**
  - 2572 unitarias en verde (+11: 3 propias del par —el dato es real en la escena, cambia la mejor opción y al salir se llega antes al balón— y 8 de las pruebas generales que recorren cada situación).
  - Las reglas generales de física, trayectorias y posesión de todas las situaciones se cumplen.
  - Build y e2e `centro-tactico` 18/18 con 1 worker, con un test nuevo que salta de una gemela a la otra.
  - Capturas en móvil de la decisión y de la rama «salir», sin errores de consola.

## Lote 48: «Por dónde seguir» en el mapa de competencias — cerrado (2026-12-07)

- **Problema:** el mapa ya tenía prerrequisitos entre competencias, probados y sin ciclos, pero no se usaban. La persona veía 37 estados sin saber por cuál empezar.
- **Solución (`ruta-competencias.ts`, puro, sin guardar nada):** como mucho tres sugerencias en orden, cada una con su motivo y su acción.
  1. Un repaso, si lo hay: primero lo fallado y después lo que toca repasar.
  2. Las competencias clave de la posición (`CLAVE_POR_POSICION`), empezando por su base cuando de ella no hay ningún dato. Lo que depende de una base sin datos espera.
  3. La progresión: competencias sin trabajar cuya base ya se practica con regularidad.
  4. Si sobra sitio, lo común a todas las posiciones, con su propia etiqueta.
- **Garantías:**
  - Nunca propone el bloque del portero a quien no lo es.
  - Nunca repite una competencia ni pasa del máximo.
  - Ningún motivo habla de dominio. La interfaz dice que el orden es orientativo y no sustituye al entrenador; el orden es una regla de la app [H].
- **Pruebas:**
  - 2578 unitarias en verde (+6 en `ruta-competencias.test.ts`).
  - tsc y ESLint limpios.
  - Build y e2e nuevo `ruta-competencias` 4/4, con axe de la sección y la comprobación de que no escribe nada, más `aprendizaje` 8/8 con 1 worker.
- **Revisión visual en el móvil:** el tercer punto, añadido como común, se etiquetaba «Clave para tu posición» mientras el motivo decía «cualquier posición». Se corrigió con un tipo propio, «Para cualquier posición», y se fijó con una prueba.

## Lote 49: pruebas físicas adaptadas al perfil en /evaluacion — cerrado (2026-12-07)

- **`protocoloParaPerfil` (puro, en `evaluacion-jugador.ts`):** para cada prueba física dice, según el perfil guardado, si se recomienda hoy y con qué avisos, de más a menos importante:
  1. **Molestias registradas en una zona que carga la prueba:** la prueba se marca «No recomendada hoy» y se pide no hacerla hasta que pase y consultar a un profesional sanitario si no mejora. Zonas por prueba en `ZONAS_PRUEBA` [P]: el sprint y el salto cargan tobillo y rodilla, entre otras; los toques, ninguna.
  2. **Menores:** supervisión de un adulto y sin forzar al límite.
  3. **Iniciación:** una adaptación concreta por prueba [P] que la hace más segura o más repetible sin cambiar lo que mide. Por ejemplo, aterrizajes suaves antes del salto, conos a 3 m en el zigzag o un bote permitido en los toques.
- **Pantalla:**
  - Cada prueba muestra «Para ti, según tu perfil» con esos avisos.
  - La cabecera de la prueba dice «No recomendada hoy» cuando corresponde.
  - No guarda nada nuevo ni cambia los protocolos generales.
- **Pruebas:**
  - 2582 unitarias en verde (+4).
  - tsc y ESLint limpios.
  - Build y e2e nuevo `evaluacion` 2/2 con 1 worker (molestia en la rodilla y menor de iniciación, axe y que no escribe nada).
  - Capturas en móvil sin errores de consola.

## Lote 50: revisión del modelo físico del balón: continuidad, botes y frenada — cerrado (2026-12-07)

- **Medición reproducible antes de cambiar nada** (volcado de los tramos de los tres gestos con balón físico). Aparecieron tres incoherencias:
  - En el control de pecho, el balón rodaba a 1,28 m/s y se paraba en seco al final, sin que nada lo frenara.
  - En el control de muslo, el bote se quedaba con el 29 % de la velocidad horizontal.
  - En el control de pecho, el bote se quedaba con el 50 % y la toma de tierra con el 53 %.
- **Modelo:** un balón hueco sin efecto (I = 2/3·m·R²) que choca con el suelo conserva entre 3/5 y toda su velocidad horizontal; si el roce lo lleva a rodar, se queda en 3/5. Por debajo de eso haría falta efecto hacia atrás, que la ilustración no dice ni dibuja.
- **Motor:**
  - `tramosBalon` da la velocidad real al empezar y al acabar un tramo rodado según su curva, no la media.
  - En modo `balonFisico`, `validarGesto` exige continuidad: sin contacto, nada de cambios de velocidad de más de 0,5 m/s.
  - Al chocar con el suelo, la horizontal debe conservarse entre el 60 y el 100 %.
  - Un balón que rueda no puede pararse en seco.
- **Datos corregidos:**
  - Control de pecho: bote al 65 % y frenada de 1,8 m/s a 0 en 1 s, que arranca con el 75 % de su avance.
  - Control de muslo: bote al 63 % y frenada de 0,6 m/s a 0.
  - Las capturas confirman que se ven igual de naturales o más.
- **Pruebas:**
  - 4 nuevas en `gestos-continuidad.test.ts`, que fallaban con los datos anteriores. En total, 2586 unitarias en verde; tsc y ESLint limpios; build y e2e `demostraciones` 22/22 con 1 worker.
  - Tres montajes de pruebas del lote 37 eran incoherentes con la regla nueva y se corrigieron sin cambiar sus aserciones (siguen exigiendo cero errores):
    - dos parábolas pegadas en el aire;
    - un balón que rodaba y se paraba en seco;
    - un balón que caía y se quedaba muerto.
- **Documentación:** tabla en `ARQUITECTURA.md` con qué parámetro es reglamento, mecánica, aproximación visual o pedagógica, o hipótesis. Pasar las pruebas no valida el modelo con mediciones reales.

## Lote 51: auditoría de cobertura real de las competencias — cerrado (2026-12-07)

- **`cobertura.ts` (puro):** por competencia cuenta los ejercicios en los que es tema principal (no los que la mencionan de pasada), por nivel, los viables con una persona, con portero y con demostración. De ahí salen los huecos: sin ejercicios, menos de tres, sin progresión entre niveles, sin demostración, sin lección o, en lo táctico, sin situación de «Decide tú».
- **Lo que encontró en un catálogo de 160 ejercicios:**
  - «Juego con pívot» y «Defensa del pívot» no tienen ningún ejercicio: no existe un tema de pívot en la taxonomía (`temas: []`), así que el mapa nunca registra su práctica y el recomendador no encuentra qué proponer.
  - Amplitud y desmarques, rotaciones, coberturas, interceptación, inferioridad y repliegue tienen uno o dos ejercicios principales, casi siempre de un solo nivel.
  - A desplazamientos y blocaje del portero les falta una lección.
  - A los apoyos, la contención y el balón parado les falta una situación.
  - La técnica individual (pase, control, recepción, regate y protección) no tiene ningún ejercicio de nivel avanzado. Se deja anotado para un lote de técnica.
- **Pruebas:** `cobertura.test.ts` fija los 17 huecos conocidos. Cerrar uno obliga a quitarlo de la lista, y abrir uno nuevo hace fallar la prueba.

## Lote 52: el pívot, en ataque y en defensa — cerrado (2026-12-07)

- **Causa del hueco:** las competencias «Juego con pívot» y «Defensa del pívot» no tenían ningún tema de ejercicio, porque no existía en la taxonomía. Ya había dos ejercicios de pívot, pero contaban para otras competencias.
- **Taxonomía:** temas nuevos `tac-pivot` y `def-pivot`, en el área Táctica y en los fundamentos Táctica y Defensa. Es un cambio aditivo: no toca ids de ejercicios ni datos guardados.
- **Reetiquetado:**
  - «El pívot de espaldas» y «Defender al pívot con ayuda» pasan a tener el tema de pívot como principal. Siguen en el área Táctica.
  - Las dos salidas con pívot de los planes de la FIFA lo añaden como tema secundario.
- **Cuatro ejercicios nuevos con esquema, para completar la progresión de cada lado:**
  - **Ataque, iniciación, 2 personas** (o solo contra la pared): recibir de espaldas, proteger y dejar de cara.
  - **Ataque, avanzado, 5 + portero:** el pívot lee a su defensor y decide entre girarse, dejar de cara o poner el balón al segundo palo.
  - **Defensa, iniciación, 3 personas:** marcar de espaldas sin dejar girar, con el antebrazo apoyado y sin empujar.
  - **Defensa, avanzado, 6 + portero:** anticipar solo con cobertura. Es la transferencia a la cancha de las situaciones gemelas del lote 39 y la ficha remite a ellas.
- **Cobertura real:** «Juego con pívot» y «Defensa del pívot» pasan de 0 a 3 ejercicios principales, en los tres niveles y con demostración. Salen de los huecos conocidos, que bajan de 17 a 15.
- **Pruebas:**
  - Las reglas de calidad de los esquemas detectaron, en mis primeros dibujos:
    - una carrera a 8,75 m/s;
    - distancias entre personas por debajo del mínimo para no solaparse;
    - un defensor que esprintaba de lado;
    - dos pases que atravesaban al defensor del ala.
    Todo quedó corregido.
  - 2633 unitarias en verde; tsc y ESLint limpios.
  - Build y e2e `aprendizaje`, `ruta-competencias` y `demostraciones` 34/34 con 1 worker.
  - Capturas en móvil sin errores de consola.

## Lote 53: progresión de la defensa colectiva y de la cancha al entrenamiento — cerrado (2026-12-07)

- **Siete ejercicios nuevos** para cerrar los huecos de coberturas, interceptación, inferioridad y repliegue que señaló la auditoría (cada una con al menos 3 ejercicios principales y 2 niveles):

  | Ejercicio | Nivel | Personas | Demostración |
  |---|---|---|---|
  | Cobertura en sombra: quién aprieta y quién cubre | iniciación | 4 | esquema nuevo |
  | Cobertura en bloque: 4 contra 4 con cambios de banda | avanzado | 8 + portero | «Defender en bloque: bascular con el balón» |
  | Tapar la línea de pase con la sombra | iniciación | 4 | esquema nuevo |
  | Defender al tercer hombre: leer la carrera antes que el pase | avanzado | 6 + portero | «El tercer hombre» |
  | 1 contra 2 con portero: tú tapas el pase y el portero, el tiro | intermedio | 3 + portero | «1 contra 2: temporizar y empujar fuera» |
  | 2 contra 3 tras perder el balón: uno al centro y otro frena | intermedio | 5 + portero | «Repliegue tras perder: primero el centro» |
  | Repliegue a la señal | iniciación | **1, solo** | esquema nuevo |

- **De la cancha al entrenamiento:**
  - Cuatro jugadas de Cancha y táctica que ningún ejercicio usaba pasan a ser la demostración de un ejercicio.
  - La ficha dice «Mira antes «…» en Cancha y táctica».
  - Una prueba nueva comprueba que la cita es el título real de la jugada y que está enlazada.
- **Duplicados evitados:** ya existían la interceptación básica entre dos pasadores, la cobertura en diagonal en 1 contra 1 y el 1 contra 2 sin portero. Los ejercicios nuevos plantean otro problema: tapar la línea con la sombra, repartirse con el portero y repartirse en el repliegue.
- **Cobertura:** los huecos conocidos bajan de 15 a 11.
- **Pruebas:**
  - Las pruebas de calidad detectaron que una ficha pedía conos que el esquema no dibujaba. Se corrigió la ficha.
  - 2675 unitarias en verde; tsc y ESLint limpios.
  - Build y e2e `demostraciones` y `areas` 34/34 con 1 worker.
  - Capturas en móvil de los tres esquemas nuevos sin errores de consola.

## Lote 54: progresión del ataque colectivo: sistemas y desmarques — cerrado (2026-12-07)

- **Rotaciones y sistemas:** antes solo existía el 4-0 avanzado. Ahora hay progresión en los tres niveles:
  - 2-2 sin rivales, con «quien pasa adelante corta en diagonal» (iniciación, 4 personas). Demostración: «2-2: cortar en diagonal y equilibrar».
  - 3-1 con pívot de referencia: banda, pívot y llegada desde atrás (intermedio, 8 + portero). Demostración: «3-1: circular, pívot y llegada».
- **Desmarques:** tema nuevo `tac-desmarques`, porque la competencia solo contaba la llegada al segundo palo. Tres ejercicios:
  - Desmarque de apoyo o de ruptura según el defensor (iniciación, 3 personas, esquema nuevo).
  - Vaciar el centro y entrar contra marcaje al hombre (intermedio, 6 + portero). Demostración: la jugada de la cancha.
  - Aislar al ala para el 1 contra 1 (avanzado, 8 + portero). Demostración: la jugada de la cancha.
- **Cobertura:** los huecos conocidos bajan de 11 a 9. De las jugadas de la cancha, solo `dos-contra-uno`, `contraataque-3v2` y `presion-alta` siguen sin ejercicio propio, porque ya hay ejercicios con ese contenido.
- **Pruebas:**
  - 2694 unitarias en verde; tsc y ESLint limpios.
  - Build y e2e `demostraciones` y `areas` 34/34 con 1 worker.
  - Captura en móvil del esquema nuevo sin errores de consola.

## Lote 55: recorrido de cada competencia, de entender a evaluar, con enlaces directos a la cancha — cerrado (2026-12-07)

- **`recorrido-competencia.ts` (puro):** para cada competencia, cinco pasos con enlaces que existen de verdad:
  1. **Entender:** la lección.
  2. **Ver:** la jugada en Cancha y táctica, sacada de sus lecciones y de las demostraciones de sus ejercicios.
  3. **Practicar:** ejercicios de menos a más nivel.
  4. **Decidir:** la situación concreta de «Decide tú».
  5. **Evaluar:** la evaluación por módulos.

  Un paso sin contenido lo dice (p. ej. «Todavía no tiene una jugada animada en la cancha») y nada se bloquea. Lo que se practica fuera de los ejercicios, como Mente y Flow, enlaza a su sección.
- **Mapa de competencias:**
  - Cada ficha tiene un desplegable «Recorrido: entender, ver, practicar, decidir y evaluar», que se calcula al abrirlo.
  - «Practicar la decisión en «Decide tú»» lleva ahora a la situación concreta. Antes llevaba a la cancha en general; el contrato del lote 40 se actualizó en su prueba.
- **Cancha y táctica:**
  - Admite enlaces directos: `/cancha?jugada=<id>` y `/cancha?situacion=<id>`. Abre la jugada aunque necesite más gente que la habitual, para estudiarla, y desplaza la página hasta ella. Un id que no existe se ignora.
  - Cada jugada lista también los ejercicios que la usan como demostración, así que la conexión va en los dos sentidos.
- **Defecto encontrado por el e2e:** la primera versión leía `window.location`. En una navegación interna de Next, la vista se dibuja antes de que cambie la dirección, así que la situación no se abría. Se corrigió con `useSearchParams` dentro de un límite de `Suspense`, como ya hace Entrenar, tras leer la documentación del paquete.
- **Revisión visual en el móvil:** los enlaces en línea separados por «·» se cortaban mal y pasaron a una lista por paso.
- **Pruebas:**
  - 2698 unitarias en verde (+4 en `recorrido-competencia.test.ts`, que comprueban que cada enlace lleva a algo que existe).
  - tsc y ESLint limpios.
  - Build y e2e nuevo `recorrido` 4/4, más `centro-tactico`, `aprendizaje` y `offline` 48/48 con 1 worker.

## Lote 56: rutas por posición que llevan a la pista — cerrado (2026-12-07)

- **Tres rutas nuevas, Ala, Cierre y Pívot**, de 14 o 15 lecciones publicadas cada una. Lo común va primero y lo propio de la posición después, en un orden que respeta los prerrequisitos entre lecciones (lo comprueba `rutas.test.ts`). La ruta de Portero ya existía y ahora se marca como de posición (campo opcional `posicion`; no se guarda nada).
- **En /rutas:**
  - La ruta de tu posición, según el perfil, sale primero con la marca «Para tu posición».
  - Cada ruta de posición tiene «Llevarlo a la pista». Para cada competencia clave de la posición muestra el ejercicio de menor nivel con que practicarla y su situación de «Decide tú», con enlace directo.
- **Pruebas:**
  - 2701 unitarias en verde (+3 en `rutas-posicion.test.ts`).
  - tsc y ESLint limpios.
  - Build y e2e `recorrido` (con un test nuevo para Rutas y axe) y `aprendizaje` 14/14, más `app` y `lecciones` 28/28 con 1 worker.
  - Captura en móvil sin errores de consola.

## Lote 57: «Pregunta al entrenador», entrenador offline con el catálogo real — cerrado (2026-12-07)

- **Auditoría:** ya existían el motor de reglas de carga, el buscador y las recomendaciones por competencia. No había interfaz de conversación ni ningún modelo generativo, y en el equipo no hay Ollama ni ningún servidor de modelos. Detalle en `ARQUITECTURA.md`.
- **Motor offline (`asistente.ts`, puro):** intenciones con reglas fijas y recuperación sobre todo el catálogo.
  - Las sesiones las arma el planificador real, que aplica nivel, material, molestias, personas y fatiga. Sin perfil, pide completarlo en vez de improvisar.
  - Con fatiga alta solo propone trabajo suave. Ante el dolor no propone ejercicios.
  - Las jugadas son las de la cancha. Si se pregunta cómo defender algo y solo hay la jugada de ataque, lo dice.
  - No recuerda la conversación y lo dice. Ante otro deporte, recuerda qué es distinto en el fútbol sala.
- **Pantalla `/entrenador`**, en la Academia de la navegación:
  - Sugerencias que funcionan, campo con etiqueta, Intro para enviar y foco de vuelta al campo.
  - La última respuesta se anuncia al lector de pantalla.
  - Cada respuesta incluye «Por qué te respondo esto y qué no sé» (datos usados y límites) y hay un botón para borrar la conversación.
  - Indica que no es un modelo de lenguaje, que funciona sin conexión, que el modelo generativo no está configurado y que la conversación no se guarda.
- **Defectos encontrados con la batería de preguntas y corregidos:**
  - «¿Qué hace el cierre en el 3-1?» llevaba a otra situación; ahora la cifra del sistema manda.
  - En «primer toque» se colaban ejercicios de portero.
  - Había enlaces repetidos entre bloques.
  - «Después de perder» no encontraba la lección del primer segundo.
  - **De seguridad, detectado por una prueba:** con fatiga alta y sin ejercicios suaves del tema, la respuesta de «no hay» listaba igualmente ejercicios intensos. Ahora remite a recuperación.
- **Pruebas:**
  - 2714 unitarias en verde (+13 en `asistente.test.ts`). Cubren enlaces que existen siempre (23 preguntas × 3 perfiles), instrucciones inyectadas, dolor, fatiga, molestias, material, personas, sesión con y sin perfil, jugadas, comparación, rutas, evaluación, partidos y portero o campo.
  - Build y e2e nuevo `entrenador` 6/6 con 1 worker: sugerencia, pregunta escrita, enlace hasta la cancha, dolor, sin conexión, axe, sin desbordamiento y que no escribe nada.
  - Capturas en móvil sin errores de consola.

## Lote 58: adaptador generativo opcional (modelo local) y validación adversarial — cerrado (2026-12-07)

- **`asistente-generativo.ts`:**
  - El modelo solo redacta la respuesta ya verificada por el motor offline.
  - Al modelo solo le llegan la pregunta y esa respuesta, sin enlaces ni datos personales; el contenido va marcado como datos no confiables.
  - Ante dolor o lesión no se le llama.
  - Su salida se limpia de direcciones y rutas y se recorta. Los errores y los tiempos agotados se informan sin romper nada.
  - Proveedor real implementado: **Ollama local** (solo `localhost`). Simulado: para las pruebas.
- **Pantalla:**
  - Panel opcional «Modelo de lenguaje local»: dirección, «Probar conexión» (lista los modelos instalados, no descarga nada), elección del modelo y consentimiento explícito. No se guarda.
  - Una vez activo, cada respuesta tiene «Redactarlo con el modelo local». El texto aparece aparte, marcado como «Redactado por…», con el aviso de que puede equivocarse y de que lo verificado está arriba.
  - La cabecera dice si el modelo generativo está configurado o no.
- **Lo que NO está comprobado:** la inferencia real. En este equipo no hay Ollama ni modelos y no se descargó ninguno (6 GB de RAM y sin autorización). Todo lo generativo está probado con proveedores simulados.
- **Pruebas adversariales:**
  - El perfil (nombre, molestias, si es menor) no viaja al modelo.
  - Un texto que intenta cerrar el bloque de datos no lo consigue.
  - Se eliminan las direcciones inventadas por el modelo.
  - Solo se admiten servidores de este equipo (se rechazan los externos, las IP de red, `localhost.malo.com` y `javascript:`).
  - Proveedor caído, lento o vacío.
  - Sin servidor, todo sigue funcionando sin él.
- **Resultados:**
  - 2722 unitarias en verde (+8 en `asistente-generativo.test.ts`).
  - tsc y ESLint limpios.
  - Build y e2e `entrenador` 10/10 con 1 worker (+4, con el servidor local simulado por Playwright).
  - Capturas en móvil sin errores de consola.

## Lote 59: el entrenador, accesible desde la Academia — cerrado (2026-12-07)

- La lista «Aprende el juego» de la Academia empieza con «Pregunta al entrenador», además de la entrada en la navegación (lote 57).
- **Pruebas:** tsc y ESLint limpios; build y e2e `aprendizaje`, `app` y `responsive` 40/40 con 1 worker (este último recorre las páginas a 360 px con axe y desbordamiento).

## Lote 60: base del entrenador generativo multidispositivo (API segura, proveedor intercambiable, chat de varios turnos) — cerrado (2026-12-08)

- **Arquitectura:** móvil → `POST /api/entrenador` → servicio (validación, límites, seguridad, recuperación del catálogo) → proveedor del modelo. Detalle, variables, costes de referencia y pendientes en `ARQUITECTURA.md`. Se conservan el entrenador offline y el panel de Ollama local, como opción avanzada.
- **Pantalla:**
  - Indica siempre el modo: «IA generativa conectada (modelo)», «Modo de pruebas» (simulado), «Entrenador sin conexión (limitado)» si no hay servicio configurado, «Servicio no disponible» o «Sin conexión».
  - Con servicio, la conversación sigue el hilo de varios turnos.
  - Si el servicio limita, falla o se pierde la conexión, responde el entrenador offline y lo dice.
  - Casilla opcional para enviar solo la posición y el nivel.
  - Las respuestas generativas citan documentos de la app como «[n] Título», con enlaces comprobados por el servidor.
- **Lo que NO está comprobado:**
  - Ninguna petición real a un modelo: no se usó ninguna clave ni se generó gasto.
  - No se ha desplegado, así que no hay servicio accesible desde los móviles.
  - Todo lo generativo está probado con el proveedor simulado o con un `fetch` falso.
- **Defectos encontrados por las pruebas y corregidos:**
  - El limitador perdía los tokens sumados antes de la primera petición del día.
  - En modo simulado se mostraba «Redactado por un modelo de lenguaje».
  - Los relacionados con el mismo título no decían su tipo.
- **Pruebas:**
  - 2740 unitarias en verde (+18 en `entrenador-servicio.test.ts`): entrada no confiable, perfil reducido, recuperación, varios turnos, inyección en los bloques de datos, citas inventadas, dolor sin modelo, sin proveedor, caídas, saturación, tiempo agotado, negativa, límites por cliente y globales, clave anónima, separación entre usuarios y formato de la petición a la API (`fetch` falso).
  - tsc y ESLint limpios. Build: `/api/entrenador` es dinámica y no entra en el service worker.
  - E2E con 1 worker:
    - `entrenador` (sin servicio): 10/10.
    - `entrenador-generativo` (servidor con `FV_IA_PROVEEDOR=simulado`): 8/8, con varios turnos, consentimiento, dolor, límite, caída, sin conexión, origen ajeno, 413, 400, 405, `no-store` y axe.
    - `offline`: 22/22.
  - Captura en móvil sin errores de consola.

## Lote 61: límites de uso que no se saltan inventando cabeceras — cerrado (2026-12-08)

- **Hallazgo de la revisión automática de seguridad sobre el lote 60:** la clave de uso salía de la primera entrada de `x-forwarded-for` o de `x-real-ip`, que puede escribir cualquier cliente. Cambiándola en cada petición se saltaba el límite por cliente.
- **Arreglo (`direccionCliente`, puro):** las cabeceras reenviadas solo se usan si se declara `FV_IA_SALTOS_PROXY=N`, el número de proxies de confianza. Entonces se toma la dirección que añadió el más externo de ellos, la N-ésima desde la derecha, y lo que el cliente antepone no cuenta. Sin declararlo, una sola clave compartida, que es conservador para el gasto. `x-real-ip` ya no se usa.
- **Pruebas:** +1 unitaria con 7 casos (2741 unitarias en verde); tsc y ESLint limpios; build y e2e `entrenador-generativo` 8/8 (servidor simulado, con un cuerpo grande sin `Content-Length` fiable) y `entrenador` 10/10 con 1 worker.
- **Segundo hallazgo de la revisión (tope del cuerpo):** sin `Content-Length`, o con transferencia por trozos, `request.text()` leía el cuerpo entero antes de comprobar el tamaño. Ahora se lee por trozos contando bytes y se corta al pasar de 40 KB (413).
- **Origen:** no se exige la cabecera `Origin`, porque un cliente que no sea un navegador la puede inventar y no protegería nada. El gasto lo acotan los topes globales.

## Lote 62: Google Gemini como proveedor principal, solo en el nivel gratuito — cerrado (2026-12-08)

- **Documentación oficial consultada:**
  - Context7 (`/websites/ai_google_dev_gemini-api`): formato de `generateContent`, `system_instruction`, varios turnos y `thinkingLevel`.
  - Páginas de precios, límites y modelos de Google, leídas por un subagente; `ai.google.dev` redirige a `aistudio.google.com`, y parte de la página de precios llegó resumida.
- **Clave:**
  - `.env.local` existe, está ignorado por Git y no hay ningún `.env` versionado.
  - La clave no se ha mostrado en ningún momento.
  - Una consulta de metadatos (`models.get`, sin generar texto) confirmó que la clave es válida y que `gemini-3.8-flash` admite `generateContent`.
  - Búsqueda de la clave en 2254 archivos compilados (cliente, servidor y `public`): 0 coincidencias.
- **Implementado:**
  - Proveedor Gemini con una lista de modelos gratuitos y sin recambio a modelos de pago ni a Claude.
  - Error propio de cuota agotada, límites de partida conservadores y aviso de privacidad del nivel gratuito.
  - Pruebas que nunca hacen peticiones reales.
- **No ejecutado: la petición real de prueba.** Desde la API no se puede comprobar si el proyecto de Google tiene facturación activada, y con facturación incluso los modelos gratuitos se cobran. Se hará una sola petición cuando se confirme en AI Studio que el proyecto está en el plan gratuito, sin facturación.
- **Pruebas:**
  - 2746 unitarias en verde (+5 en `entrenador-gemini.test.ts`, todas con `fetch` falso): contrato de `generateContent`, clave solo en la cabecera, razonamiento oculto, bloqueos, cortes, modelos de pago rechazados, y 429, 403, facturación, 404 y 503 sin reintentos ni otro proveedor.
  - tsc y ESLint limpios; build.
  - E2E con 1 worker:
    - `entrenador`: 12/12, incluido el aviso de privacidad con estado simulado y la comprobación de que el servidor de pruebas sale «no configurado» aunque `.env.local` tenga Gemini.
    - `entrenador-generativo` (simulado): 8/8.

## Lote 63: prueba real de Gemini (sin respuesta: el equipo se suspendió) y recuperación del entrenador — cerrado (2026-12-08)

- **Comprobaciones previas:**
  - `FV_IA_PROVEEDOR=gemini` y `GEMINI_API_KEY` con valor (no mostrada); modelo `gemini-3.8-flash` (por defecto).
  - `models.get` respondió 200 con `generateContent`.
  - El proveedor no tiene recambio: Gemini nunca pasa a otro modelo ni a Claude.
- **Petición real (una, autorizada): SIN RESPUESTA.**
  - El registro de Windows muestra que el equipo entró en suspensión a las 08:01:12, unos 16 s después de enviarla, y despertó a las 08:19:51.
  - Al reanudarse, el corte del servicio la dio por vencida («El modelo tardó demasiado», 1 134 986 ms de reloj contando la suspensión).
  - No hay modelo, tokens ni texto que evaluar. No se sabe si Google llegó a contarla en la cuota.
  - No se repitió, por la instrucción de no repetirla automáticamente.
- **Investigación sin llamadas de generación:**
  - `countTokens` respondió 200 en 368 ms: la red, la clave y el modelo funcionan.
  - El corte del servicio funciona en 1 s, tanto en Node como dentro de `atenderPeticion`, con un servidor local que no responde o que deja el cuerpo colgado.
- **Para repetirla con autorización:** `npm run prueba:gemini-real`.
  - Hace una sola petición por ejecución, por el camino de la app, y muestra modelo, latencia, tokens y respuesta sin la clave.
  - Nunca entra en `npm test`: usa su propia configuración (`vitest.real.config.ts`).
  - Hay que mantener el equipo despierto mientras dura.
- **Recuperación del entrenador (defectos demostrados y corregidos):**
  - Quien quiere aprender una posición («Quiero aprender a jugar de pívot», «Soy cierre», «Juego de ala», «Soy arquero») recibe primero la ruta de esa posición y solo material cuyo título es de esa posición. Antes, la ruta no aparecía o salía la última.
  - Un portero que pregunta por sus «salidas» ya no recibe la salida de presión de los jugadores de campo.
  - Quien empieza desde cero recibe la ruta «Empiezo desde cero».
  - «¿Qué diferencia hay entre el futsal y el fútbol 11?» no encontraba nada; ahora se apoya en los conceptos de reglas (jugadores, balón, 4 segundos…).
  - Las preguntas largas con varias partes («sistema 3-1…, el pívot… y cómo defenderlo») casi no encontraban documentos: ahora se busca cada parte por separado. «funciona», «fútbol», «sala», «futsal» y «tiene» pasan a ser palabras vacías.
- **Reglas del sistema:**
  - Separar ataque y defensa.
  - Decir de qué depende una decisión en vez de dar reglas universales.
  - No inventar resultados, evaluaciones ni progresos de la persona, ni afirmar que domina algo.
  - Invitar a abrir el material citado.
- **Pruebas:**
  - 2756 unitarias (+10 en `entrenador-recuperacion.test.ts`); tsc y ESLint limpios; build.
  - E2E: `entrenador` 12/12 y `entrenador-generativo` (simulado) 8/8.

## Lote 64: cuatro situaciones «Decide tú» para competencias que no tenían ninguna — cerrado (2026-12-08)

- **Nuevas** (`src/domain/decisiones-academia.ts`, práctica de campo [P] con fuentes):
  - «Tu compañero no tiene pase» (apoyos, S27 y S3): quedarte tapado, abrir una línea de pase (preferible) o alejarte.
  - «Un atacante viene hacia ti» (contención, S38 y S3): lanzarte, temporizar perfilado hacia la banda (preferible) o correr hasta tu portero.
  - «Portero: ¿salir o esperar?» (salidas del portero, S4): quedarte en la línea, salir rápido cuando el control es largo (preferible) o tirarte antes de tiempo.
  - «Saque de banda en tu campo» (balón parado, S24 y S46): esperar y agotar los cuatro segundos, sacar al ala marcada o sacar atrás al cierre libre (preferible).
- Cada una dice qué dato cambiaría la mejor opción; ninguna se presenta como verdad universal.
- **Pruebas:**
  - Las comprobaciones de física de siempre: velocidades, solapamientos, pases que no atraviesan rivales y continuidad desde el momento de decidir.
  - 5 pruebas nuevas comprueban que lo que se enseña se ve en la escena: la línea de pase tapada y luego libre, el defensor entre el balón y la portería, el portero que llega antes al balón y los rivales a 5 m del saque.
- **Auditoría de cobertura:** desaparecen los huecos «sin situación» de apoyos, contención y balón parado. Quedan como deuda conocida:
  - Sin progresión: presión, balón parado, resistencia y decisiones.
  - Sin lección: desplazamientos y blocaje del portero.
  - Pocos ejercicios: salidas del portero.
- **Validación:**
  - Unitarias en verde; tsc y ESLint limpios; build.
  - E2E: `centro-tactico` 18/18 y `recorrido` 6/6.
  - Captura móvil de la situación del portero sin errores de consola.

## Lote 65: porteros — desplazamientos, atrapar y desviar, y salidas (también para el portero solo) — cerrado (2026-12-08)

- **Lecciones nuevas** (práctica de campo [P], S4), con señales, prerrequisitos y su competencia:
  - «Portero: desplázate sin cruzar las piernas» (principiante; jugada «portero-desplazamientos»).
  - «Portero: atrapar, desviar y caer sin hacerte daño» (intermedio; demostración «blocaje»).
- **Ruta «Portero»:** pasa de 4 a 6 lecciones, en este orden: ángulo, desplazamientos, manos, pies y reloj, atrapar y desviar, uno contra uno y portero-jugador.
- **Ejercicios nuevos** (`ejercicios-portero-academia.ts`):
  - «Salir cuando el balón se separa del pie, achicar cuando va pegado»: intermedio, portero y un atacante, con la jugada «1 contra portero».
  - «Portero solo: salir al rebote lento, quedarte ante el fuerte»: iniciación, sin compañeros, con pared y un esquema nuevo dibujado para este ejercicio (no se reutiliza ninguna demostración de jugadores de campo).
  - Los dos tienen objetivo, pasos, dosis, errores, progresión y regresión que cambian una sola variable, adaptación a la fatiga y riesgos con precauciones.
- **Auditoría de cobertura:** desaparecen «sin lección» en desplazamientos y blocaje, y «pocos ejercicios» en salidas. Quedan como deuda conocida, todos por falta de progresión: presión, balón parado, resistencia y decisiones.
- **Validación:**
  - 2812 unitarias en verde; tsc y ESLint limpios; build.
  - E2E: `lecciones` 10/10, `rutas` 8/8 y `demostraciones` 22/22.
  - Ficha y lección en móvil con axe (WCAG 2.2 AA) sin violaciones, sin desbordamiento y sin errores de consola.

## Lote 66: progresión en presión, balón parado y resistencia, y sesiones que aprovechan los grupos grandes — cerrado (2026-12-08)

- **Ejercicios nuevos** (`ejercicios-academia.ts`), cada uno con su esquema dibujado para él (`esquemas-academia.ts`):
  - «Saltar a presionar con la señal: el pase lento»: iniciación, 3 personas. Antes, «Presión» solo tenía ejercicios avanzados de 4 a 10 personas.
  - «Saque de banda en cuatro segundos: saca al compañero libre»: iniciación, 4 personas, con el reglamento S24. Antes, «Balón parado» solo tenía jugadas ensayadas de nivel intermedio. Enlaza con la situación «Saque de banda en tu campo».
  - «Esfuerzos repetidos con balón: sprint corto y pausa incompleta»: avanzado, 1 persona. Antes, «Resistencia» solo tenía ejercicios de nivel intermedio. Incluye riesgos de sprint, una adaptación a la fatiga que corta la serie si cae la calidad y una alternativa más suave.
- **Sesiones con grupos grandes:**
  - Al añadir ejercicios, la prueba «con nueve personas y portero, la sesión de Defensa usa ejercicios colectivos» bajó de 4 a 2 ejercicios distintos en 28 días.
  - Causa: la rotación diaria depende de la longitud de la lista, no del ejercicio nuevo, que ni siquiera se elegía.
  - Corrección de fondo: con 6 o más jugadores de campo, la sesión pone primero los ejercicios de 4 o más jugadores de campo (partición estable que respeta la rotación y la personalización). Con poca gente no cambia nada.
  - Prueba nueva específica; la prueba original no se ha tocado y vuelve a pasar.
- **Auditoría de cobertura:** solo queda un hueco conocido, «Lectura del juego y decisiones», sin progresión porque sus juegos reducidos son todos de nivel intermedio.
- **Validación:**
  - 2845 unitarias en verde; tsc y ESLint limpios; build.
  - E2E: `app` 18/18, `personalizacion` 8/8 y `demostraciones` 22/22.
  - Las tres fichas nuevas en móvil con axe sin violaciones, sin desbordamiento y sin errores de consola.

## Lote 67: el entrenador sin conexión entiende «quiero aprender a jugar de…» — cerrado (2026-12-08)

- **Defecto demostrado:**
  - «Quiero aprender a jugar de portero» devolvía ejercicios de jugadores de campo y recomendaba la lección del pívot.
  - «Quiero aprender a jugar de pívot» daba ejercicios sueltos sin la ruta de la posición.
  - La intención de posición solo reconocía «soy pívot».
- **Corrección:**
  - La intención reconoce también «ser», «jugar de», «juego de», «juega de», «jugando de» y «posición de».
  - La respuesta por posición añade «La posición, explicada» (concepto «Portero, cierre, alas y pívot») a la ruta y a su práctica en la pista.
  - El camino generativo ya anclaba la ruta desde el lote 63.
- **Pruebas:**
  - 5 nuevas en `asistente.test.ts`: cuatro formas de pedirlo llevan a la ruta y al concepto, y al portero solo se le dan ejercicios de portero.
  - 2851 unitarias; build; E2E `entrenador` 12/12.

## Lote 68: rutas por objetivo — primer toque, pase, finalización y visión de juego — cerrado (2026-12-08)

- **Cuatro rutas nuevas** hechas solo con lecciones publicadas y respetando los prerrequisitos: «Mejorar el primer toque», «Mejorar el pase», «Mejorar la finalización» y «Mejorar la visión de juego».
  - Para defender ya existe «Defender mejor».
  - Cada ruta declara sus competencias clave (campo nuevo y opcional `competencias`). «Llevarlo a la pista: lo clave de este objetivo» ofrece un ejercicio por competencia y una situación «Decide tú» cuando la hay.
  - Así cada ruta encadena concepto, lección, demostración, práctica y decisión.
  - El avance sigue saliendo del progreso de cada lección y de las sesiones reales: no se guarda nada nuevo y nada certifica que alguien domine una destreza.
- **Pruebas:**
  - `rutas-objetivo.test.ts` (3): lecciones y competencias reales, práctica y decisión en cada ruta, y las rutas de posición sin cambios.
  - E2E nuevo en `rutas.spec.ts`.
  - 2854 unitarias; build; E2E `rutas` 10/10 (con axe y todo desplegado) y `recorridos` 9/9.

## Lote 69: los sistemas, enteros — 3-1, 4-0, 2-2 y portero-jugador — cerrado (2026-12-08)

- **Fichas:** las cuatro fichas de sistema (`fichas-tacticas.ts`) tienen un bloque `sistema` nuevo (práctica de campo [P], con S30, S31, S32 y S3 como contexto). Incluye:
  - Organización y rotaciones.
  - Qué hace cada papel.
  - Ventajas y otras tantas desventajas.
  - Cómo atacar con él y cómo defenderlo si lo usa el rival.
  - Claves y errores ampliados, y más ejercicios para practicarlo.
- **Cancha:** la ficha de la jugada muestra «El sistema, entero» con esas secciones y avisa de que no hay un sistema mejor para todo: depende del rival, del marcador y de los jugadores.
- **Entrenador:**
  - El índice incluye el contenido de los sistemas.
  - Al modelo le llega, como documento, la organización, los papeles y cómo defenderlo, que es justo lo que pide la pregunta de la prueba real.
  - El resumen de cada documento pasa de 400 a 700 caracteres.
- **Pruebas:**
  - `fichas-sistemas.test.ts` (6) y una prueba nueva de recuperación.
  - E2E nuevo en la cancha: secciones visibles, axe sin violaciones y sin desbordamiento.
  - 2861 unitarias; build; E2E `centro-tactico` 20/20 y `entrenador-generativo` (simulado) 8/8. Captura móvil revisada.

## Lote 70: decidir antes de recibir — sin huecos en la auditoría de las 37 competencias — cerrado (2026-12-08)

- **Ejercicio nuevo:** «2 contra 2 con apoyos a dos toques: decide antes de recibir».
  - Avanzado, 6 personas, con su esquema propio y la pregunta de control «¿Dónde estaba el libre antes de recibir?».
  - Da progresión a «Lectura del juego y decisiones», que solo tenía juegos reducidos de nivel intermedio.
- **Auditoría de cobertura:** la lista de huecos conocidos queda vacía. Las 37 competencias tienen al menos tres ejercicios como tema principal en dos niveles, con demostración, lección y, en las tácticas, situación «Decide tú». Abrir un hueco nuevo hace fallar la prueba.
- **Validación:**
  - 2872 unitarias; tsc y ESLint limpios; build.
  - E2E: `demostraciones` 22/22 y `areas` 12/12.
  - Ficha en móvil con axe sin violaciones, sin desbordamiento y sin errores de consola.

## Lote 71: aprender de equipos reales — casos documentados en la cancha, la biblioteca y los dos entrenadores — cerrado (2026-12-08)

- **Investigación** (subagente; páginas leídas mediante extracción resumida y vídeos no vistos):
  - Fuentes: 9 nuevas de FIFA Training Centre y UEFA (S58 a S66), registradas con lectura «resumen».
  - Sin análisis verificables encontrados: Benfica (salvo como rival), Inter Movistar, ElPozo, Kairat, Irán, Paraguay, Francia y Marruecos (solo menciones). No se ha inventado nada sobre ellos.
- **Casos documentados (8):**
  - Argentina presiona al portero-jugador de Kazajistán (Mundial 2024).
  - España mantiene su 4-0 tras ir por detrás (Mundial 2024).
  - Brasil en los córneres y los errores defensivos de Cuba que describe FIFA (Mundial 2024).
  - El 1-3 de Palma contra el portero-jugador de Benfica (Champions 2022/23).
  - Sporting roba al portero-jugador de Palma (final de la Champions 2025/26; es una crónica, no prueba que fuera un error).
  - Pérdidas del portero que juega como uno más en Kazajistán (EURO 2022).
  - El 4-0 base de Portugal con un solo pívot (EURO 2022).
  - Japón salta tarde a presionar contra España (Mundial 2021).
- **Integración:**
  - Cancha: lista filtrable y casos dentro de la ficha de su jugada.
  - Biblioteca: enlaces a los casos desde los ejercicios.
  - Entrenador sin conexión: responde por equipo o por «ejemplos reales» y dice cuándo no hay casos.
  - Gemini: recibe los casos como documentos etiquetados y tiene una regla de atribución.
- **Pruebas:**
  - `casos-tacticos.test.ts` (14): ids únicos, hechos con fuente y URL, separación entre hecho, análisis y propuesta, errores que describe la fuente (no deducidos del resultado) y enlaces reales.
  - 5 en el asistente y 3 en la recuperación.
  - 2 E2E: filtro, enlace directo, axe sin violaciones, sin desbordamiento y enlace desde la biblioteca.
  - 2894 unitarias; build; E2E `centro-tactico` 24/24, `offline` 22/22, `entrenador` 12/12 y `entrenador-generativo` (simulado) 8/8.
  - Captura móvil revisada.

## Lote 72: «Decide tú» inspirada en un caso real — cerrado (2026-12-08)

- **Situación nueva:** «¿Saltar al portero-jugador?». Es original e inspirada en los casos de Argentina (S58) y Palma (S61); no reconstruye ningún partido.
  - Opciones: saltar solo, cerrar el pase por dentro y saltar todos a la señal (preferible aquí) o replegar.
  - La consecuencia del repliegue aclara que no es un error en sí.
  - «Cuándo cambiaría» recoge pocos segundos con ventaja, un portero-jugador con buen juego de pies y las faltas acumuladas.
- **Campo nuevo y opcional `casoReal`** en las situaciones: la pantalla avisa de que es una situación original inspirada en un caso, no una reconstrucción, y enlaza el caso. El caso enlaza la situación de vuelta.
- **Competencia:** «Defender en inferioridad».
- **Pruebas:**
  - Física de siempre (327 comprobaciones).
  - Prueba de ida y vuelta entre caso y situación, y E2E nuevo.
  - 2903 unitarias; build; E2E `centro-tactico` 26/26 y `recorrido` 6/6. Captura móvil revisada.

## Lote 73: sistemas a fondo — variantes, cambios de sistema, adaptación y conceptos de defensa — cerrado (2026-12-08)

- **Auditoría (T13):** ya existían las cuatro fichas de sistema (3-1, 4-0, 2-2 y portero-jugador) con organización, papeles, ventajas, desventajas y cómo atacar con él y defenderlo. Faltaban las variantes, los cambios de sistema y las defensas como conceptos.
- **Fichas (T14 y T16):** cada sistema añade:
  - Variantes y dibujos, cada uno marcado como «variante» o «disposición momentánea». El rombo o 1-2-1 se explica como el dibujo del 3-1, no como otro sistema.
  - Cambios a otro sistema con su señal, quién lo inicia, los compañeros, el equilibrio, los espacios, los riesgos y la respuesta del rival: 3-1 → 4-0, 4-0 → 3-1, 2-2 → 3-1, del portero-jugador a la defensa tras perder, y vuelta al ataque con portero. El aviso dice que ningún cambio es automático.
  - «Si el rival cambia» (perspectiva C).
  - Cuándo conviene, cuándo evitarlo y cómo practicarlo con pocos jugadores, diciendo qué no se puede entrenar solo.
  - Todo va en desplegables para no cargar la ficha.
- **Conceptos nuevos (T15):**
  - «Sistema, variante y disposición», con las notaciones de los informes: 1-4-0, 1-3.
  - «Defensa individual, zonal y mixta».
  - «Presión alta, media y bloque bajo».
  - «Cambiar de organización durante la jugada».
  - «Superioridades e inferioridades: qué permite el reglamento», con S24.
  - Los dos entrenadores los consultan sin cambios: ya indexan los conceptos.
- **Recuperación para Gemini:** con más documentos, la pregunta larga del 3-1 dejó de traer su jugada. Ahora, si falta la explicación, la cancha o la práctica, se busca por partes solo lo que falta.
- **Pruebas:**
  - 2 unitarias de sistemas nuevas y 2 E2E.
  - 2908 unitarias; build; E2E `centro-tactico` 30/30 y `entrenador` 12/12.

## Lote 74: grandes estrategias y entrenadores, enseñadas desde los dos lados — cerrado (2026-12-08)

- **Investigación** (subagente; páginas leídas mediante extracción resumida y vídeos no vistos):
  - Solo hay táctica contada por el propio entrenador en el caso de Marquinhos Xavier (entrevista de FIFA, S67).
  - De Jorge Braz, las entrevistas de FIFA no tienen contenido táctico. De Jesús Velasco no hay transcripción (vídeo de la RFEF). Nuno Dias, Vadillo y Lucuix no tienen fuentes propias. No se ha atribuido nada a ninguno de ellos.
  - Fuentes nuevas: S67 a S70.
- **Casos nuevos (5, todos buenas decisiones o referencias):**
  - Brasil 2024: defensa organizada y alternancia entre 3-1 y 4-0, con el entrenador citado (S67 y S68).
  - Argentina 2024: 3-1 y pase directo al pívot para saltar la presión (S68).
  - RFU 2021: 4-0 con desmarque vertical hacia atrás y cambio de lado (S69).
  - Portugal 2021: varios sistemas en un mismo partido (S69).
  - Marruecos 2021: salida de presión en 4-0 y el portero como quinto en los saques de banda (S70).
  - Kazajistán contra Ferrão en 2021 se descartó como caso de defensa: Brasil ganó y Ferrão marcó, así que la fuente no basta para enseñarlo como acierto.
- **Desde los dos lados:**
  - Campo `comoContrarrestarlo` («Desde el otro lado»), obligatorio en todas las buenas decisiones y siempre como análisis o propuesta.
  - Campo `entrenador`, solo si un hecho con fuente recoge sus palabras.
  - El entrenador sin conexión y Gemini incluyen esa perspectiva.
- **Pruebas:**
  - 2 de casos y 1 del asistente.
  - El E2E del filtro ahora comprueba que todo lo filtrado es del equipo elegido, en vez de contar exactamente un caso.
  - 2916 unitarias; build; E2E `centro-tactico` 30/30 y `offline` 22/22.

## Lote 75: cambio de sistema animado — del 3-1 al 4-0 — cerrado (2026-12-08)

- **Jugada nueva:** «Del 3-1 al 4-0: el pívot baja y el ala ataca su espacio» (`escenas-sistemas.ts`).
  - Es una simulación didáctica y lo dice en su descripción: no recrea ningún partido. Se inspira en el 4-0 con desmarque vertical hacia atrás que describe FIFA (S69).
  - 4 contra 4 con portero: el pívot baja, su defensor le sigue, el ala contraria ataca en diagonal la zona vacía, el pívot juega de primeras al espacio y el ala tira. El cierre se queda atrás para mantener el equilibrio.
  - Su ficha explica la señal (que el defensor siga al pívot), cuándo arrancar y qué errores evitar.
  - Enlaza con el caso de la RFU.
- **Entrenadores:** los dos encuentran la jugada al preguntar «Enséñame una transición del 3-1 al 4-0» o «¿Cómo se pasa del 3-1 al 4-0?».
- **Pruebas:**
  - Física de siempre: velocidades, solapamientos, pases que no atraviesan rivales y tiro entre los postes.
  - 1 prueba de recuperación y 1 del asistente.
  - 2923 unitarias; build; E2E `centro-tactico` 30/30. Captura móvil revisada.

## Lote 76: decisión avanzada «¿Seguir en 4-0 o meter un pívot?» — cerrado (2026-12-08)

- **Situación original**, inspirada en el caso de Portugal 2022 (S64), cuyo 4-0 se volvió previsible y creaba pocas ocasiones claras. Contra un bloque bajo, las opciones son:
  - Seguir circulando: el balón va y vuelve sin ocasión.
  - Que un compañero entre como pívot entre los defensores: dos defensores se cierran sobre él, descarga y llega un tiro con espacio. Es la preferible aquí.
  - Tirar de lejos: el tiro choca con un defensor y el rival sale.
- «Cuándo cambiaría»: si el rival defiende arriba con espacio a su espalda, si anticipa al pívot con cobertura, o si queda poco tiempo y vais ganando.
- **Competencia:** «Rotaciones y sistemas». El caso de Portugal enlaza la situación.
- **Pruebas:**
  - Física de siempre.
  - 2 de lógica deportiva: los defensores se cierran sobre el pívot y quien descarga recibe libre.
  - E2E nuevo.
  - 2935 unitarias; build; E2E `centro-tactico` 32/32. Captura móvil revisada.

## Lote 77: casos reales dentro de las rutas y de los recorridos de competencia — cerrado (2026-12-09)

- **Auditoría inicial:**
  - main en 0d7e483; solo están modificados `AGENTS.md` y `.agents/`, que son ajenos. El worktree de Codex está limpio.
  - `codex/auditoria-entrenador` (e70426b) sigue sin integrar y toca `asistente.ts` y `entrenador-servicio.ts`.
  - `vistas/Leccion.tsx` lo modifican 8 ramas de Codex sin integrar, así que mostrar casos dentro de la lección SIGUE BLOQUEADO.
  - Rutas, competencias, fichas, cancha y conceptos no los toca ninguna rama de Codex.
- **Recorrido de cada competencia (Academia):** paso nuevo «Un equipo real» entre «Verlo en la cancha» y «Practicarlo», con hasta 3 casos.
  - Van primero los casos que no tienen otra competencia donde aparecer, así todos los casos se ven en algún recorrido.
  - Si la competencia no tiene casos (técnica, físico), el paso no aparece: no se presenta como deuda.
- **Rutas:** desplegable «Verlo en equipos reales», con cada caso detrás de la primera lección de la ruta que explica su principio («Después de «Sistemas 3-1, 4-0 y 2-2»: …»).
  - Hasta 3 casos por ruta, eligiendo primero los que caben en menos rutas y mostrándolos en el orden de la ruta.
  - Una ruta sin lecciones relacionadas, como «Empiezo desde cero», no muestra ninguno.
- **Pruebas:**
  - `rutas-casos.test.ts` (4): cada caso aparece en una ruta pertinente, sin ids rotos ni duplicados, en el orden de la ruta, con los prerrequisitos intactos y nada forzado en «desde cero».
  - 2 en `recorrido-competencia.test.ts`, cuya comprobación de enlaces ahora reconoce los casos y falla ante un enlace de la cancha desconocido.
  - 2 E2E: abrir el caso desde la ruta, y el recorrido con axe.
  - 2941 unitarias; build; E2E `rutas` 12/12, `recorrido` 8/8 y `offline` 22/22. La primera ejecución de `offline` dio 21/22 con un tiempo agotado mientras el equipo se suspendía (registro de Windows); al repetirla con el equipo despierto, 22/22.

## Lote 78: fichas de las organizaciones defensivas — cerrado (2026-12-09)

- **`domain/defensas.ts`** (nuevo y puro): 8 fichas, cada una con su clase visible para no confundir:
  - Sistemas: individual, zonal y mixta.
  - Variantes (la altura a la que se aplica un sistema, no otro sistema): presión alta, presión media y bloque bajo.
  - Situaciones especiales: defensa del portero-jugador y defensa en inferioridad.
- **Cada ficha incluye:** organización, qué busca impedir, papeles, claves (orientación, distancia, coberturas, permutas, basculación, saltos, segundo palo), señales, errores con su corrección, cómo atacarla (perspectiva del rival), «si el rival cambia», ventajas, riesgos, jugadas, ejercicios y competencias.
- **Fuentes:** lo que viene de una fuente concreta la cita: pasarse las marcas en la presión (S65), la señal del segundo pase (S65), el 1-3 de Palma (S61), la presión de Argentina (S58) y el desmarque de la RFU (S69). El resto es práctica de campo [P].
- **Dónde se ve, sin pantallas nuevas:**
  - Conceptos: sección «Organizaciones defensivas» con desplegables y acceso desde el índice de tipos.
  - Cancha: la ficha de cada jugada enlaza «Organización defensiva que se ve aquí».
- **Entrenadores:**
  - Las fichas se indexan como conceptos (`/conceptos#defensa-<id>`), sin tipo nuevo en `asistente.ts`.
  - El entrenador sin conexión explica una defensa desde los dos lados: si se pregunta cómo atacarla, eso va primero.
  - «Entre defensa individual y zonal» compara ahora las dos fichas: la segunda parte hereda el sustantivo de la primera.
  - Una pregunta del tipo «cómo atacar…» ya no cae en una jugada poco relacionada cuando un concepto encaja mucho mejor.
  - Gemini recibe la ficha con «Cómo atacarla».
- **Pruebas:**
  - `defensas.test.ts` (12), 3 del asistente y 1 de recuperación.
  - E2E nuevo en la cancha y en Conceptos, con axe y sin desbordamiento.
  - 2957 unitarias; build; E2E `centro-tactico` 34/34 y `entrenador` 12/12. Captura móvil revisada.

## Lote 79: más transiciones animadas — del 4-0 al 3-1 y la pérdida con portero-jugador — cerrado (2026-12-09)

- **Jugadas nuevas** (motor de escenas de siempre; las dos son simulaciones didácticas y lo dicen):
  - «Del 4-0 al 3-1: pasa, corta y se queda de pívot»: contra marcaje al hombre, quien corta se queda arriba de espaldas, el ala ocupa su sitio atrás, el nuevo pívot protege y descarga, y el ala que llega tira.
  - «Pérdida con portero-jugador: volver a la portería y retrasar el tiro»: el pase horizontal arriesgado se corta; el portero-jugador vuelve por el camino más corto y el ala persigue al que roba para que tire con prisa. Se inspira en lo que documentan S62 y S63, sin reconstruir sus partidos.
  - Cada una tiene su ficha: objetivo, señal, errores y ejercicios.
- **Enlaces:**
  - Los cambios de sistema de las fichas enlazan su animación con «Verlo animado»: 3-1 → 4-0, 4-0 → 3-1 y portero-jugador → defensa.
  - Los casos de Sporting 2026 y Kazajistán 2022 enlazan la jugada de la reorganización.
- **Recuperación para Gemini:** las jugadas de cambio de sistema también contienen «3-1» y empataban con la ficha del 3-1 en las preguntas sobre el sistema. Ahora, si se nombra un solo sistema y no se pide una transición («del X al Y»), su ficha va siempre.
- **Pruebas:**
  - Física de siempre.
  - 1 de fichas, 2 del asistente, 1 de recuperación y 1 E2E.
  - 2975 unitarias; build; E2E `centro-tactico` 36/36, `entrenador` 12/12 y `offline` 22/22. Captura móvil revisada.
- **Transiciones todavía sin animar**, que dependen de una escena defensiva nueva: 2-2 → 3-1, ataque posicional → contraataque, presión alta → repliegue e individual → zonal. Hay jugadas existentes de contraataque y repliegue (`contraataque-3v2`, `repliegue-3v2`).

## Lote 80: cinco casos nuevos y reparto global de los casos en los recorridos — cerrado (2026-12-09)

- **Investigación de informes completos** (subagente; páginas leídas mediante extracción resumida y vídeos no vistos). No se pudieron leer, y se documenta:
  - Los informes técnicos de la UEFA Futsal Champions League: uefatechnicalreports.com solo carga con JavaScript.
  - El PDF de la EURO de Futsal 2022 y el FIFA Futsal Coaching Manual: superan el tamaño máximo de lectura.
  - Los informes de partido de FIFA de 2024: son imágenes sin texto.
  - No hay ningún PDF dentro del proyecto.
- **Fuentes nuevas:** S71 («The low-block and low press», FIFA 2021), S72 («Group Stage Review», FIFA 2024) y S73 («five key observations», FIFA 2024).
- **Casos nuevos (18 en total):**
  - Palma 2022/23: el 4-0 para controlar con ventaja en la final contra Sporting, con el planteamiento del entrenador que elogia el observador de UEFA (S61).
  - Paraguay 2021: cambio rápido a un 2-2 zonal contra los regateadores de España (S71), y su bloque alto contra Argentina (S65).
  - Marruecos 2024: bloque alto mantenido tras perder contra Portugal (S72 y S73). Es una referencia: la fuente no da el marcador.
  - Francia 2024: rompe la presión de Argentina con regates y desmarques a la espalda (S68).
  - Uzbekistán 2024: power play paciente contra Paraguay (S73), sin resultado en la fuente.
- **Sin fuente sólida, no se añadió nada sobre:** Barcelona, Inter Movistar, ElPozo, Kairat, Japón en 2024 (no jugó ese Mundial), el plan de Kazajistán contra Ferrão (no se describe) ni Irán (solo menciones de estilo).
- **Reparto en los recorridos:** con más casos, uno se quedaba sin sitio. Ahora el reparto es global: cada caso tiene un sitio garantizado en la competencia menos ocupada de las suyas, y luego se rellenan los huecos.
- **Entrenador sin conexión:** ante un equipo sin casos, lista 8 casos y un enlace a la lista completa de la cancha, en vez de los 18.
- **Pruebas:** 2980 unitarias; build; E2E `centro-tactico` 36/36, `rutas` 12/12 y `recorrido` 8/8.

## Auditoría de seguridad (fase G, 2026-12-09)

- **HawkScan: NO EJECUTADO.**
  - Es el plugin «stackhawk-hawkscan» de Claude Code: un análisis dinámico que necesita la herramienta `hawk` y una cuenta de StackHawk con `HAWK_API_KEY`.
  - Ninguna de las dos está en el equipo y el repositorio no tiene `stackhawk.yml`.
  - No forma parte del proyecto, y `AGENTS.md` prohíbe los servicios externos: no se instala ni se pide ninguna clave.
- **Ejecutado:**
  - Gitleaks 8 local sobre `src`, `tests` y `docs`, y sobre todo el historial de Git: sin fugas.
  - Búsqueda de la clave de Gemini en 3929 archivos compilados (cliente, servidor y `public`): 0 coincidencias.
  - `.env.local` está ignorado y no hay ningún `.env` versionado.
- **Revisión manual del endpoint `/api/entrenador`:**
  - Sin cambios desde el lote 62.
  - Solo POST; mismo origen, o 403; cuerpo limitado a 40 kB por cabecera y por lectura; JSON inválido, 400; `no-store`; límites de uso.
  - La clave solo está en `src/servidor`, con `server-only`. `NEXT_PUBLIC_` solo se usa para el selector de paleta de revisión.
- **NO EJECUTADO por la regla de `AGENTS.md`** («sin auditorías que consulten registros remotos»): `npm audit`, `osv-scanner` y Semgrep con reglas del registro (`p/typescript`, `p/react`, `p/secrets`), aunque están instalados. Su último resultado documentado es del 2026-11-17 (GHSA-fc5q-39xc-vjpf en `picomatch`, solo en desarrollo). Ejecutarlos requiere autorizar esa consulta remota.

## Lote 81: de la presión alta al repliegue, animado — cerrado (2026-12-09)

- **Jugada nueva:** «Presión alta superada: replegar por dentro». Es una simulación didáctica y lo dice.
  - Los cuatro presionan arriba, el portero rival saca a la banda y un pase largo al pívot supera la presión.
  - A la señal, todos vuelven por dentro protegiendo el centro, y el pívot recibe de espaldas con el equipo ya detrás del balón.
  - Su ficha incluye la señal, cómo volver y los errores: equipo partido, volver por la banda, cierre que se lanza.
  - La ficha defensiva «Presión alta» la enlaza.
- **Entrenador sin conexión:** «hacemos», «hace», «nuestra» o «vuestro» pasan a ser palabras vacías. «¿Qué hacemos si superan nuestra presión alta?» encuentra ahora la jugada del repliegue.
- **Física:** el primer dibujo ponía al que presiona en la línea del saque del portero rival; la prueba de trayectorias lo detectó y se recolocó por fuera.
- **Pruebas:** 2988 unitarias; build; E2E `centro-tactico` 36/36, `entrenador` 12/12 y `offline` 22/22. Captura móvil revisada.

## Lote 82: «El regateador te gana los duelos» y cierre de la sesión nocturna — cerrado (2026-12-09)

- **Situación original**, inspirada en el caso de Paraguay 2021 (cambio a zona contra los regateadores de España, S71). Opciones:
  - Seguirle solo: te supera y tira.
  - Que un compañero venga a ayudar y otro cubra su zona: es pasar a zona cerca del balón, y el regateador tiene que jugar atrás. Es la preferible aquí.
  - Retroceder hasta el área: tira cómodo.
- «Cuándo cambiaría»: un tirador libre en el lado contrario, un regateador que siempre va a la banda, o cinco faltas acumuladas.
- **Competencia:** «Contención y 1 contra 1». El caso de Paraguay enlaza la situación.
- **Pruebas:**
  - Física de siempre, 2 de lógica deportiva y 1 E2E.
  - Regresión final: 2998 unitarias; build; E2E `centro-tactico` 38/38, `recorrido` 8/8, `rutas` 12/12, `offline` 22/22, `entrenador` 12/12 y `entrenador-generativo` (simulado) 8/8.

### Punto de continuación

- **Bloqueado:** mostrar los casos dentro de las lecciones. `vistas/Leccion.tsx` lo modifican 8 ramas de Codex sin integrar.
- **Pendiente de autorización:** auditorías que consultan registros remotos (`npm audit`, `osv-scanner`, Semgrep con reglas del registro) y HawkScan, que requiere una cuenta de StackHawk.
- **Transiciones sin animar:** 2-2 → 3-1, ataque posicional → contraataque, contraataque → ataque posicional, individual → zonal y ataque normal → portero-jugador.
- **Investigación:** leer los informes técnicos de UEFA (necesita un navegador con JavaScript) y el PDF de la EURO 2022 y el manual de FIFA (necesitan otra vía de lectura). Faltan fuentes para clubes españoles, Kairat e Irán como protagonistas.
- **Codex:** al integrar `codex/auditoria-entrenador`, conservar los enganches de `docs/ARQUITECTURA.md` (sección «lotes 77–81»).

## Lote 83: transiciones 2-2 → 3-1 y robo → contraataque — cerrado (2026-12-09)

- **Estado de partida verificado:** main en 5283267, sin cambios desde el informe anterior. Solo `AGENTS.md` y `.agents/`, que son ajenos. `codex/auditoria-entrenador` (e70426b) sigue sin integrar y su worktree está limpio. Memoria libre al empezar: unos 600 MB, así que todo se validó en secuencia.
- **Jugadas nuevas** (simulaciones didácticas, motor de siempre):
  - «Del 2-2 al 3-1»: un delantero se fija de pívot y el otro cae a la banda; atrás, uno pasa a cierre y el otro sube a ala. Pase al pívot, descarga y tiro.
  - «Robo y contraataque»: se corta el pase con el rival desordenado, se conduce por el centro con dos compañeros abriendo las bandas y el cierre atrás. 3 contra 2: pase al libre, devolución al centro y tiro.
- **Enlaces:** la ficha del 2-2 enlaza el cambio con «Verlo animado», y la ficha defensiva «Bloque bajo» enlaza el contraataque.
- **Física:** el primer dibujo del contraataque hacía pasar la carrera por la banda por encima de un rival. La prueba de colisiones lo detectó y se abrió la carrera.
- **Pruebas:** 2 del asistente y 1 E2E. 3014 unitarias; build; E2E `centro-tactico` 40/40 y `entrenador` 12/12. Captura móvil revisada.
- **Transiciones aún sin animar:** paso del ataque normal al portero-jugador, y contraataque → ataque posicional (asegurar cuando no hay superioridad).

## Lote 84: casos reales también en Conceptos, «Decide tú» y las fichas defensivas — cerrado (2026-12-09)

- **Dónde estaban:** cancha, rutas, recorridos de competencia, biblioteca y entrenadores. Ahora además:
  - **Conceptos:** cada concepto con jugada muestra «En equipos reales», como mucho dos casos.
  - **«Decide tú»:** tras elegir, «Equipos reales en situaciones parecidas», como mucho dos y sin repetir el caso que inspira la situación.
  - **Fichas defensivas:** «Equipo real: …» en «Ventajas, riesgos y práctica», como mucho tres casos que comparten jugada.
- **Lecciones: sigue bloqueado.** `Leccion.tsx` lo modifican 8 ramas de Codex. Mientras tanto, la lección llega a los casos por su jugada en la cancha.
- **Dominio:** `casosDeSituacion` y `casosDeJugadas` en `casos-tacticos.ts`.
- **Codex:** ninguno de los archivos tocados aparece en sus ramas sin integrar (comprobado).
- **Pruebas:**
  - 1 unitaria y 1 E2E.
  - 3015 unitarias; build; E2E `centro-tactico` 42/42.
  - Axe de Conceptos entero en móvil: sin violaciones, sin desbordamiento y sin errores de consola.

## Lote 85: auditoría de física, técnica y Mente; control en el suelo y potencia de remate — cerrado (2026-12-09)

- **Auditoría de cobertura** (182 ejercicios antes del lote, por tema principal):
  - Sin ningún ejercicio: control del balón en el suelo, primer toque, recepción perfilada, potencia de remate y selección del momento de disparo.
  - Con uno solo: movilidad, potencia, elongación, cambios de dirección, estabilidad, coordinación con balón, técnica individual, pase, conducción y giros, entre otros.
  - El primer toque y la recepción perfilada ya los trabajan los ejercicios de control orientado. No se duplican: queda pendiente reasignar o ampliar el tema.
- **Ejercicios nuevos**, con esquema propio y la estructura completa (objetivo, pasos, dosis, errores, progresión y regresión de una sola variable, fatiga y riesgos):
  - «Control en el suelo contra la pared: amortiguar con el interior y la planta»: iniciación, una persona, S25.
  - «Remate potente con el empeine tras conducción»: intermedio, una persona y portería, S43.
- **Mente y Flow: decisión pendiente.** No tiene audio grabado. La lectura guiada usa solo voces locales del dispositivo (`speechSynthesis` con `localService`), así que ya funciona sin conexión. Para ofrecer audios descargables hace falta grabar voz propia o una síntesis cuya licencia permita distribuir el audio. No se ha generado nada.
- **Pruebas:**
  - 3037 unitarias, incluidas la calidad de los esquemas y la cobertura; build.
  - E2E `demostraciones` 22/22.
  - Las dos fichas en móvil con axe sin violaciones, sin desbordamiento y sin errores de consola.

## Lote 86: decisión de portero — poner el balón en juego tras atrapar — cerrado (2026-12-09)

- **Situación nueva:** «Portero: atrapas con el rival descolocado». La competencia «Distribución» no tenía ninguna. Opciones:
  - Saque rápido con la mano al ala que arranca: contraataque con ventaja. Es la preferible aquí.
  - Jugar en corto con el cierre: no es un error, pero el rival repliega.
  - Saque largo al pívot marcado: el defensor anticipa y roba cerca de tu portería.
- «Cuándo cambiaría»: si el ala ya está marcada o el rival ha replegado, asegurar; con poco tiempo y ventaja, también. Recuerda la regla de los cuatro segundos (S24). Manual de porteros como contexto (S4).
- **Pruebas:**
  - Física de siempre, 2 de lógica (el balón llega antes al ala que a cualquier rival; en corto el rival repliega) y 1 E2E.
  - 3047 unitarias; build; E2E `centro-tactico` 44/44. Captura móvil revisada.
- Hay 24 situaciones «Decide tú»: 2 de portero y 22 de jugadores de campo.

## Lote 87: el entrenador sin conexión ante preguntas de partido — cerrado (2026-12-09)

- **Auditoría** con las preguntas de la prioridad E. Fallos demostrados y corregidos (prueba para cada uno):
  - «¿Qué sistema uso contra una presión alta?» explicaba cómo presionar. Ahora «contra la/una…» cuenta como querer atacar esa defensa y responde con «Cómo atacarla».
  - «¿Cómo defiendo un 4-0?» no daba cómo defenderlo: la expresión buscaba «defend» y «defiendo» no lo contiene. Ahora reconoce «defien» y, si es un sistema, da el «Para defenderlo» de su ficha y enlaza la ficha defensiva de esa jugada («La defensa, explicada»).
  - «¿Cómo reacciono si nos presionan arriba?» respondía con un ejercicio de zigzag. «Nos presionan (arriba)» se traduce a «salida de presión».
  - «Mi equipo está desordenado al perder el balón» activaba los casos reales por la palabra «equipo». Ahora solo los activan «real», «grandes equipos», «selección», «Mundial»…, y la pregunta lleva a transiciones y repliegue.
  - «Estamos con uno menos, ¿cómo defendemos?» y «¿Qué practico si perdemos muchos balones en la salida?» no encontraban nada. Ahora llevan a inferioridad y a salida de presión.
- **Regresión del lote 78 corregida:** desde ese lote, una pregunta como «¿cómo defiendo un saque de banda con pantalla?» explicaba el ataque sin decir cómo defenderlo. Ahora:
  - en una pregunta de defensa, solo se prefiere el concepto si es una ficha defensiva;
  - la explicación de una jugada de ataque avisa y añade las lecciones de defensa.
- **Prueba antigua actualizada:** decía que el 3-1 no tenía cómo defenderse; desde el lote 69 la ficha lo explica. El aviso se sigue comprobando con una jugada de ataque que no es un sistema.
- **Pruebas:** 6 nuevas. 3053 unitarias; build; E2E `entrenador` 12/12 y `entrenador-generativo` (simulado) 8/8.

## Lote 88: del contraataque al ataque posicional, animado — cerrado (2026-12-09)

- **Jugada nueva:** «Sin superioridad, asegurar: del contraataque al ataque posicional». Es una simulación didáctica.
  - Robas, pero el rival ya tiene dos defensores atrás y dos que vuelven. Frenas, juegas atrás al cierre que llega y el equipo se coloca en 3-1.
  - Su ficha explica la señal (contar atacantes y defensores), los errores y los ejercicios.
- **Entrenador sin conexión:** «¿Cuándo es mejor asegurar el balón en vez de contraatacar?» la encuentra.
- **Transición que no se anima:** el paso al portero-jugador. El motor de escenas exige que un portero no se aleje de su portería y modela al portero-jugador como jugador de campo, así que la salida del portero no se puede dibujar sin cambiar esa regla. La ficha del portero-jugador ya explica el cambio y la vuelta, y la pérdida con portero-jugador sí está animada (lote 79).
- **Pruebas:** 3061 unitarias; build; E2E `centro-tactico` 44/44 y `offline` 22/22. Captura móvil revisada.

## Lote 89: elegir entre el Entrenador Futsal Vision y Gemini — cerrado (2026-12-09)

- **Estado de partida verificado:** main en 3459d39; solo `AGENTS.md` y `.agents/`, ajenos y conservados. `codex/auditoria-entrenador` (e70426b) sin integrar; se revisó su diff de `EntrenadorIA.tsx` para que la integración sea sencilla (ver `ARQUITECTURA.md`). Unos 450–600 MB libres: todo en secuencia.
- **Auditoría del entrenador:** el propio es un motor de reglas con recuperación sobre el contenido de la app (no un modelo de lenguaje, y la pantalla lo dice). Gemini es un servicio del servidor. **No había forma de elegir:** con Gemini activado, todo iba a Gemini.
- **Hecho:**
  - Selector «¿Con quién quieres hablar?» con dos opciones: Entrenador Futsal Vision (por defecto, funciona sin conexión) y Gemini (con su disponibilidad: «Disponible con conexión», «Necesita conexión», «No activado en este servidor»…).
  - La elección se recuerda en el dispositivo (clave propia, fuera de los datos y de las copias).
  - Cambiar de entrenador no borra la conversación; al pasar a Gemini, el hilo incluye las preguntas hechas al propio, pero no sus respuestas (pueden usar el perfil y el historial, que nunca se envían): en su lugar va un marcador neutro. Lo señaló la revisión de seguridad automática tras el commit.
  - Cada respuesta dice quién la escribió. «Borrar la conversación» pasa a «Nueva conversación».
- **Archivos:** `domain/eleccion-entrenador.ts`, `lib/eleccion-entrenador.ts`, `vistas/EntrenadorIA.tsx`; pruebas `eleccion-entrenador.test.ts` y `e2e/entrenador.spec.ts`.
- **Pruebas:**
  - 7 unitarias: el propio responde en local con cualquier estado y con o sin red; Gemini solo si está elegido, conectado y con red; avisos de cada caso; historial aceptado por `validarPeticion` y recortado sin cortar la pregunta.
  - 2 E2E nuevas con Gemini **simulado** (`page.route`): el propio no hace ninguna petición de pregunta, el hilo pasa a Gemini sin el perfil, la elección sobrevive a la recarga y los datos no cambian; Gemini elegido sin activar responde el propio y lo dice. Axe sin violaciones y sin desbordamiento.
  - Pruebas actualizadas (justificado): el modo por defecto se presenta como «Entrenador Futsal Vision»; las pruebas del servicio simulado eligen Gemini primero; el aviso de respaldo nombra al entrenador propio.
  - tsc y ESLint limpios; 3068 unitarias (+1 `todo`); build; E2E `entrenador` 8/8 en móvil y escritorio y `entrenador-generativo` (simulado) 4/4. Captura móvil a 390 px revisada.
  - Ninguna llamada real a Gemini.
- **Siguiente:** inventario audiovisual de la biblioteca y manifiesto de vídeos.

## Lotes 90–91: inventario audiovisual, manifiesto de vídeos y primeros vídeos en las fichas — cerrado (2026-12-09)

- **Detalle completo** en `docs/VIDEOS.md` (auditoría, derechos, manifiesto, candidatos pendientes, offline e infraestructura).
- **Auditoría:** 184 ejercicios; 18 sin ninguna ayuda visual, sobre todo físicos, de prevención, de recuperación y de portero.
- **Derechos:** tres modalidades (inserción con el reproductor oficial, enlace y alojamiento propio). **Ningún vídeo descargado ni alojado:** ninguno tiene licencia que lo permita. La inserción se comprobó vídeo a vídeo con oEmbed de YouTube (200 = permitida).
- **Manifiesto** (`domain/videos.ts`): 19 vídeos integrados en 23 ejercicios, todos «tema» (no son la demostración exacta y las imágenes no se han revisado):
  - 15 vídeos de divulgación que ya eran fuentes (S33–S47), con autor, canal y título original sacados de oEmbed.
  - 4 del programa «11+» del canal oficial de FIFA para sentadilla a una pierna, aterrizajes y zancadas.
- **Ficha:** tarjetas con título, canal, duración, idioma y «Qué mirar». No se pide nada a YouTube hasta pulsar «Ver el vídeo» (sin miniatura previa, dominio sin cookies); un reproductor a la vez; sin conexión se desactiva y se dice.
- **Archivos:** `domain/videos.ts`, `components/VideoExterno.tsx`, `vistas/Biblioteca.tsx`, `docs/VIDEOS.md`; pruebas `videos.test.ts`, `e2e/videos.spec.ts` y `e2e/demostraciones.spec.ts` (ajustada: si la ficha tiene vídeos, ya no muestra el estado vacío).
- **Pruebas:** 8 unitarias del manifiesto (referencias, campos de derechos, nada local, carpeta de medios sin vídeos, misma URL que la fuente, ninguno «exacta»); E2E `videos` 2/2 en móvil y escritorio con YouTube interceptado (ninguna petición antes de pulsar, un solo iframe, axe, sin desbordamiento, aviso sin conexión); E2E `demostraciones` 11/11. Captura móvil a 390 px revisada.
- **Pendiente:** revisión visual de los vídeos; Copenhague, caídas del portero, movilidad y coordinación sin vídeo fiable; vídeos propios descargables (propuesta en `VIDEOS.md`, sin hacer).

## Lote 92: el Entrenador Futsal Vision ante las preguntas del encargo — cerrado (2026-12-09)

- **Auditoría** con las 10 preguntas de ejemplo y 10 más (física, portero, ambiguas y sin información). Fallos demostrados y corregidos, con una prueba cada uno:
  - «¿Quién ganó el Mundial de 2032?» respondía con un caso de Argentina como si fuera la respuesta. Ahora dice que no tiene resultados, marcadores ni estadísticas y no los inventa.
  - «¿Cómo debe reaccionar el portero después de recuperar el balón?» daba consejos de carga física («recuper»). Ahora explica saque rápido o asegurar, los cuatro segundos y cómo evaluarlo, con la situación del lote 86.
  - «¿Cómo organizar la defensa cuando perdemos la posesión?» respondía con una sesión: «po**sesión**» contenía «sesion». Ahora lleva a transición y repliegue.
  - «¿Qué es el rombo?» no explicaba su relación con el 3-1. Ahora: el rombo o 1-2-1 es una disposición del 3-1, no otro sistema (con la ficha del 3-1), y avisa del «rombo» defensivo.
  - «¿Qué sistema me recomiendas?» solo daba el título de un concepto. Ahora explica de qué depende y, con los datos de las fichas, cuándo usar y cuándo evitar el 3-1, el 4-0 y el 2-2, y reconoce que no conoce al equipo.
  - «¿Cuándo conviene un pívot?», «¿Cómo atacar con un jugador más?» (iba a un 1 contra 1), «¿Cómo mejoro la potencia de salto?» (sin resultados), «recuperarme después de un partido» (iba a prepararlo), «movilidad antes de jugar» (enlazaba la lección del pívot por «jugar») y «Hola».
- **Diseño:** las respuestas nuevas viven en `domain/asistente-ampliado.ts` y salen de datos de la app (fichas de sistemas, conceptos, «Decide tú»); los títulos de las jugadas se leen de `escenas`. En `asistente.ts` solo hay enganches: la llamada a `respuestaAmpliada`, tres expresiones, sinónimos de «saltar», `\bsesion`, la excepción de «recuperar el balón» en `carga`, «después de un partido» y los verbos genéricos al elegir la lección relacionada.
- **Sigue siendo un motor de reglas:** ninguna respuesta se presenta como de un modelo de lenguaje.
- **Pruebas:** 11 unitarias nuevas (`asistente-ampliado.test.ts`, incluida una de enlaces que existen); 3088 unitarias (+1 `todo`); build; E2E `entrenador` 8/8.
- **Codex:** al integrar `codex/auditoria-entrenador`, conservar estos enganches (ver `ARQUITECTURA.md`).

## Lote 93: decisión de portero — el ala tira desde la banda — cerrado (2026-12-09)

- **Situación nueva** «Portero: el ala tira desde la banda» para la competencia «Posicionamiento», que no tenía ninguna. Opciones:
  - Quedarte en el centro de la portería: el primer palo queda libre y el ala marca por ahí.
  - Dar un paso al primer palo y cerrar el ángulo: el ala tira donde estás y lo atajas. Es la preferible aquí.
  - Salir a por el ala: pase atrás al pívot del segundo palo y gol a portería vacía.
- «Cuándo cambiaría»: si tu cierre no puede seguir al pívot, el peligro es el pase atrás (cierra el primer palo sin salir); casi en la línea de fondo, basta con pegarse al palo. Manual de porteros de FIFA (S4) como contexto.
- **Revisión visual:** en la primera versión dos parejas de fichas se tocaban en el dibujo aunque cumplían la distancia mínima; se separaron.
- **Pruebas:** física de siempre; 5 de lógica (al decidir, balón en la banda y portero centrado; cerrando, el portero queda en la línea balón–centro de la portería y ataja; desde el centro el tiro entra por el primer palo lejos de él; saliendo, el pase atrás llega al pívot y el remate entra con el portero lejos); 1 E2E con axe. 3101 unitarias (+1 `todo`); build; E2E `centro-tactico` 23/23 en móvil y escritorio.
- Hay 25 situaciones «Decide tú»: 3 de portero.

## Lote 94: más vídeos oficiales del 11+ en ejercicios de fuerza y prevención — cerrado (2026-12-09)

- 5 vídeos más del canal oficial de FIFA (programa «11+»), comprobados con oEmbed (inserción permitida) y con su duración: plancha frontal y lateral (`fis-core-planchas`), isquiotibiales (`fis-prevencion-nordico`), equilibrio a una pierna (`fis-equilibrio-unipodal`) y saltos laterales (`fis-pliometria-laterales`).
- **Total:** 24 vídeos integrados en 27 ejercicios, todos insertados con el reproductor oficial y ninguno alojado. Mismas cautelas: correspondencia «tema» e imágenes sin revisar; la relación entre número de parte y ejercicio sale del índice del manual del 11+ (copias secundarias). Detalle en `VIDEOS.md`.- **Pruebas:** unitarias del manifiesto (8/8); build; E2E `videos` y `demostraciones` en móvil (13/13).

## Lote 95: el entrenador propio, sin conexión de verdad — cerrado (2026-12-09)

- **Antes:** las E2E del entrenador solo cortaban la red con la página ya abierta.
- **Ahora** (`e2e/offline.spec.ts`): con el service worker controlando la página y la caché HTTP vaciada, se corta la red y se **recarga** `/entrenador`. El Entrenador Futsal Vision responde («¿Cómo ataco una defensa zonal?» → «Cómo atacarla»), el selector marca Gemini como «Necesita conexión» y, si se elige Gemini sin red, responde el propio y lo dice. No sale ninguna pregunta hacia `/api/entrenador`.
- **Pruebas:** E2E `offline` 12/12 en escritorio y la nueva también en móvil.

## Lote 96: respuestas de ejercicios con guía, no solo una lista — cerrado (2026-12-10)

- **Antes:** «¿Cómo puedo mejorar mi primer toque?» respondía «Estos 5 ejercicios encajan con lo que pides» y la lista.
- **Ahora** (`guiaDeEjercicios` en `asistente-ampliado.ts`), con datos de la app:
  - La idea: el resumen de la lección o el concepto relacionado.
  - Por dónde empezar: el objetivo del primer ejercicio.
  - Errores frecuentes: los dos primeros de ese ejercicio.
  - Cómo comprobar tu progreso: lo observable de la competencia de su tema.
- **Fallo hallado y corregido:** la lección relacionada se elegía por cualquier palabra suelta («potencia de salto» → defensa zonal; «caídas del portero» → el ángulo del portero). Ahora su título tiene que compartir una palabra de la pregunta, y «portero» solo cuenta si es la única. Afecta también al bloque «Antes, entiéndelo».
- **Pruebas:** 2 unitarias nuevas; 3103 unitarias (+1 `todo`); build; E2E `entrenador` 8/8 y `entrenador-generativo` (simulado) 4/4.

## Lote 97: auditoría audiovisual ejercicio por ejercicio — cerrado (2026-12-10)

- **Encargo:** auditar los 184 ejercicios (no solo los que no tienen nada) y clasificarlos por necesidad audiovisual.
- **Hecho** (`domain/auditoria-audiovisual.ts`): cinco clases excluyentes con criterios escritos y probados, calculadas para cada ejercicio con sus datos (categoría, tema principal, participantes y recursos):
  - 1. Falta vídeo imprescindible (fuerza, movilidad y técnica corporal del portero sin vídeo): **30**.
  - 2. Falta vídeo muy recomendable (gesto técnico individual, velocidad, agilidad y resistencia sin vídeo): **56**.
  - 3. Animación o ilustración suficiente (colocación de varias personas con animación propia): **64**.
  - 4. Recurso pendiente de mejorar (vídeo relacionado sin revisar, o táctica sin animación): **34**.
  - 5. Demostración verificada e integrada: **0**. Ningún vídeo se ha revisado visualmente, y verlo exigiría descargarlo sin permiso.
- **Informe:** `docs/AUDITORIA-AUDIOVISUAL.md`, con la cobertura por categoría, la lista de prioridad (principiantes, técnica, portero y físico primero) y la tabla de los 184 con su motivo y las demostraciones que convendrían (ejecución, progresión y regresión). Lo genera `informeAudiovisual` y la prueba exige que coincida con los datos.
- **Límite:** es un criterio aplicado igual a todos, no la opinión de un entrenador sobre cada ejercicio.
- **Pruebas:** 6 unitarias.

## Lote 98: porteros con los vídeos oficiales de FIFA (enlace), guía para aprender con el vídeo y filtro — cerrado (2026-12-10)

- **Revisados:** los 23 ejercicios de portero (la prioridad tras los de iniciación). Necesitaban vídeo 21 (clases 1, 2 y 4 de la auditoría).
- **Encontrados y verificados:** 6 páginas oficiales del FIFA Training Centre con vídeo (tutoriales de técnica y 5 sesiones de porteros). **Integrados:** los 6, como enlace (no se pueden insertar), en 10 ejercicios de portero.
- **Descartados:** vídeos de porteros de canales sin verificar; no se puede comprobar su contenido sin descargarlos.
- **Aprender con el vídeo**, filtro «Con vídeo» y aviso de vídeo en las respuestas del entrenador: ver `VIDEOS.md` §7.
- **Cobertura tras el lote** (`AUDITORIA-AUDIOVISUAL.md`, regenerada): clase 1: 23, clase 2: 55, clase 3: 63, clase 4: 43, clase 5: 0.
- **Prueba ajustada (justificado):** `app.spec.ts` esperaba que «Blocajes con lanzador» no tuviera vídeo; ahora comprueba el enlace a FIFA y que no haya ningún iframe.
- **Pruebas:** 3 unitarias nuevas; 3112 unitarias (+1 `todo`); build; E2E `videos` 3/3 en móvil y escritorio, `app` 9/9, `areas` 6/6 y `demostraciones` 11/11 en móvil.

## Lote 99: técnica individual y sistemas con las sesiones oficiales de FIFA, también en la cancha — cerrado (2026-12-10)

- **Revisadas:** 7 páginas de sesiones de FIFA que ya eran fuentes. **Verificadas e integradas:** 6, como enlace (2 vídeos cada una). **Descartada:** la del 4-0, sin vídeo detectable. Detalle en `VIDEOS.md` §8.
- **Reutilización entre secciones:** un recurso puede acompañar a ejercicios y a jugadas; la ficha de la jugada del pívot enlaza la sesión oficial del 3-1.
- **Auditoría** (regenerada): clase 1: 23, clase 2: 53, clase 3: 75, clase 4: 33, clase 5: 0. Se corrigió el criterio para que un vídeo complementario no rebaje a un ejercicio que ya tiene animación suficiente.
- **Pruebas:** unitarias del manifiesto y de la auditoría; 3112 unitarias (+1 `todo`); build; E2E `centro-tactico` y `videos` 27/27 en móvil y escritorio y `app` 9/9 en móvil.

## Lote 100: auditoría de la biblioteca — cerrado (2026-12-10)

- Matriz completa en `docs/AUDITORIA-BIBLIOTECA.md`. Resumen:
  - **Funciona y se conserva:** catálogo (184, ids únicos, sin duplicados reales), contenido de las fichas, búsqueda y filtros, demostraciones, cancha, offline y persistencia.
  - **No existe:** favoritos. **Incompleto:** historial (los registros ya dicen qué se hizo, pero la ficha no lo muestra).
  - **Bloqueado:** sesiones personalizadas en Entrenar y casos en las lecciones. 8 ramas Codex sin integrar modifican `Entrenar.tsx`, `lib/almacen.ts` y `lib/copias.ts` (además de `Leccion.tsx`); tocarlos ahora crearía conflictos. Hace falta autorización para integrarlas antes.
- Sin cambios de código.

## Lote 101: favoritos, vistos hace poco y «última vez que lo hiciste» — cerrado (2026-12-10)

- **Antes:** no había favoritos; el historial de sesiones ya decía qué ejercicios se hicieron, pero la ficha no lo usaba.
- **Hecho, sobre la biblioteca existente (sin catálogo nuevo):**
  - Ficha: botón «Añadir a favoritos / En favoritos» (`aria-pressed`) y «Lo has hecho en N sesiones; la última, el …» o «Todavía no lo has hecho en ninguna sesión registrada».
  - Listado: filtro «Solo mis favoritos (N)» y fila «Vistos hace poco» (5 últimos, con estrella si son favoritos) cuando no hay filtros.
  - Funciona sin conexión: todo es local.
- **Persistencia:** campo opcional `biblioteca` con validación, unión en las copias y compatibilidad con datos antiguos (ver `ARQUITECTURA.md`). Sin migración destructiva.
- **Pruebas:**
  - 7 unitarias: datos y copias antiguos idénticos, ida y vuelta, forma inválida rechazada, marcas dañadas ignoradas, recargar sin escribir, límite de vistos, unión al combinar y «hecho» solo con series hechas.
  - E2E `favoritos` 2/2 en móvil y escritorio: persistencia tras recargar sin escrituras repetidas, «hecho» frente a «visto», filtro, vistos, axe, desbordamiento y marcar sin conexión.
  - Regresión: 3119 unitarias (+1 `todo`); build; E2E `copias` 42/42, `sesion-persistente` 16/16 y `app` 9/9 en móvil. Capturas a 390 px revisadas.

## Lote 102: guion de grabación de los 23 vídeos imprescindibles — cerrado (2026-12-10)

- **Comprobado:** ninguno de los 23 ejercicios de clase 1 tiene material audiovisual verificable; no se descargó nada de terceros.
- **Hecho:** `docs/GUION-GRABACION.md`, generado por `domain/guion-grabacion.ts` con los datos de cada ficha y en el orden de prioridad de la auditoría (portero de iniciación, tronco, movilidad…). Para cada ejercicio:
  - Tomas con su ángulo de cámara según lo que hay que ver: portero (frontal desde el lanzador y lateral a ras de suelo), tronco (lateral para la zona lumbar y desde arriba para la cadera), tren inferior (lateral y frontal para la rodilla) y movilidad (cuerpo entero y simetría).
  - Errores de la ficha que conviene mostrar «así no», siempre sin riesgo, más la regresión y la progresión.
  - Formato propuesto (20–45 s, MP4 H.264/AAC de menos de 8 MB, subtítulos) y permisos de quien aparece.
- Los recursos siguen **pendientes**: un guion no es un vídeo.
- **Pruebas:** 4 unitarias (cubre exactamente la clase 1, en orden; datos reales de la ficha; ángulo adecuado al tronco; documento al día).

## Lote 103: comparaciones «así sí, así no» en la ficha — cerrado (2026-12-10)

- **Estructura** (`domain/comparaciones.ts`): aspecto, así sí, así no, por qué importa, cómo corregirlo y tipo de recurso. Hoy todas son `explicacion-escrita`, y la ficha lo dice: no hay vídeo propio ni con permiso que muestre el error.
- **9 comparaciones**, una por cada ejemplo del encargo: pase con el interior, control orientado, conducción, regate (cambio de ritmo), remate con el empeine, blocaje, caída lateral del portero, movilidad de cadera 90/90 y frenada.
- **Sin inventar:** la prueba exige que el «así no» corresponda a un error de la propia ficha y que el «así sí» salga de sus pasos. No se añaden cargas ni consejos médicos.
- Se ven en la sección «Errores frecuentes» de la ficha.
- **Pruebas:** 2 unitarias; E2E `videos` 8/8 en móvil y escritorio (incluida axe del bloque y sin desbordamiento). Captura a 390 px revisada.

## Lote 104: el entrenador propio dice qué tipo de recurso tiene cada ejercicio — cerrado (2026-12-10)

- **Antes:** «con vídeo de otro autor en la ficha», sin distinguir un enlace a otra web de un vídeo insertado, ni mencionar animaciones propias.
- **Ahora** (`recursosVisuales`), en cada ejercicio recomendado: «vídeo de otro autor», «enlace a vídeo en otra web», «animación en la cancha», «esquema o ilustración propios» o «sin ayuda visual», y «con así sí, así no» si tiene comparación. Todo sale del manifiesto y de la ficha.
- **Ya existía y se conserva:** solo recomienda ejercicios del catálogo, con nivel, personas y material, filtrados por el perfil.
- **Pruebas:** unitarias del entrenador (73); build; E2E `entrenador` 8/8 y `entrenador-generativo` (simulado) 4/4.

## Lote 105: de la sesión a la ficha y de vuelta — cerrado (2026-12-10)

- **Ya existía y se conserva:** Entrenar enlaza cada ejercicio de la sesión con su ficha, y la sesión en curso se guarda como borrador.
- **Faltaba:** la ficha solo ofrecía «Volver a la biblioteca».
- **Hecho sin tocar `Entrenar.tsx`** (8 ramas Codex lo modifican): si el ejercicio está en una sesión sin terminar, la ficha muestra «Este ejercicio está en tu sesión sin terminar» con «Volver a la sesión». Solo lee el borrador (con `leerBorrador`, el mismo que usa Inicio) después de montar; Entrenar la ofrece como pendiente y se continúa con un toque, con su protección intacta.
- **Pruebas:** E2E `favoritos` 6/6 en móvil y escritorio (empezar una sesión real, abrir la ficha de uno de sus ejercicios, volver y continuar; sin aviso en un ejercicio que no está en la sesión) y `sesion-persistente` 16/16 en móvil.
- **Sigue bloqueado:** componer sesiones a mano, reordenar, guardar y repetir sesiones personalizadas. Necesita cambiar `Entrenar.tsx`.

## Lote 106: la biblioteca nueva, sin conexión de verdad — cerrado (2026-12-10)

- E2E en `offline.spec.ts`: con el service worker controlando la página, la caché HTTP vaciada y sin red, la ficha muestra las comparaciones, se marca un favorito, el listado enseña «Vistos hace poco» y el filtro de favoritos funciona.
- **Regresión:** E2E `offline` 13/13 en móvil y escritorio; `responsive` 7/7, `areas` 6/6 y `recorridos` 4/4 en móvil.


## Lote 110: huecos de la biblioteca, 45 vídeos nuevos, fichas completas y entrenador — cerrado (2026-12-13)

- **Auditoría** (`docs/PLAN-MEJORAS-PENDIENTES.md`): estado real, carencias, prioridades, dependencias y riesgos, con cifras de los datos de la app.
- **Vídeos** (`docs/VIDEOS.md` §11):
  - 101 candidatos de tres investigaciones comprobados uno a uno, sin descargar nada (oEmbed y página pública: inserción, duración, fecha y descripción); 45 integrados y el resto descartado con su motivo.
  - Todo el manifiesto anterior se volvió a comprobar: 0 rotos de 87.
  - Ejercicios con vídeo: de 99 a 143 de 184; jugadas, de 20 a 27 de 31; movilidad, de 0 a 5 de 11. Imprescindibles de la auditoría audiovisual: de 21 a 9.
  - «Gestionar el final» sigue sin vídeo, a propósito: los vídeos de defensa zonal se unen a «Bloque medio por franjas» y no a «Defensa en rombo», que la llevaría a esa lección de reglamento.
- **Fichas:** los 30 ejercicios originales tenían vacíos el espacio, la alternativa individual, la variante grupal y las etiquetas. Se completan solo con lo que dice cada ficha; si necesitan compañeros, lo dicen y proponen otro ejercicio que existe. Ahora las 184 fichas los tienen.
- **Videoteca:** `?q=` abre la videoteca ya buscando, también sin conexión (`useSearchParams` con `Suspense`, como la cancha).
- **Entrenador propio** (`asistente-ampliado.ts`, sin tocar `asistente.ts`, que reescribe la rama D):
  - Ahora responde a 9 preguntas que antes no encontraba: vídeos de un tema, doble penalti (la sexta falta, no la quinta), defender el 5 contra 4, rondo, Copenhague, apertura en X, pierna mala y entrenar en casa.
  - Siguen pendientes los fallos que están en `asistente.ts` (ver el plan, §5).
- **Pruebas:**
  - Unitarias: `fichas-completas`, `videos-lote110` y `entrenador-lote110`. Los ejemplos de `auditoria-audiovisual`, `guion-grabacion`, `videoteca` y `asistente-ampliado` que ya tienen vídeo se sustituyen por otros que siguen sin él, con la misma regla.
  - TypeScript y ESLint sin errores; 3176 unitarias en verde; build.
  - E2E (un worker), en móvil y escritorio: `videoteca` 7/7, `videos` 4/4, `entrenador` 8/8, `favoritos` 3/3 y `offline` 13/13.
  - E2E solo en móvil: `lecciones` 5/5, `responsive` 7/7 y `areas` 6/6.
  - `entrenador-generativo`: 4 omitidas por diseño.
- **Revisión visual** a 390 y 1280 px (videoteca con búsqueda, ficha completada y respuesta del entrenador): sin desbordamiento.
- **No se tocó:** Mente y Flow, `AGENTS.md`, `.agents/`, ramas ni worktrees. No hubo push ni despliegue.

## Lote 111: formación — porteros que deciden, conceptos conectados, lecciones que corrigen y balón parado — cerrado (2026-12-14)

- **«Decide tú» de portero** (`decisiones-portero.ts`): tres situaciones nuevas.
  - Las tres: pase cruzado al segundo palo, tiro fuerte que no se puede atrapar (desviar a banda) y remate de primeras desde cerca (la cruz).
  - Son las primeras de las competencias «Desplazamientos» y «Blocaje, caídas y figuras», que no tenían ninguna.
  - Cada decisión sale de la ficha del ejercicio que la practica. Las pruebas comprueban que lo que enseña se ve en la escena (posiciones al decidir, el balón entra o no, el rechace cae en el centro o en la banda), además de la calidad física de todas las ramas.
- **Conceptos:**
  - «Bloqueo o pantalla» y «Las figuras del portero». La permuta no se añade: ya la explica «Cobertura».
  - 20 de los 22 conceptos enlazan ya con sus lecciones («Para aprenderlo») y sus ejercicios («Para practicarlo»).
- **Lecciones:** las 40 dicen cómo corregir cada uno de sus 121 errores y cuándo aparece en el partido, con la señal que hay que buscar (`lecciones-practica.ts`, `ErroresDeLeccion`). `Leccion.tsx` solo cambia en la sección de errores, lejos de la línea que modifica la rama C.
- **Cancha:**
  - «Falta ensayada: amago y toque de suela al lado» (con su ejercicio nuevo, `bp-falta-amago-suela`).
  - «Defender un saque de banda: cambio de marca en la pantalla».
  - Las dos con su ficha táctica (claves, errores y ejercicios).
- **Biblioteca:**
  - El «Rondo 3 contra 1» tenía como tema principal «bajo presión», lo que lo metía en la competencia de protección y le daba un «Cómo saber si lo haces bien» de proteger el balón. Ahora su tema principal es el pase.
  - La protección se quedaba sin ejercicio intermedio. Se añade uno real, «Proteger de espaldas ante un defensor y salir por una puerta» (`ejercicios-proteccion.ts`), con su esquema y en la lección «Pívot: proteger, girar o descargar».
  - Total: 186 ejercicios.
- **Entrenador propio** (`asistente-ampliado.ts`; `asistente.ts` sigue sin tocar): ahora responde
  - «¿cómo juega el cierre / qué hace el pívot?» (texto del concepto y ruta de la posición);
  - «¿qué lección hago primero?» (ruta «Empiezo desde cero» y prueba inicial);
  - «¿cómo paro un tiro (desde muy cerca)?» (figuras del portero y las situaciones nuevas);
  - bloqueo y pantalla, con el concepto nuevo.
- **Pruebas:**
  - Unitarias nuevas: `decisiones-portero`, `conceptos-relaciones`, `lecciones-practica` y `entrenador-lote111`.
  - Unitarias en total: 3242 en verde; TypeScript y ESLint sin errores; build.
  - E2E (un worker), en móvil y escritorio: `formacion` (nuevo) 5/5, `centro-tactico` 24/24 y `lecciones` 5/5.
  - E2E solo en móvil: `aprendizaje` 4/4, `demostraciones` 11/11 y `guia` 6/6.
- **Revisión visual** a 390 px: lección con correcciones, concepto, situación de portero y ficha nueva.

## Lote 112: progreso que incluye lo aprendido y sesiones honestas con el tiempo — cerrado (2026-12-14)

- **Progreso y estadísticas:** nueva sección «Lo que has aprendido».
  - Muestra las lecciones respondidas, las que están al día, los aciertos y lo que toca repasar o practicar, con un enlace a «por dónde seguir» del mapa de competencias.
  - `resumirAprendizaje` existía y estaba probado, pero no se mostraba en ninguna pantalla.
  - Con menos de cinco respuestas no se da porcentaje, y se explica por qué.
  - Quien solo ha estudiado lecciones ya no ve «Todavía no hay datos».
- **Sesiones** (`sesion.ts`): si el tope de ejercicios deja la sesión por debajo del 80 % del tiempo pedido, se avisa con los minutos reales (p. ej., 29 de 45). Antes se callaba.
  - No se rellena subiendo series ni intensidad.
  - Auditoría de muestras (solo, portero, 4+1, sin material, con molestias y en recuperación): activación al principio, vuelta a la calma al final, velocidad con el cuerpo fresco y avisos de molestias correctos. No se encontraron otros fallos.
- **Pruebas:**
  - `sesion-duracion` (3 unitarias) y `progreso.spec` (2 E2E en móvil y escritorio).
  - 3250 unitarias en verde; build.
  - E2E solo en móvil: `app` 9/9, `sesion-persistente` 16/16 y `recorrido` 4/4.

## Lote 113: decidir con la técnica y las reglas, y segunda ronda de vídeos — cerrado (2026-12-14)

- **«Decide tú» de técnica y reglas** (`decisiones-tecnica.ts`), para competencias que no tenían ninguna situación:
  - Pase al pívot: ¿a qué pie?
  - Control con el defensor llegando por dentro.
  - Ángulo cerrado con un compañero solo en el segundo palo.
  - Cinco faltas y un contraataque.
- Cada situación nace de un error de su lección. Las pruebas comprueban que se ve en la escena; por ejemplo, la falta lleva el balón al segundo punto penal (10 m), como dice el concepto «Faltas acumuladas».
- Situaciones interactivas en total: 32. Siguen sin ninguna: control, regate, protección, juego con los pies del portero, los bloques físicos, lectura del juego y preparación mental.
- **Vídeos** (`VIDEOS.md` §12):
  - 8 más, de una segunda ronda de búsqueda en portugués y en federaciones.
  - El manifiesto entero se volvió a comprobar el 2026-12-14.
  - 140 recursos; ejercicios con vídeo: 153 de 186.
- **Pruebas:**
  - `decisiones-tecnica` (5 unitarias); `formacion.spec` 6/6 en móvil y escritorio.
  - 3285 unitarias en verde; build.
  - E2E solo en móvil: `centro-tactico` 24/24, `videoteca` 7/7 y `videos` 4/4.
  - Ajustes de pruebas justificados por los datos nuevos: total de la videoteca (140), vídeos en portugués y fecha de comprobación.

## Lote 114: regate y protección también se deciden, y revisión de experiencia — cerrado (2026-12-14)

- **«Decide tú» de regate:** «Eres el último y te presionan: ¿regatear o pasar?». Nace del error de la lección «Regatear siendo el último jugador de campo».
- La protección del balón se evalúa con la situación «Pívot de espaldas», que ya enseñaba proteger antes de girar: se enlaza, no se duplica. Todas las competencias técnicas, salvo el control, tienen ya situación interactiva.
- **Revisión de experiencia** a 390 y 1280 px, con datos sembrados, de Inicio, Entrenar, Biblioteca, Academia, Calendario, Recuperación, Progreso y Más: sin desbordamiento ni errores de consola. Problemas reales corregidos:
  - **Progreso:** quien solo había estudiado lecciones veía una pared de ceros (8 semanas con «0 sesiones»). Lo introdujo el lote 112. Ahora aparece un estado vacío con su acción, y se mantienen las evaluaciones y «Lo que has aprendido».
  - **Academia:** la tarjeta «Defensa» decía «Pocos ejercicios todavía» con 44 ejercicios. Era una etiqueta fija de la fase 0 del rediseño y se ha retirado.
- **Pruebas:**
  - 3295 unitarias en verde; build.
  - E2E: `progreso` 2/2 en móvil y escritorio; `areas` 6/6 y `formacion` 6/6 en móvil; `centro-tactico` 24/24 en escritorio.

## Lote 115: el entrenador encuentra cada tema concreto — cerrado (2026-12-14)

- **Antes:**
  - «¿Cómo protejo el balón?» respondía con el concepto «El balón».
  - «¿A qué pie paso al pívot?» llevaba a una lección de portero.
  - «¿Cómo controlo un balón alto?» empezaba por la defensa individual.
  - «¿Cómo se defiende un saque de banda?» decía que no había jugada (la hay desde el lote 111).
- **Ahora** (`asistente-ampliado.ts`, tabla `TEMAS`): cada tema junta el observable de su competencia, su lección, sus ejercicios, su «Decide tú» y, si la hay, su jugada o su concepto. Solo usa ids que existen.
- `asistente.test.ts`: la expectativa que fijaba la falta de jugada para defender la pantalla en el saque de banda pasa a exigir esa jugada.
- **Pruebas:** 2 unitarias nuevas en `entrenador-lote111`, entre ellas una que comprueba que no se roban preguntas que ya tenían respuesta; 3297 unitarias en verde.
- **Cierre del lote 115:** «Control y dominio del balón» se evalúa con la situación de control orientado, y «Lectura del juego y decisiones» con esa misma y con «Eres el último y te presionan». Son enlaces a situaciones que ya trabajan ese contenido, no situaciones nuevas.
- `PLAN-MEJORAS-PENDIENTES.md` actualizado con el estado real tras los lotes 110–115 y con criterios explícitos de terminación por módulo: implementado, validado, contenido completo y revisión externa. Ningún módulo tiene todavía revisión de un entrenador titulado.
- **Validación final:**
  - 3298 unitarias en verde; TypeScript y ESLint sin errores; build.
  - E2E en móvil: `aprendizaje` 4/4, `offline` 13/13, `responsive` 7/7 y `lecciones` 5/5.
  - E2E en escritorio: `areas` 6/6.

## Lote 116 (I): Entrenador convencional — guía táctica en Conceptos — cerrado (2026-12-14)

- **Qué es cada cosa:** el usuario decidió que el «Entrenador convencional» es el contenido táctico de la app y la «IA propia», el chat «Entrenador Futsal Vision».
  - `asistente.ts`, `asistente-ampliado.ts`, `conceptos.ts` y el selector no cambian.
- **Guía táctica** (`guia-tactica.ts` y sus datos en `guia-posiciones.ts`, `guia-juego.ts` y `guia-especificos.ts`): 46 temas con la misma estructura.
  - Estructura de cada tema: nivel, definición, para qué, cómo funciona, cuándo, ejemplo, y errores con su corrección.
  - En las posiciones, además, qué cambia en el 3-1, el 4-0 y el 2-2, y el perfil que encaja.
  - **Bloques:**
    - posiciones (portero, cierre, ala derecha e izquierda, pívot y portero-jugador) y sistemas;
    - ataque (12 temas) y mecanismos defensivos (7);
    - transiciones (4) y balón parado (5);
    - porteros (4), lectura del juego (3) y físico y técnica (3).
  - Cada tema enlaza solo lo que existe: jugadas, «Decide tú», lecciones, ejercicios, casos reales y conceptos.
  - No repite lo que ya estaba completo: las fichas de los sistemas (en la Cancha) y las 8 organizaciones defensivas (en Conceptos) se resumen y se enlazan.
- **Aislada del chat propio:** no entra en el índice del Entrenador Futsal Vision, así que sus respuestas no cambian (una prueba lo vigila). La usará la consulta Gemini.
- **Interfaz:** sección «Guía táctica» al principio de Conceptos, con buscador sin acentos, filtros por bloque y nivel, fichas plegables, enlaces a temas relacionados (que quitan los filtros y despliegan el tema) y estado vacío.
- **Coherencia comprobada por pruebas:**
  - el 1-2-1 es la disposición en rombo del 3-1 y el 3-2, una disposición del portero-jugador;
  - el castigo empieza en la sexta falta, no en la quinta;
  - el 2-2 no se presenta como universal.
- **Pruebas:**
  - `guia-tactica.test.ts` (7): ids, enlaces, contenido mínimo, coherencia, filtros y aislamiento de la IA propia.
  - `guia-tactica.spec.ts`: E2E en móvil y escritorio, con axe y sin desbordamiento.
  - 3305 unitarias en verde; build.
- **Revisión visual** a 390 y 1280 px. Ningún tema lo ha revisado todavía un entrenador titulado.

## Lote 116 (II): Gemini con respuesta progresiva, métricas y contexto ajustado

Sin llamadas reales a Gemini: todo se ha probado con el proveedor simulado del servidor y con `fetch` falso. La IA propia (`asistente*.ts`, selector, modelo local) y la ruta `/api/entrenador` no cambian.

- **Archivos nuevos** (los compartidos con la rama D apenas se tocan):
  - `src/domain/entrenador-flujo.ts`:
    - lector SSE y `proveedorGeminiFlujo` (`streamGenerateContent?alt=sse`, sin las partes de razonamiento, con `usageMetadata`);
    - un único reintento con espera ante 500/503, nunca ante 429;
    - clasificación breve/desarrollo con instrucciones adaptadas;
    - referencias al hilo, historial compacto y la guía táctica como documento citable;
    - caché acotada de preguntas sueltas que no gasta cuota;
    - métricas por petición: preparación, primer texto, total, tokens, reintentos y caracteres enviados.
  - `src/servidor/entrenador-flujo.ts` y `src/servidor/entrada.ts`: proveedor del entorno y comprobaciones de entrada.
    - Variable opcional `FV_IA_MODELO_RAPIDO`, desactivada por defecto.
  - `src/app/api/entrenador/flujo/route.ts`: NDJSON con eventos `texto`, `fin` y `error`.
    - Los errores previos al modelo devuelven 400, 429 o 503.
    - Cerrar la conexión cancela la petición al modelo.
    - Las métricas van al registro del servidor, sin texto ni clave.
  - `src/lib/entrenador-flujo.ts`: cliente que pinta el texto mientras llega y mide en el navegador.
    - Si la ruta nueva no existe, usa la clásica.
  - `scripts/medir-gemini.mjs`: medición real reproducible. No se ha ejecutado: pide `--confirmo` y la clave en el entorno.
- **Cambios mínimos:**
  - `EntrenadorIA.tsx`: burbuja con el texto parcial, botón «Detener respuesta», cancelación al salir y tiempos de la respuesta.
  - `GuiaTactica.tsx`: abre la ficha de `#guia-<id>`.
  - `guia-tactica.ts`: mejor búsqueda para preguntas de «cómo defiendo…».
  - E2E: `entrenador.spec.ts` (patrón de ruta) y `entrenador-generativo.spec.ts`.
- **Pruebas:**
  - Unitarias: `entrenador-flujo.test.ts` (17), con 3322 unitarias en verde.
  - E2E `entrenador-flujo.spec.ts` (3, simulado) en móvil y escritorio.
  - Siguen pasando `entrenador-generativo` (4), `entrenador` (8), `guia-tactica` (2) y `offline` (13). Build correcto.
- **Revisión visual** a 390 y 1280 px durante y después de la respuesta.
  - Los tiempos que muestra el simulado (0,1 s y 0,8 s) no son latencia real de Gemini.

## Lote 117: auditoría integral y correctiva

Informe completo en `docs/LOTE-117-AUDITORIA-INTEGRAL.md`. Sin llamadas reales a Gemini: todo con el proveedor simulado o con `fetch` falso.

- **Gemini (16 problemas corregidos):**
  - «Nueva conversación» durante una respuesta ya no la mezcla con la conversación nueva.
  - Los errores a mitad del flujo y los cortes sin motivo de fin ya no pasan por respuestas completas.
  - Dejar de leer el flujo cancela la petición a Gemini.
  - El texto parcial se conserva con el motivo del corte.
  - Evento `inicio` con el modelo: se acabó «Gemini · undefined».
  - Los tiempos del simulado se identifican como tales.
  - Instrucciones `flujo-2`: preguntas de seguimiento, ejercicios concretos, plan B y regla contra instrucciones escondidas.
  - La caché no guarda preguntas personales.
  - Una sola región de estado para los lectores de pantalla.
- **Guía táctica (47 temas):**
  - Correcciones de reglamento: tiro libre indirecto, sexta falta y tiempo efectivo.
  - El 4-0 ya no se describe «en rombo bajo».
  - Se aclara la palabra «permuta» en ataque y en defensa, y los sistemas mixtos.
  - Tema nuevo `dm-alturas`.
  - «Cuándo no conviene» y «Si no sale» en 33 temas (`guia-decisiones.ts`).
  - La búsqueda de «cómo defiendo…» ya encuentra los temas de defensa.
- **Interfaz:**
  - el botón de acción principal desactivado se ve como un contorno legible;
  - 15 rutas × 7 anchos sin desbordamiento;
  - axe con 0 violaciones a 360 y 1280 px.
- **Pruebas:**
  - 3342 unitarias.
  - E2E: `entrenador-flujo` 4/4, `entrenador-generativo` 4/4, `entrenador` 8/8, `guia-tactica` 2/2, `offline` 13/13, `responsive` 7/7 y `app` 9/9.
  - Build correcto.

## Lote 118: evolución táctica y búsqueda para Gemini

Informe completo en `docs/LOTE-118-EVOLUCION-TACTICA.md`; evaluación regenerable en `docs/EVALUACION-GEMINI.md`. Sin llamadas reales a Gemini.

- **Guía (50 temas):**
  - fichas nuevas `dm-segun-sistema`, `lec-leer-rival` y `lec-plan-partido`;
  - «Piensa la jugada» en 6 fichas, con 15 opciones que incluyen ventaja, riesgo y respuesta del rival (`guia-escenarios.ts`);
  - «Si no sale» en 36 temas y «Cuándo no conviene» en 33;
  - «media pista» y «presión media», unificadas.
- **Gemini, evaluación simulada:**
  - la ficha correcta llega en el 65 % → 100 % de la batería de ajuste;
  - el seguimiento en conversaciones pasa del 42 % al 100 %;
  - en la batería ciega, la búsqueda acierta 6 de 10 preguntas (antes, 4); sus 4 fallos quedan documentados sin corregir.
  - **Cambios:** búsqueda ponderada, raíces, sinónimos, anclas, perspectiva e hilo de hasta tres preguntas.
  - **Instrucciones `flujo-3`:** su efecto no se ha medido.
- **Rama D:** analizada; se recomienda adaptarla por partes, no integrarla tal cual.
- **Accesibilidad:** E2E nueva del árbol accesible y del foco. No ha habido prueba con un lector de pantalla real.
- **Pruebas:**
  - 3351 unitarias.
  - E2E: `entrenador-flujo` 4/4, `entrenador-accesible` 1/1, `entrenador-generativo` 4/4, `entrenador` 8/8, `guia-tactica` 3/3, `offline` 13/13, `responsive` 7/7, `formacion` 6/6 y `centro-tactico` 24/24.
  - Build correcto.

## Lote 119: perspectiva táctica, Gemini más preciso y aprendizaje sin conexión

Informe completo en `docs/LOTE-119-INTELIGENCIA-TACTICA-OFFLINE.md`. Sin llamadas reales a Gemini.

- **Búsqueda:** modelo de perspectiva (quién ataca y quién defiende), con números relativos a quien pregunta.
  - En la batería ciega nueva (32 + 6, escrita antes de cambiar nada), la búsqueda acierta 25/32 (antes, 22) y el recorrido completo 31/38 (antes, 27).
  - La búsqueda del lote 118 no mejoraba a la del 117 con preguntas nuevas: era sobreajuste.
- **Gemini (`flujo-4`):**
  - lado estimado en las instrucciones;
  - estructura de decisión para las situaciones de juego;
  - consulta de fichas por título (`ficha-por-titulo.ts`, adaptación del paso 2 de la rama D).
  - Evaluación real preparada (`docs/EVALUACION-GEMINI-REAL.md`, `scripts/evaluar-gemini-real.mjs`), no ejecutada.
- **Rama D:** el paso 1 (service worker) ya estaba en `main` desde `ab3680d`, lo que corrige el informe del lote 118.
- **Sin conexión:** E2E nueva de guía, cancha, lección y videoteca sin red. La videoteca ya no crea un aviso accesible por cada vídeo. No hay vídeos locales en la app.
- **Aprendizaje:** las 50 fichas enlazan sus vídeos relacionados, con «(necesita conexión)». Cuaderno para la revisión profesional (`docs/REVISION-PROFESIONAL-GUIA.md`).
- **Pruebas:**
  - 3364 unitarias.
  - E2E de entrenador, Gemini simulado, guía, videoteca, sin conexión, responsive, cancha, formación, lecciones y demostraciones, todas en verde.
  - E2E `app`: un fallo de memoria que pasa al aislarlo.
  - Build correcto.

## Lote 120: reproductor integrado, vídeos locales y reproducción sin conexión

Informe completo en `docs/LOTE-120-VIDEOTECA-REPRODUCTOR-OFFLINE.md`.

- **Reproductor propio** (`ReproductorLocal`) dentro de la ficha del ejercicio, la lección y la videoteca:
  - controles: ±5 s, barra con teclado, velocidad, pantalla completa y volumen (solo si hay audio);
  - estados de carga, error y «no disponible»;
  - subtítulos.
- **2 MP4 reales** (recortes de un vídeo del Real Madrid, CC BY 3.0, desde Wikimedia Commons; sin el audio original), examinados fotograma a fotograma y relacionados con `por-segundo-balon`, `por-caidas` y `por-apertura-x`.
  - De 75 candidatos con licencia libre, el resto se descartó por no enseñar una acción identificable.
  - Los 140 externos siguen igual.
- **Sin conexión:** se guardan a petición de la persona, con tamaño y SHA-256 verificados, en una caché que sobrevive a las actualizaciones. El service worker los sirve por partes (HTTP Range, 206).
- **Videoteca:** filtros «En la app, también sin conexión» y por duración. Las lecciones muestran primero los vídeos locales.
- **Pruebas:**
  - 3376 unitarias.
  - E2E nueva `reproductor-local`, 3/3 en móvil y escritorio, con reproducción real, salto, pantalla completa, guardado y reproducción sin red.
  - Regresiones en verde (videoteca, lecciones, offline, entrenador, guía, responsive, cancha, formación).
  - Build correcto.

## Lote 121 — Ampliación de la videoteca (2026-12-15)

- **Vídeos locales:** 5 recortes de «Código Futsal» (VTV, dominio público, Wikimedia Commons). Se ven sin conexión si se guardan.
- **Vídeos externos:** 10 de YouTube, verificados (se pueden insertar, duración, autor y fotogramas). Dos de ellos no son de futsal y la ficha lo dice.
- **Vídeos propios:** importación en fichas y lecciones, guardada solo en el dispositivo, con confirmación de derechos, comprobación de espacio y duplicados, reproducción sin conexión y borrado con confirmación.
- **Total:** 157 recursos. 17 ejercicios ganan vídeo; 8 de ellos no tenían ninguno.
- **Pruebas:** unitarias 3381; build correcto; E2E de importación, reproductor, videoteca, vídeos, lecciones, offline y responsive en verde.
- **Detalle:** `docs/LOTE-121-AMPLIACION-VIDEOTECA.md`.

## Lote 122 — Videoteca: derechos revisados y ampliación (2026-12-16)

- **VTV:** las imágenes de partido de «Código Futsal» llevan la marca de la Liga FUTVE y no consta que las produjera VTV. Sus 3 recortes dejan de alojarse y se ven con el reproductor oficial desde el canal de VTV, en su minuto. Las 2 pizarras (grafismo propio) siguen como vídeo local.
- **Derechos y tipo de demostración:** cada recurso declara si se puede descargar, modificar o redistribuir y si pide atribución. Hay tipo de demostración (exacta, parcial o ejemplo táctico), limitaciones e inicio en un minuto concreto.
- **42 vídeos externos nuevos** de YouTube, revisados en su storyboard (de 77 candidatos; 35 descartados). Cubren sistemas, posiciones, bloqueos, defensa en zona e individual, presión, portero-jugador, balón parado, tiro desde 10 metros, transiciones, saque del portero y calentamiento.
- **Fichas de la guía táctica:** pueden tener vídeos propios cuando no hay ejercicio (campo `guias`).
- **Vídeo local:** búsqueda agotada en Commons e Internet Archive, sin nada válido que alojar.
- **Total:** 199 vídeos; 161 de 186 ejercicios y 39 de 40 lecciones con vídeo.
- **Pruebas:** unitarias 3384; build correcto; E2E de videoteca, vídeos, guía, lecciones, importación, reproductor, offline y responsive en verde.
- **Detalle:** `docs/LOTE-122-VIDEOTECA.md`.

## Lote 123 — Videoteca sin conexión (2026-12-16)

- **Etiqueta de disponibilidad en cada tarjeta:** disponible sin conexión, necesita descarga, necesita Internet, solo enlace o vídeo propio.
- **Sección «En este dispositivo» en la videoteca:** vídeos guardados y propios, espacio ocupado y tus vídeos con su reproductor.
- **Filtro «Guardados, sin conexión»** y aviso sin conexión corregido.
- **Arquitectura analizada y mantenida:** Cache Storage, almacenamiento persistente y reproducción desde la copia guardada.
- **Prueba real:** se guarda un vídeo, se importa otro, se cierra el navegador, se reabre sin red y ambos se reproducen, se pausan, avanzan y retroceden. Pasa en móvil y escritorio.
- **Vídeos que se pueden ver sin conexión:** 4 de la app y los propios. El resto, 195, necesita Internet porque su plataforma no permite descargarlos.
- **Detalle:** `docs/LOTE-123-VIDEOTECA-SIN-CONEXION.md`.

## Lote 124 — Auditoría de reproducción y vídeos bloqueados (2026-12-16)

- **Comprobación real:** los 166 vídeos de YouTube se han cargado uno a uno en el reproductor insertado de la app (`scripts/video/comprobar-insercion.mjs`). **13 estaban bloqueados:** los 12 del «11+» de FIFA y uno por la música.
- **Los bloqueados** pasan a enlace con su motivo y van al final.
- **17 alternativas** que sí se reproducen y se han revisado: la demostración completa del «11+» de The Jackson Clinics, empezando en cada ejercicio; fisioterapeutas; fintas y calentamiento de fútbol sala. Ningún ejercicio afectado queda sin alternativa.
- **Descargas:** cancelar y reintentar, comprobación «Guardado y comprobado» y aviso bajo cada reproductor de YouTube por si falla.
- **Prueba real sin conexión** con 4 vídeos guardados y uno propio con audio, cerrando y reabriendo Chromium sin red: pasa.
- **Vídeo descargable nuevo:** ninguno. Pexels, Pixabay y Vimeo bloquean el acceso automático; Commons, Internet Archive y DVIDS no tienen nada válido.
- **Total:** 216 vídeos: 170 se reproducen en la app, 42 son enlaces y 4 se ven sin conexión.
- **Detalle:** `docs/LOTE-124-AUDITORIA-VIDEOTECA.md`.

## Lote 125 — Expansión de la videoteca sin conexión (2026-12-17)

- **Cifras aclaradas:** las categorías son excluyentes. Ahora hay 217 recursos: 170 insertados, 42 enlaces y 5 locales; dentro de la app se reproducen 175.
- **Vídeo nuevo sin conexión: 1**, la pizarra «El ala en el 3-1», de «Código Futsal» (VTV, dominio público; solo grafismo propio).
- **Programas de VTV revisados:** los 5 que faltaban, enteros. Commons de fútbol: unos 320 vídeos, nada didáctico.
- **Pexels y Pixabay:** sus licencias permiten usarlos dentro de una app, pero bloquean el acceso automático. Mixkit sigue descartado.
- **Vídeos propios:** también en las fichas de la guía táctica (posiciones, sistemas y conceptos). En «En este dispositivo», cada uno enlaza a donde está unido.
- **`docs/COLABORADORES-VIDEO.md`:** 12 posibles colaboradores y la solicitud de permiso en español e inglés. Nadie contactado.
- **Prueba real sin conexión con 5 vídeos guardados:** pasa. Unitarias 3386; build correcto; E2E en verde, con 2 repeticiones por esperas del service worker.
- **Detalle:** `docs/LOTE-125-EXPANSION-OFFLINE.md`.

## Lote 126 — Preparación para vídeo autorizado (2026-12-17)

- **Ningún vídeo nuevo:** no constan el alcance ni la evidencia de la autorización declarada, y no hay archivos. Los vídeos no se descargan de YouTube, porque sus condiciones no lo permiten ni con el permiso del autor.
- **`src/domain/autorizaciones.ts`:** registro vídeo a vídeo con permisos y evidencia. Un vídeo solo se aloja si está cubierto, la autorización está documentada y constan los cuatro permisos. Nueva categoría de derechos «autorización expresa».
- **Plantilla** en `docs/autorizaciones/PLANTILLA.md` y **lista priorizada de 29 vídeos** de Valle, Futsal Training y La casa del entrenador en `docs/COLABORADORES-VIDEO.md`.
- **Conversión:** opción para conservar el audio autorizado y convertir el vídeo entero.
- **Pruebas:** unitarias 3390; build correcto; E2E de vídeo, descargas, sin conexión real, vídeos propios y responsive en verde a la primera.
- **Detalle:** `docs/LOTE-126-VIDEOS-AUTORIZADOS.md`.

## Reparación de Gemini (2026-12-17)

- **Causa:** el modelo por defecto, `gemini-3.8-flash`, devuelve 503 («high demand») de forma sostenida y la app solo lo reintentaba a él. Además, la interfaz sustituía el fallo por una respuesta de la IA propia: parecía que Gemini no respondía.
- **Corrección:**
  - respaldo solo entre modelos gratuitos, con plazo de 8 s por intento y memoria de modelos saturados;
  - fallo de Gemini visible, con «Volver a preguntar» o «Que responda el Entrenador Futsal Vision»;
  - Markdown de Gemini con formato y sin HTML.
- **Prueba real desde la interfaz, a 390 y 1280 px:** Gemini (`gemini-3.1-flash-lite`) responde a las tres preguntas pedidas, con historial. Con la memoria activa, primer texto en 4 s y respuesta en 5,4 s.
- **IA propia y selector sin cambios.** Unitarias 3399; build correcto; E2E del entrenador (sin proveedor y simulado) y responsive en verde.
- **Detalle:** `docs/REPARACION-GEMINI.md`.

## IA propia: conocimiento, preguntas libres y conversación larga — 2026-12-21 a 2026-12-23

- **Detalle completo:** `docs/IA-PROPIA.md`.
- **Conocimiento:** 129 fichas (50 de la guía táctica y 79 nuevas) en 12 áreas y 59 subcategorías.
- **Biblioteca:** 457 preguntas sin repetir, 232 escritas a mano; ninguna lleva a una respuesta vacía.
- **Preguntas nuevas:** buscador con diccionario coloquial, BM25 con IDF, frases por raíz, peso por especificidad, clave fonética y erratas. Tres conjuntos de control fuera del catálogo: primera medición a ciegas del 40 %, 53 % y 65 %; ahora 100 %, 98 % y 93 %.
- **Conversación:** aspectos («¿y en ataque?»), resumen, porqué, cuéntame más, volver al tema anterior, elegir tras comparar, prudencia tras un dolor, cortesía y sugerencias que no repiten lo ya dicho. Hasta 200 turnos.
- **Corregido:** el motor respondía «partido» genérico a cualquier pregunta con esa palabra; un texto sin sentido tras un tema se respondía con el tema anterior; las filas de la biblioteca se recortaban en el móvil.
- **Gemini:** sin cambios. `offline.spec.ts` se alinea con la reparación de Gemini (`1467df8`), que ya había cambiado el comportamiento sin red.
- **Regresión:** Vitest 3456/3456; build correcto; E2E `entrenador-propio` 5/5, `entrenador` 8/8, `offline` 14/14 y `responsive` 7/7 en móvil y escritorio; Gemini simulado en verde.

## Publicación en Vercel — 2026-12-25

- **Detalle completo:** `docs/DESPLIEGUE-VERCEL.md`.
- **URL:** https://futsal-vision.vercel.app (proyecto `futsalvision`, plan Hobby, repositorio `davidjaramillotech-sketch/FutsalVision`, rama `main`).
- **Corregido para publicar:**
  - El proyecto tenía el framework «Other» y todo respondía 404; ahora está en Next.js.
  - `scripts/generar-sw.ts` dependía de archivos que la compilación de Vercel no deja (`*.html`, `favicon.ico.body`). Ahora toma las rutas del manifiesto de prerenderizado; en local salen las mismas 275.
- **Variables:** `FV_IA_PROVEEDOR` y `FV_IA_SALTOS_PROXY` configuradas. `GEMINI_API_KEY` queda pendiente de añadir a mano: no se transfirió para no exponerla.
- **Validado en producción** (E2E con `playwright.produccion.config.ts`, un solo worker):
  - `entrenador-propio`: 5/5 en móvil y en escritorio.
  - `entrenador`: 8/8 en móvil y en escritorio.
  - `offline`: 12/12 en móvil y en escritorio; 2 se saltan por usar el `BUILD_ID` local, y su equivalente se comprobó en producción (caché `fv-<id>` con 331 entradas).
  - `responsive`: 7/7 en móvil y en escritorio.
  - 13 pantallas a 360, 390, 768 y 1280 px sin desbordamiento horizontal.
  - Ningún error en los registros de ejecución.
- **Pendiente:** clave de Gemini y el proyecto duplicado `futsalvision-ohqh`.
