---
name: futsal-mobile-performance
description: Revisa el rendimiento y el comportamiento móvil de Futsal Vision. Úsala al tocar la cancha SVG, las animaciones, el diseño responsive, la navegación móvil o el reproductor de vídeo, o cuando se pida medir rendimiento a 360, 390 y 1280 px, memoria, fluidez, movimiento reducido, carga diferida, objetivos táctiles o comportamiento sin conexión. Usa las pruebas de Playwright del proyecto y, si está aprobado, el MCP de Chrome DevTools. No modifica código.
---

# Rendimiento móvil

## 1. Comprobaciones automáticas (siempre)

```
npx next build
npx playwright test tests/e2e/responsive.spec.ts
```

Cubre, en `tests/e2e/responsive.spec.ts`:

| Comprobación | Detalle |
|---|---|
| Desbordamiento horizontal | 11 rutas a 360, 390 y 1280 px |
| Objetivos táctiles | Botones, enlaces de navegación y controles de al menos 44 px por debajo de 1024 px de ancho |
| Memoria | Tres reproducciones completas de la cancha en 360 px no añaden más de 20 MB de heap y no dan errores de consola |
| Copias de seguridad | Ajustes a 360, 390 y 1280 px: sin desbordamiento, sin infracciones axe en la pantalla, la vista previa y el diálogo de contraseña, y controles táctiles de 44 px (`tests/e2e/copias.spec.ts`) |
| Sin conexión | PWA con service worker (`public/sw.js`, generado por `npm run build`). Pruebas reales en `tests/e2e/offline.spec.ts` y `responsive.spec.ts`: primera visita, recarga y navegación sin red, página de respaldo, registros sin duplicar, actualización de versión y accesibilidad. Vacían la caché HTTP antes de cortar la red |

`tests/e2e/app.spec.ts` añade axe (WCAG 2.2 AA) y movimiento reducido.

## 2. Perfilado a fondo (opcional)

El MCP `chrome-devtools` está definido en `.mcp.json` del proyecto (versión fijada, sin telemetría, perfil aislado y sin interfaz). Está aprobado en `.claude/settings.local.json` (configuración local de cada equipo); en otro equipo hay que aprobarlo al abrir `claude` en este proyecto o con `/mcp`.

Con el build en marcha (`npx next start -p 3199`):

1. `emulate`: viewport 360×640, táctil, móvil; después CPU ralentizada ×4 y red «Slow 3G».
2. `navigate_page` a `/cancha`; pulsa Reproducir y graba con `performance_start_trace` / `performance_stop_trace`.
3. `performance_analyze_insight` sobre las mejores oportunidades. Busca tareas largas (más de 50 ms) durante la animación.
4. `list_console_messages` y `list_network_requests`: sin errores y sin peticiones inesperadas a terceros salvo la fuente de Google Fonts en el build.
5. `lighthouse_audit` en móvil para `/`, `/cancha` y `/entrenar`.
6. Repite con `prefers-reduced-motion` y confirma que no hay animación automática.

Al terminar, apaga el servidor de prueba y no dejes procesos abiertos.

## 3. Qué mirar

- **Cancha SVG:** la animación avanza con `requestAnimationFrame`; cada cuadro redibuja las fichas. Si aparecen tareas largas, valorar `will-change`, reducir el recorrido dibujado o pasar a Canvas. No cambiar sin una medición que lo justifique.
- **Reproductor de vídeo:** `preload="metadata"`, `playsInline` y carga diferida; hoy no hay vídeos.
- **Carga diferida:** las vistas pesadas (cancha) podrían cargarse con `next/dynamic` si el bundle inicial lo pide. Medir antes.
- **Movimiento reducido:** del sistema o de Ajustes; la jugada se recorre paso a paso.
- **Sin conexión:** la app es una PWA (service worker versionado por build, manifiesto e iconos). Detalle y limitaciones en `docs/ARQUITECTURA.md`, «Modo sin conexión». Si una prueba offline pasa sin que el service worker haga nada, vacía antes la caché HTTP (`Network.clearBrowserCache`): los estáticos con hash se sirven desde ella. Los vídeos no se cachean.

## Observaciones medidas el 2026-11-17

- A 1280 px el enlace «Futsal Vision» del lateral mide 31 px de alto: cumple WCAG 2.5.8 (24 px) pero no los 44 px táctiles. Relevante solo para tabletas en horizontal.
- Solo se ha probado en Chromium. No hay mediciones en dispositivos reales ni en Safari o Firefox.

## Límites

No sustituye pruebas en dispositivos reales. No modifica código ni configuración. Los umbrales (20 MB de heap, 44 px, 50 ms) son criterios de trabajo, no estándares: documenta cualquier cambio.
