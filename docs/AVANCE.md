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
