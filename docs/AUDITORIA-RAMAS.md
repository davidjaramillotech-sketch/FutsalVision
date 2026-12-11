# Auditoría de las ramas de Codex sin integrar

Fecha: 2026-12-10. Base de comparación: `main` en `a352fde` (lote 106).

Es solo una auditoría: no se ha integrado, fusionado, reorganizado ni modificado ninguna rama, ni sus carpetas de trabajo. Las fusiones se simularon en memoria con `git merge-tree --write-tree`, que no toca el árbol ni las referencias.

## Resumen

- Hay **12 ramas locales** sin integrar, no ocho.
  - Las ocho de siempre forman **una sola línea de persistencia y PWA** que se va acumulando: copias y concurrencia → estabilidad offline → borrador al cerrar → integración con los lotes 38, 42 y 43 → recuperación verificada.
  - Las otras cuatro son:
    - `codex/estabilidad-offline` y `codex/contrato-evidencias`: piezas sueltas de esa misma línea.
    - `codex/entrenador-dual` y `codex/auditoria-entrenador`: el entrenador local.
- **Ningún commit de estas ramas está ya en `main`.** Lo confirma `git cherry`: todos salen con `+`.
- **Desde que salieron estas ramas, `main` no ha tocado `lib/almacen.ts`, `lib/copias.ts`, `lib/respaldo.ts`, `scripts/sw-plantilla.js`, `Ajustes.tsx`, `Perfil.tsx` ni `CopiasSeguridad.tsx`.**
  - `Entrenar.tsx` y `Leccion.tsx` solo han recibido 2–4 líneas.
  - Por eso la línea de persistencia se fusiona **sin conflictos de texto**. Solo chocan `docs/ARQUITECTURA.md` y `docs/AVANCE.md`, a partir del lote 38.
- **El riesgo real es de comportamiento, no de texto.** La línea de persistencia convierte `actualizar`, `guardarBorrador`, `descartarBorrador` y `borrarTodo` en funciones asíncronas que devuelven `Promise<boolean>` o `Promise<string | null>`. En `main` se usan de forma síncrona:
  - `Entrenar.tsx` llama a `setErrorAvance(guardarBorrador(...))` en tres sitios. Con la rama, recibiría una promesa en lugar de un texto, y el aviso de error dejaría de funcionar.
  - `Ajustes.tsx` usa `const borrado = borrarTodo()`.
  - `MarcasEjercicio.tsx` (lote 104, posterior a las ramas) llama a `actualizar(...)` sin esperar el resultado. Con la rama seguiría funcionando, pero quedaría una promesa sin gestionar.
  - Las ramas adaptan los usos que existían cuando se crearon. **No adaptan los añadidos después en `main`**, y TypeScript no lo detecta en las llamadas que ignoran el resultado.
- La línea de entrenador **sí choca** con `main` en `asistente.ts`, `entrenador-servicio.ts`, `EntrenadorIA.tsx` y `tests/e2e/entrenador.spec.ts`. Esos archivos cambiaron mucho en los lotes 89–106: selector de entrenador, `decidirRuta` y `respuestaAmpliada`.

## Equivalencias entre commits

| Commit | Equivale a | Cómo se comprobó |
|---|---|---|
| `37fda0d` | `8538c4f` (copias y concurrencia) | Es la fusión de prueba de ese commit |
| `73fb1f7` | `ab3680d` (estabilidad offline) | Es la fusión de prueba de ese commit |
| `e0c53db` | `65f8d3d` | Mismo `patch-id` (`82bd869f72`) |
| `6aa24bb` | `5dbaa20` | Mismo `patch-id` (`fd21945ad1`) |
| `copias.ts` de `458e0b2` | `copias.ts` de `29b91ec` | Contenido idéntico (`git diff` vacío) |
| test de `c2e565f` | el mismo test en `914a992` | Contenido idéntico |

## Matriz

