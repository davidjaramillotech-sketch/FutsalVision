# Plan de mejoras pendientes (actualizado en el lote 115, 2026-12-14)

Estado medido con el código de `main` (7165317 y lo que se ha hecho después en el lote 115). Las cifras salen de los datos de la app, no de
estimaciones. Lo hecho en cada lote está en `AVANCE.md` (lotes 110–115) y en `VIDEOS.md` §11–12.

## 1. Estado real

| Área | Estado | Datos |
|---|---|---|
| Biblioteca de ejercicios | Completa | 186 fichas, todas con espacio, alternativa individual, variante grupal y etiquetas (lote 110). Lote 111: falta ensayada y protección intermedia nuevas; rondo reclasificado |
| Vídeos en ejercicios | Parcial | 153 de 186 (eran 99 al empezar el lote 110). Los que faltan, en el §3 |
| Videoteca | Completa | 140 recursos (111 insertables y 29 enlaces), filtros, buscador, paginación, `?q=` y offline de la interfaz. Todo comprobado el 2026-12-14 |
| Lecciones | Completa (contenido), revisión humana pendiente | 40 lecciones; las 40 con una corrección por error y «En el partido» (lote 111); 39 con vídeo |
| Evaluación («Decide tú») | Casi completa | 32 situaciones. Lotes 111–115: 3 de portero, 5 de técnica y reglas. Competencias sin situación: juego con los pies del portero, los 5 bloques físicos y la preparación mental |
| Cancha táctica | Completa | 33 jugadas con ficha táctica (lote 111: falta ensayada y defensa de la pantalla en el saque de banda); 28 con vídeo |
| Conceptos | Completa | 22 conceptos (lote 111: «Bloqueo o pantalla» y «Las figuras del portero»); 20 enlazados con lecciones y ejercicios |
| Entrenador local | Parcial | Lotes 110–115: vídeos, faltas, 5 contra 4, posiciones, por dónde empezar, paradas y temas concretos. Lo que sigue mal está en `asistente.ts` (rama D) |
| Progreso | Completa | Lote 112: incluye lo aprendido; lote 114: sin pared de ceros |
| Entrenamiento (sesiones) | Completa, bloqueada en la interfaz | Lote 112: avisa cuando la sesión queda corta. `Entrenar.tsx` no se toca (lo modifican las ramas) |
| Offline (PWA) | Completa | 277 páginas y archivos precargados; la videoteca con `?q=` también abre sin conexión |
| Mente y Flow | Reservada | Cambios de audio pendientes de terceros; última fase |
| Ramas Codex C y D | Esperan decisión | No integrar sin autorización. Los lotes 110–115 no añaden ningún conflicto nuevo con ellas (comprobado con `git merge-tree`) |

### Cuánto está terminado (criterios explícitos)

- **Implementado:** la función existe, está integrada en la navegación y tiene pruebas.
- **Validado:** pasa las pruebas unitarias y E2E en móvil y escritorio, y se ha revisado a 390 y 1280 px.
- **Contenido completo:** no quedan huecos medibles en los datos (campos vacíos, competencias sin ejercicio, situación o lección).
- **Revisión externa:** la ha dado por buena un entrenador titulado. **Ningún módulo la tiene todavía.**

| Módulo | Implementado | Validado | Contenido completo | Revisión externa |
|---|---|---|---|---|
| Biblioteca | Sí | Sí | Sí, salvo 33 ejercicios sin vídeo y 18 sin demostración propia | No |
| Lecciones y conceptos | Sí | Sí | Sí (1 pregunta por lección; ampliar exige tocar `Leccion.tsx`) | No |
| Evaluación («Decide tú») | Sí | Sí | 8 competencias sin situación (físico, mental y pies del portero) | No |
| Cancha | Sí | Sí | Falta la defensa del córner | No |
| Videoteca | Sí | Sí | Huecos del §3; nada «exacta» | No (nadie ha visto las imágenes) |
| Entrenador local | Sí | Sí | Parcial: los fallos del §5 dependen de la rama D | — |
| Progreso, calendario y recuperación | Sí | Sí | Sí | — |
| Mente y Flow | Parcial | — | Sin audio real | Pendiente de autorización |

