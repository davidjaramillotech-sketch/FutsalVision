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
