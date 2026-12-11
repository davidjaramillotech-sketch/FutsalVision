# Auditoría de la biblioteca (lote 100, 2026-12-10)

Estado de partida: `main` en `47da9bf`; solo `AGENTS.md` y `.agents/`, ajenos y conservados. 184 ejercicios.

## Matriz

| Área | Estado | Hallazgo | Mejora | Riesgo |
|---|---|---|---|---|
| Catálogo e IDs | Funciona | 184 ejercicios, ids únicos, ningún título repetido. 6 parejas parecidas revisadas a mano: son progresiones (2c2 → bloque de 4, pared → compañero, analítico → partido), no duplicados | Ninguna | — |
| Contenido de las fichas | Funciona | Todos con ≥3 pasos, ≥2 errores, progresión, regresión, riesgos y objetivo claro | Faltan correcciones por error y comparaciones correcto/incorrecto; respiración y músculos no existen en el modelo (no se inventan: «Zonas que carga» cubre lo segundo) | Bajo |
| Búsqueda y filtros | Existe, mejorable | Búsqueda, fundamento, con quién, portero, área, tema, posición, «solo posibles» y (lote 98) «con vídeo» | Favoritos como filtro | Bajo |
| Fichas y demostraciones | Funciona | Animación de cancha, esquemas, ilustraciones del gesto y vídeos externos con guía | Comparaciones (lote 103) | Bajo |
| Recursos audiovisuales | Existe, mejorable | 36 recursos, 0 verificados visualmente (ver `AUDITORIA-AUDIOVISUAL.md`) | Guion de grabación de los imprescindibles (lote 102) | — |
| Favoritos | **No existe** | — | Añadir al modelo de datos con compatibilidad (lote 101) | Medio: persistencia y copias |
| Historial | **Incompleto** | Las sesiones registradas guardan qué ejercicios se hicieron (`registros[].items`), pero la ficha no lo muestra; no hay historial de consultas | «Última vez que lo hiciste» derivado de los registros y «vistos recientemente» (lote 101) | Medio |
| Entrenar (sesión guiada) | Funciona, incompleto | Sesión automática por plan, área, fundamento o lección; no se puede componer a mano | Sesiones personalizadas | **Bloqueado**: 8 ramas Codex sin integrar modifican `Entrenar.tsx`, `lib/almacen.ts` y `lib/copias.ts` |
| Rutas, lecciones y competencias | Funciona | Lecciones y competencias enlazan ejercicios por id; los ejercicios enlazan lecciones por tema | Mostrar casos en `Leccion.tsx` | Bloqueado (8 ramas Codex) |
| Cancha táctica | Funciona | Cada jugada enlaza ejercicios y viceversa; desde el lote 99 también vídeos | Ninguna | — |
| Entrenador propio | Funciona, mejorable | Recomienda solo ejercicios del catálogo, con nivel, material y aviso de vídeo | Distinguir vídeo insertable, enlace externo y animación (lote 104) | Bajo |
| Persistencia | Funciona | `DatosApp` versión 1 con campos opcionales compatibles (`aprendizaje`); validación estricta y copias con unión | Nuevo campo opcional sin migración destructiva | Medio |
| Offline | Funciona | Biblioteca y fichas precargadas; vídeos externos marcados como dependientes de la red | Ninguna | — |
| Móvil y escritorio | Funciona | E2E `responsive`, `app` y `areas` en verde; capturas revisadas en lotes anteriores | Revisar las piezas nuevas a 390 px | Bajo |

## Conservado sin cambios

Catálogo, ids, categorías, temas, competencias (37), rutas, recomendaciones de la sesión y el motor de reglas de carga.

## Lote 107 (2026-12-10): recuento real y cambios

Recontado desde el código, no desde informes anteriores:

- **184 ejercicios.**
- **40 lecciones:**
  - por tema: ataque 10, defensa 9, movimiento 6, portero 5, técnica 4, reglas 3, transición 2 y pase 1;
  - por nivel: principiante 9, intermedio 15, avanzado 13 y experto 3.
- **66 recursos audiovisuales** (36 antes de este lote).

| Hallazgo | Qué se hizo |
|---|---|
| Las lecciones no mostraban ningún vídeo, aunque sus ejercicios sí los tenían | Sección «Míralo en vídeo» derivada de la jugada y los ejercicios (38 de 40 lecciones) |
| No había forma de descubrir los vídeos salvo con el filtro «Con vídeo» de los ejercicios | Videoteca con bloque, nivel, modalidad y buscador, enlazada a lecciones y ejercicios |
| La lección «Portero-jugador» no enlazaba ni su jugada ni su ejercicio | Enlazados |
| Táctica ofensiva sin vídeos de 4-0, bloqueos, portero-jugador ni estrategia; defensa sin 2-1-1, defensa del pívot ni 1 contra 1 | 30 vídeos verificados (ver `VIDEOS.md` §9) |
| Contenido avanzado escaso | 14 recursos de nivel avanzado, entre ellos tres charlas largas de entrenadores (Zego, Gargelli y Bernat) |
| Duplicados | No se ha encontrado ningún vídeo repetido. Varios vídeos tratan el mismo tema (por ejemplo, cuatro sobre el 4-0), pero cada uno aporta algo distinto: conceptos, tareas, cómo trabajarlo y la charla de su creador |

- **Sin cambios:** catálogo, ids, categorías, persistencia y `lib/almacen.ts`.
- **Cambio mínimo en `Leccion.tsx`:** solo dos líneas, un import y `<VideosDeLeccion />`, lejos de `Pregunta`, que es la única parte que cambian las ramas de Codex. La fusión simulada con `git merge-tree` lo confirma (ver `AUDITORIA-RAMAS.md`).