No se da un porcentaje global: mezclaría cosas que no se pueden sumar (código probado, contenido y revisión humana). Lo que impide decir «terminada» es la revisión externa, que no existe en ningún módulo, y las dos decisiones sobre ramas.

## 2. Carencias de contenido

1. **(Resuelto en el lote 111: el rondo pasa a tener el pase como tema principal y la protección gana un ejercicio intermedio propio.)** **Competencia que no encaja en «Cómo saber si lo haces bien».** Sale del primer tema de la ficha; en el «Rondo 3 contra 1» (tema «bajo presión») dice «interpone el cuerpo entre el rival y el balón», que es de proteger, no de un rondo. Revisar la relación tema → competencia en `guia-video.ts` / `competencias.ts` con un entrenador.
2. **Lección «Gestionar el final»:** reglamento sin vídeo. Propuesta: animación propia en la cancha (reloj parado, quinta y sexta falta) o grabación propia; fuentes escritas en el informe del lote: Reglas de Juego de Futsal 2026-27 (FIFA) y criterios del CTA de la RFEF 2026-27.
3. **Conceptos:** lote 111 añade «Bloqueo o pantalla» y «Las figuras del portero», y enlaza 20 de los 22 conceptos con sus lecciones y ejercicios. La permuta ya estaba explicada dentro de «Cobertura»: no era un hueco.
4. **Charlas de entrenadores reconocidos** (Jorge Braz, Fede Vidal, Diego Giustozzi): localizadas y verificadas como existentes, pero sin forma de comprobar qué parte trata cada tema. Requieren que una persona las vea para citarlas en casos o lecciones.

## 3. Carencias audiovisuales

- **Sin candidato fiable** (dos rondas de búsqueda, lotes 110 y 113; el exterior, el control aéreo y el del pecho ya tienen vídeo desde el lote 113): exterior (pase y tiro), pase largo, volea, tres alturas, control de pecho y tiro, pierna menos hábil, escalera, skipping, espejo, test en T, gato-camello, tobillo, hombros, trote, antirrotación, bicho muerto, juego con los pies del portero, segundo palo defensivo, interceptar, vaciar el centro y córner con pantalla.
- **Clase 1 (imprescindible) de la auditoría:** 9 ejercicios, todos corporales (movilidad, core, saltos). Son los primeros del guion de grabación propia.
- **Instagram y Facebook:** sin candidatos verificables (exigen sesión y clave de Meta). TikTok solo se puede verificar leyendo la página pública.
- **Ningún vídeo es «exacta»:** todos son «tema». Hace falta revisión humana (entrenador titulado) para validar alguno.

## 4. Mejoras de experiencia

- Las tarjetas ya distinguen «se ve en la app» frente a «Ver en TikTok / The FA / FIFA». El entrenador lo dice igual (lote 110).
- Revisión visual del lote a 390 y 1280 px (videoteca con búsqueda, ficha completada y respuesta del entrenador): sin desbordamiento ni problemas visibles.
- Pendiente de revisar en profundidad: Estadísticas y Perfil (no se auditaron en este lote más allá de las pruebas existentes).

## 5. Entrenador local: auditoría (40 preguntas reales)

| Pregunta | Antes | Lote 110 |
|---|---|---|
| «¿Cuántas faltas para doble penalti?» | Sin resultados | Concepto «Faltas acumuladas» (sexta, no quinta) y la lección del final |
| «¿Qué es el copenhague?», «rondo», «apertura en X» | Sin resultados | Las fichas que existen |
| «¿Cómo mejoro la pierna mala?», «entrenar solo en casa» | Sin resultados | Ejercicios de la pierna menos hábil; individuales sin material de pista |
| «¿Qué vídeos hay de porteros?», «dame un vídeo de tiro» | Ficha de portero o nada | Vídeos, dónde se ven y enlace a la videoteca filtrada |
| «¿Cómo defender el 5 contra 4?» | «No hay jugada de cómo defender esto» | Ficha defensiva del portero-jugador, situación y caso real |

