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
| Sin conexión | Con la app ya cargada, guardar el perfil funciona (datos locales). Navegar entre pantallas y recargar sin conexión **no** son fiables: `test.fixme` documentados |

`tests/e2e/app.spec.ts` añade axe (WCAG 2.2 AA) y movimiento reducido.

## 2. Perfilado a fondo (opcional)

El MCP `chrome-devtools` está definido en `.mcp.json` del proyecto (versión fijada, sin telemetría, perfil aislado y sin interfaz). Requiere que apruebes el servidor la primera vez que abras `claude` en este proyecto.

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
- **Sin conexión:** la app no es una PWA. Guardar datos funciona, pero navegar entre pantallas solo funciona si Next.js ya las había precargado (intermitente: pasó aislada y falló en la batería completa) y recargar falla. Ambas están como `test.fixme`. Añadir un service worker es una funcionalidad nueva y se decide aparte.

## Observaciones medidas el 2026-11-17

- A 1280 px el enlace «Futsal Vision» del lateral mide 31 px de alto: cumple WCAG 2.5.8 (24 px) pero no los 44 px táctiles. Relevante solo para tabletas en horizontal.
- Solo se ha probado en Chromium. No hay mediciones en dispositivos reales ni en Safari o Firefox.

## Límites

No sustituye pruebas en dispositivos reales. No modifica código ni configuración. Los umbrales (20 MB de heap, 44 px, 50 ms) son criterios de trabajo, no estándares: documenta cualquier cambio.