| Rama | Funcionalidad | Archivos principales | Depende de | Conflictos de texto con `main` | Riesgo | Pruebas que aporta | Clasificación | Recomendación |
|---|---|---|---|---|---|---|---|---|
| `codex/copias-concurrencia` (`8538c4f`) | Escrituras en serie entre pestañas (`almacen-coordinado.ts`); recuperar restauraciones interrumpidas | `almacen.ts`, `copias.ts`, `respaldo.ts`, `Entrenar.tsx`, `Leccion.tsx`, `Ajustes.tsx`, `Perfil.tsx`, `CopiasSeguridad.tsx` | — | Ninguno | **Alto**: API asíncrona; según `efd3884`, el guardado en `pagehide` llega tarde | `concurrencia-copias.test.ts`, `copias.spec.ts` | Riesgo elevado (base de las demás) | No integrar sola: la supera `recuperacion-verificada` |
| `codex/estabilidad-offline` (`ab3680d`) | El service worker tolera fallos de caché y precarga rutas dinámicas | `sw-plantilla.js`, `generar-sw.ts` | — | Ninguno | Bajo–medio | `service-worker.test.ts`, `offline.spec.ts` | Segura en principio | La candidata más independiente. Comprobar que respeta el límite de 6 precargas y el prefijo `fv-` |
| `integracion/codex-sobre-lote31` (`efd3884`) | Fusiones de prueba + guardar el borrador al cerrar, **WIP sin validar en el navegador** | `almacen.ts`, `Entrenar.tsx` | copias + offline | Ninguno | Alto | `borrador-al-cerrar.test.ts` | Incompleta | Descartar como unidad; la supera el lote 38 |
| `codex/integracion-durabilidad` | La misma punta (`efd3884`) | igual | igual | Ninguno | Alto | igual | Duplicada (de la anterior) | Descartar como unidad |
| `codex/exportacion-coherente` (`458e0b2`) | La exportación lleva la revisión local completa y rechaza datos ilegibles | `copias.ts` | durabilidad | Ninguno | Medio | +48 casos en `concurrencia-copias.test.ts` | Depende de otra rama; ya incluida (el contenido está en el lote 43) | No integrar aparte |
| `codex/contrato-evidencias` (`c2e565f`) | Prueba: restaurar y deshacer conservan las evidencias de Academia | solo el test | — | Ninguno | **Muy bajo** (solo añade un test) | `contrato-copias-evidencias.test.ts` | Segura en principio | Candidata a integrar sola: no toca código |
| `codex/integracion-lote38` (`8df786a`) | Integra copias y PWA sobre el lote 38; conserva el último avance al recargar (`cierres-sesion.ts`) | + `cierres-sesion.ts`, `guia.spec.ts` | durabilidad | `ARQUITECTURA.md`, `AVANCE.md` | Alto | `borrador-al-cerrar` (190 líneas), `guia.spec.ts` | Depende de otra rama | Incluida en el lote 42 |
| `codex/integracion-lote42` (`914a992`) | Lo anterior + respeta los cambios de Ajustes en espera | + `Ajustes.tsx` | lote 38 | docs | Alto | + `copias.spec.ts` (26 líneas) | Depende de otra rama | Incluida en el lote 43 |
| `codex/integracion-lote43` (`29b91ec`) | Lo anterior + optimizaciones del mapa del lote 43 | + `aprendizaje.spec.ts` | lote 42 | docs | Alto | — | Depende de otra rama | Incluida en `recuperacion-verificada` |
| `codex/recuperacion-verificada` (`b82c6ac`) | Lo anterior + pruebas de interrupciones repetidas del diario | + `interrupciones-restauracion.test.ts` | lote 43 | docs | Alto | La más completa | **Requiere adaptación** | **La candidata para una integración futura**: incluye todo lo anterior. Ver los pasos abajo |
| `codex/entrenador-dual` (`65f8d3d`, `5dbaa20`) | Conversación local: seguir el sistema y la lección del turno anterior; fichas compartidas | `conversacion-local.ts`, `consulta-ficha.ts`, `asistente.ts`, `EntrenadorIA.tsx` | — | 4 archivos | Medio–alto | `conversacion-local.test.ts`, `asistente.test.ts` | Duplicada (incluida en `auditoria-entrenador`) | No integrar aparte |
| `codex/auditoria-entrenador` (`e70426b`) | Lo anterior + valida la práctica local y recupera fichas sin red; además toca el service worker | + `sw-plantilla.js`, `api/entrenador/route.ts`, `limites-conversacion.ts` | — | 4 archivos | Alto | `entrenador-servicio.test.ts`, `entrenador-generativo.spec.ts`, `offline.spec.ts` | Requiere adaptación | Integrar a mano, siguiendo las notas de `ARQUITECTURA.md` (conservar `decidirRuta`, `historialParaServicio` y `respuestaAmpliada`). Su cambio del service worker coincide con `ab3680d` |

## Trabajo sin commit en las carpetas de trabajo de Codex

No se ha tocado nada; solo se consultó `git status`.

- `FutsalVision-integracion` (`codex/integracion-durabilidad`) tiene cambios en `almacen.ts`, `almacen-coordinado.ts`, `Entrenar.tsx`, `ARQUITECTURA.md`, `AVANCE.md`, `guia.spec.ts` y `borrador-al-cerrar.test.ts`, además de `cierres-sesion.ts` sin seguimiento.
  - Parece el borrador del que salió el lote 38. Conviene comparar los dos antes de borrar esa carpeta.
- `FutsalVision-recuperacion` (`codex/recuperacion-verificada`) tiene cambios en `almacenamiento.ts`, `almacen.ts` y `AVANCE.md`, además de `guardado-legible.spec.ts` y `guardado-legible.test.ts` sin seguimiento.
  - Es trabajo **no incluido en ninguna rama**. Si se integra la rama, hay que decidir antes qué hacer con él.

## Orden recomendado para una integración futura (requiere tu autorización)

1. `codex/contrato-evidencias`: solo añade un test. Riesgo mínimo.
2. `codex/estabilidad-offline`: service worker. Ejecutar `service-worker.test.ts` y `offline.spec.ts` con el build.
3. `codex/recuperacion-verificada`, en una rama nueva creada a partir de `main`, nunca directamente sobre `main`:
   - Adaptar las llamadas síncronas que se añadieron en `main` después de que saliera la rama: `setErrorAvance(guardarBorrador(...))`, `borrarTodo()` en Ajustes y `actualizar` en `MarcasEjercicio`.
   - Volver a ejecutar `guia.spec.ts`: era el fallo de 10 s de cronómetro que documentaba `efd3884`.
   - Ejecutar después `copias.spec.ts`, `offline.spec.ts` y la batería unitaria completa.
4. `codex/auditoria-entrenador`: integración manual siguiendo las notas de enganche de `ARQUITECTURA.md`.

Las demás ramas quedan cubiertas por estas y pueden archivarse cuando la integración esté hecha.