**Siguen mal** (están en `asistente.ts`, que la rama D reescribe; no se tocan sin decidir antes sobre D):
- «Tengo 3 jugadores y un portero» recomienda activación y vuelta a la calma y una «idea» de portero sin relación. La rama D cambia justo `participantesDeConsulta`.
- «Jugada de falta directa» devuelve una rotación del 4-0: no hay jugada de falta.
- «¿Cómo defiendo un bloqueo?» da tipos de defensa en general y no «Cambio de marca en los cruces», que existe.
- «¿Qué es la permuta?» responde con «Cobertura», que la explica (correcto; el resumen no la nombra).
- Lote 111 resuelve desde `asistente-ampliado.ts`: posiciones («¿cómo juega el cierre?»), «¿qué lección hago primero?», «¿cómo paro un tiro?», bloqueo y pantalla. La falta directa tiene ya jugada en la cancha.

## 6. Prioridades

1. **Decidir sobre las ramas C y D.** Bloquean:
   - arreglar el entrenador en `asistente.ts` («tengo 3 jugadores y un portero», jugada de falta directa en el motor general);
   - la API asíncrona de guardado;
   - una segunda pregunta por lección, que exige tocar la parte de `Leccion.tsx` que modifica C.
2. **Revisión de un entrenador titulado:**
   - las situaciones «Decide tú» nuevas (lotes 111–115), las correcciones de las 40 lecciones y los 53 vídeos de los lotes 110 y 113;
   - marcar algún vídeo como «exacta».
3. **Grabación propia** de los 9 ejercicios imprescindibles (`GUION-GRABACION.md`), con permisos.
4. **Situaciones que faltan** (`decisiones-*.ts`, `competencias.ts`):
   - juego con los pies del portero (necesita fijar antes la regla de la cesión con el reglamento S24);
   - una de la carga y la recuperación (por ejemplo, entrenar o descansar con fatiga alta).
5. **Cancha:** la defensa del córner (`escenas-ampliacion.ts`, `fichas-tacticas.ts`).
6. **Progreso:** evolución por competencias a lo largo del tiempo con los datos que ya existen (`competencias.ts`, `Estadisticas.tsx`), sin inventar.
7. **Mente y Flow:** última fase, con autorización de ElevenLabs y licencia de música.
8. **Gemini (lote 116):** medir con la clave real (`node scripts/medir-gemini.mjs --confirmo`, con autorización) antes de:
   - decidir si `FV_IA_MODELO_RAPIDO=gemini-3.5-flash-lite` mejora las preguntas breves sin perder calidad;
   - ajustar el plazo de 45 s y el tamaño del contexto con cifras reales;
   - comparar 30 preguntas reales con respuesta progresiva frente a la ruta clásica.

## 7. Dependencias

- Arreglos del entrenador en `asistente.ts` → decisión sobre la rama D (`codex/auditoria-entrenador`).
- Guardado asíncrono y Web Locks → decisión sobre la rama C (`codex/recuperacion-verificada`).
- Vídeos «exacta» y vídeos propios → revisión de un entrenador y autorizaciones de quien aparece.
- Audio de Mente y Flow → cuenta y coste de ElevenLabs, licencia musical.
- Cifras reales de latencia y tokens de Gemini → autorización para gastar cuota con `scripts/medir-gemini.mjs`.

## 8. Riesgos

- **Vídeos externos que desaparecen:** se vuelven a comprobar todos antes de cada publicación (lote 110: 0 rotos de 87). TikTok es el más inestable.
- **Calidad no revisada:** «Qué mirar» sale de la descripción del autor, no de ver el vídeo.
- **Conflictos con ramas pendientes:** este lote no toca `asistente.ts`, `Entrenar.tsx` ni el almacén; sí `videos.ts`, `videoteca.ts`, `asistente-ampliado.ts`, `ejercicios.ts` y la página de la videoteca, que las ramas C y D no modifican.
- **Streaming de Gemini sin medir en real:** todo lo del lote 116 (II) está probado con el proveedor simulado y con `fetch` falso; no hay ninguna cifra de latencia real. Si la ruta nueva falla en producción, el cliente vuelve solo a `/api/entrenador`.
- **Memoria del equipo (~6 GB):** builds y E2E de uno en uno; no lanzar suites en paralelo.
