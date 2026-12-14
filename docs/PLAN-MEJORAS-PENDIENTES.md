# Plan de mejoras pendientes (lote 110, 2026-12-13)

Estado medido con el código de `main` (9e6f2ed) más el trabajo de este lote. Las cifras salen de los datos de la app, no
de estimaciones. Lo hecho en el lote está en `AVANCE.md` y `VIDEOS.md` §11.

## 1. Estado real

| Área | Estado | Datos |
|---|---|---|
| Biblioteca de ejercicios | Completa | 184 fichas con objetivo, pasos, material, participantes, dosis, errores, progresión, regresión, fatiga y riesgos. Lote 110: las 30 originales tienen ya espacio, alternativa individual, variante grupal y etiquetas (eran las únicas sin ellos) |
| Vídeos en ejercicios | Parcial | 143 de 184 (antes 99). Faltan 41: movilidad 6, agilidad 5, finalización 8, técnica 5, táctica 10, portero 3, fuerza 3, velocidad 1 |
| Videoteca | Completa | 132 recursos, filtros, buscador, paginación, `?q=` (lote 110), offline de la interfaz |
| Lecciones | Completa | 40; 39 con vídeo. «Gestionar el final» sin vídeo fiable |
| Cancha táctica | Completa | 31 jugadas con ficha táctica; 27 con vídeo |
| Conceptos | Completa, mejorable | 20 conceptos (reglas, sistemas, defensas, portero-jugador…) |
| Casos de equipos reales | Completa | Casos documentados con FIFA y UEFA como fuente, enlazados desde la cancha y el entrenador |
| Entrenador local | Parcial | Responde con el catálogo; lote 110 corrige 9 preguntas que no encontraba (ver §5) |
| Entrenador Gemini | Completa, depende de la red | Sin cambios en este lote |
| Offline (PWA) | Completa | 275 páginas y archivos precargados; E2E offline 13/13 en móvil y escritorio |
| Mente y Flow | Reservada | Cambios de audio pendientes de terceros; última fase |
| Ramas Codex C y D | Esperan decisión | No integrar sin autorización (ver §8) |

## 2. Carencias de contenido

1. **(Resuelto en el lote 111: el rondo pasa a tener el pase como tema principal y la protección gana un ejercicio intermedio propio.)** **Competencia que no encaja en «Cómo saber si lo haces bien».** Sale del primer tema de la ficha; en el «Rondo 3 contra 1» (tema «bajo presión») dice «interpone el cuerpo entre el rival y el balón», que es de proteger, no de un rondo. Revisar la relación tema → competencia en `guia-video.ts` / `competencias.ts` con un entrenador.
2. **Lección «Gestionar el final»:** reglamento sin vídeo. Propuesta: animación propia en la cancha (reloj parado, quinta y sexta falta) o grabación propia; fuentes escritas en el informe del lote: Reglas de Juego de Futsal 2026-27 (FIFA) y criterios del CTA de la RFEF 2026-27.
3. **Conceptos:** lote 111 añade «Bloqueo o pantalla» y «Las figuras del portero», y enlaza 20 de los 22 conceptos con sus lecciones y ejercicios. La permuta ya estaba explicada dentro de «Cobertura»: no era un hueco.
4. **Charlas de entrenadores reconocidos** (Jorge Braz, Fede Vidal, Diego Giustozzi): localizadas y verificadas como existentes, pero sin forma de comprobar qué parte trata cada tema. Requieren que una persona las vea para citarlas en casos o lecciones.

## 3. Carencias audiovisuales

- **Sin candidato fiable** (buscado en este lote): exterior (pase y tiro), pase largo, volea, tres alturas, control de pecho y tiro, pierna menos hábil, escalera, skipping, espejo, test en T, gato-camello, tobillo, hombros, trote, antirrotación, bicho muerto, juego con los pies del portero, segundo palo defensivo, interceptar, vaciar el centro y córner con pantalla.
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

1. **Decidir sobre las ramas C y D** (bloquea arreglar el entrenador en `asistente.ts` y la API asíncrona de guardado).
2. **Revisión humana de vídeos** para marcar alguno «exacta» y validar los 45 nuevos.
3. **Grabación propia** de los 9 imprescindibles (`GUION-GRABACION.md`), con permisos.
4. Corregir la relación tema → competencia (§2.1).
5. ~~Jugada de falta directa~~ (lote 111). Pendiente: una jugada de defensa del córner.
6. Revisar Estadísticas y Perfil como herramienta de mejora (seguimiento por habilidades con los datos existentes, sin inventar).
7. Mente y Flow: última fase, con autorización de ElevenLabs y licencia de música.

## 7. Dependencias

- Arreglos del entrenador en `asistente.ts` → decisión sobre la rama D (`codex/auditoria-entrenador`).
- Guardado asíncrono y Web Locks → decisión sobre la rama C (`codex/recuperacion-verificada`).
- Vídeos «exacta» y vídeos propios → revisión de un entrenador y autorizaciones de quien aparece.
- Audio de Mente y Flow → cuenta y coste de ElevenLabs, licencia musical.

## 8. Riesgos

- **Vídeos externos que desaparecen:** se vuelven a comprobar todos antes de cada publicación (lote 110: 0 rotos de 87). TikTok es el más inestable.
- **Calidad no revisada:** «Qué mirar» sale de la descripción del autor, no de ver el vídeo.
- **Conflictos con ramas pendientes:** este lote no toca `asistente.ts`, `Entrenar.tsx` ni el almacén; sí `videos.ts`, `videoteca.ts`, `asistente-ampliado.ts`, `ejercicios.ts` y la página de la videoteca, que las ramas C y D no modifican.
- **Memoria del equipo (~6 GB):** builds y E2E de uno en uno; no lanzar suites en paralelo.
