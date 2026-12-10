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
