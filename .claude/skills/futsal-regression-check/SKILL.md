---
name: futsal-regression-check
description: Ejecuta la regresión completa de Futsal Vision y resume qué pasa y qué falla. Úsala antes de dar por terminado cualquier cambio en el proyecto, tras tocar el dominio, las vistas, el diseño o las dependencias, o cuando se pida comprobar que la app sigue funcionando (pruebas unitarias, navegador, TypeScript, ESLint, build, accesibilidad, desbordamiento, seguridad, participantes, persistencia, calendario, cancha táctica y recuperación). No crea funcionalidades ni modifica código.
---

# Regresión de Futsal Vision

Un solo comando ejecuta todo en orden y no modifica nada del proyecto:

```
powershell -NoProfile -ExecutionPolicy Bypass -File .claude/skills/futsal-regression-check/scripts/regresion.ps1
```

Opciones: `-Rapida` (sin build, navegador ni seguridad: solo TypeScript, ESLint y unitarias).

## Comprobaciones deportivas automáticas (hook `futsal-guard`)

`.claude/hooks/futsal-guard.mjs`, enlazado en `.claude/settings.json` (PostToolUse tras Edit/Write/MultiEdit), consolida las ocho comprobaciones propuestas (rules-guard, player-count, training-load, tactics-check, video-check, recovery-guard, content-check, calendar-check). No existía ningún mod mantenido que las cubriera.

- **RÁPIDO (automático):** según el archivo editado, ejecuta solo las pruebas de su categoría (`tests/unit/*`, incluida `deportivo-reglas.test.ts`). Un vídeo en `public/media` pasa por `check_media.py`. Tarda entre 7 y 25 s. Es silencioso si todo va bien o el archivo no es deportivo. Si algo falla, devuelve el motivo a Claude (exit 2). Nunca bloquea por tiempo agotado, entrada ilegible ni recursión.
- **COMPLETO (manual):** `node .claude/hooks/futsal-guard.mjs --completo`. Ejecuta este script de regresión y además la revisión multimedia.
- Prueba un archivo concreto sin editarlo: `node .claude/hooks/futsal-guard.mjs --archivo src/domain/escenas.ts`.

## Qué ejecuta y qué cubre

| Paso | Comando | Cubre |
|---|---|---|
| 1 | `npx tsc --noEmit` | Tipos |
| 2 | `npx eslint` | Estilo y errores |
| 3 | `npx vitest run` | Unitarias: participantes (6 casos obligatorios), biblioteca, escenas, plan, sesión, recuperación, almacenamiento, validación de sesiones, reglas deportivas, persistencia de la sesión en curso (cronómetro y borrador), service worker y copias de seguridad (formato, integridad, cifrado, combinación, restauración transaccional con reversión y datos ilegibles) |
| 4 | `npm run build` | Compilación, páginas estáticas y generación del service worker (`public/sw.js`). Las pruebas offline lo necesitan: no uses `npx next build` a secas |
| 5 | `npx playwright test` | Navegador en móvil y escritorio: flujo perfil → plan → sesión → persistencia, recuperación de la sesión en curso tras recargar, copias de seguridad (exportar, restaurar, cifrado, conflictos entre pestañas, fallos de escritura), calendario, estadísticas, cancha táctica, movimiento reducido, ajustes, accesibilidad axe (WCAG 2.2 AA) y desbordamiento horizontal |
| 6 | `npm audit --omit=dev`, `osv-scanner`, `semgrep`, `gitleaks` sobre `src`, `tests` y `docs` | Dependencias y código |

El script se detiene en el primer error crítico y siempre acaba con una tabla de resultados.

## Cómo informar

- Da **cada número que viste**: archivos de prueba, pruebas, segundos. No resumas «todo en verde» sin la cifra.
- Si un resultado no coincide con el esperado (por ejemplo menos pruebas que antes), **no lo des por bueno**: repítelo aislado y compara. Una ejecución anómala el 2026-11-17 dio 25 pruebas en 521 s por contención de CPU; la repetición dio 105 en 1,6 s. Anota las dos.
- Gitleaks marca claves que Next.js genera en `.next/`: son falsos positivos. Por eso se escanea solo `src`, `tests` y `docs`.
- Las pruebas de navegador usan la compilación de producción: ejecuta el build antes (el script lo hace).

## Cuándo añadir comprobaciones

Solo cuando falte cobertura real. Antes de añadir una, comprueba que no existe ya en `tests/unit` o `tests/e2e`.

## Límites

No sustituye pruebas en otros navegadores (solo se usa Chromium) ni en dispositivos reales, ni una revisión con lector de pantalla. No hace commits, push ni despliegues.

## Notas operativas (equipo con 6 GB de RAM)

- Ejecuta por tandas, nunca en paralelo: build, luego un archivo de E2E con `--workers=1`, y al final `node .claude/hooks/futsal-guard.mjs --completo` (que ya encadena todo en secuencia). Una ejecución en segundo plano con poca memoria libre puede ser detenida por el sistema: no es un fallo de la prueba; conserva los resultados parciales y repite la tanda.
- Antes de cualquier prueba pesada, comprueba la memoria libre. Con menos de ~1 GB, usa 1 worker.
- `osv-scanner` marca **GHSA-fc5q-39xc-vjpf** (ReDoS en `picomatch` ≤ 4.0.7, 2 altas, sin versión corregida; visto el 2026-11-17). Es una dependencia de desarrollo (ESLint, Vitest, Vite) y `npm audit --omit=dev` da 0. Es un fallo conocido y documentado: no se silencia ni se ignora; vuelve a mirarlo cuando salga una versión corregida de `picomatch`.
- Si una prueba antigua afirma un contrato que una fase deliberadamente cambió (como «la exportación no incluye la sesión en curso»), se actualiza explicando el cambio; nunca se salta.
