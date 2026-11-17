---
name: futsal-visual-design
description: Diseño visual deportivo de Futsal Vision. Úsala al diseñar o revisar la cancha táctica, las fichas de jugadores, porteros y balón, marcadores, cronómetros, tablas de estadísticas, colores de equipos, arrastre táctil de fichas en un editor de jugadas o animaciones con movimiento reducido. Añade lo que no cubren las skills genéricas (ui-ux-pro-max, frontend-design, motion-design, accessibility-audit): color de equipos con daltonismo, cifras deportivas y sondas de calidad de movimiento. No la uses para la lógica táctica de una jugada (futsal-tactical-animation) ni para cargas de entrenamiento (futsal-training-science).
---

# Diseño visual deportivo de Futsal Vision

La fuente de verdad del sistema visual es `docs/DISENO.md` (tokens en `src/app/globals.css`). Esta skill no lo repite: añade criterios y una comprobación automática para lo específicamente deportivo.

## 1. Fichas y color de equipos

Comprobación (sin dependencias):

```
node .claude/skills/futsal-visual-design/scripts/contraste-fichas.mjs
```

Mide el contraste de cada ficha contra la pista (WCAG 1.4.11, 3:1 del relleno **o** del contorno). También mide la diferencia entre equipo, rival y portero en visión normal, protanopia, deuteranopia y tritanopia (ΔE76 ≥ 20). Sale con 1 si algo incumple. Si cambias un color en `Cancha.tsx`, actualiza la tabla `DIBUJO` del script.

Reglas:
- El color nunca es la única pista. Hoy el portero es cuadrado, el resto de jugadores redondos y los conos triangulares, y cada ficha lleva etiqueta. Mantén esa redundancia de forma y texto.
- Estado medido el 2026-11-17: todo supera el umbral. El portero (`#c63f14` sobre `#1b5faa`, 1,26:1) **solo** se distingue por su contorno blanco. No lo quites ni lo adelgaces por debajo de 0,12 m.
- Equipo propio = `peto` y rival = blanco. No introduzcas rojo y verde como pareja de equipos.

## 2. Cifras deportivas

- Marcadores, cronómetros, series, repeticiones y tablas usan `.cifra` (`font-variant-numeric: tabular-nums`). Así los números no bailan al cambiar.
- Cronómetros con `role="timer"` y sin `aria-live`: un lector de pantalla no debe anunciar cada segundo. El progreso («3 de 12 series») sí va con `aria-live="polite"`.
- Unidades siempre escritas («segundos», «min», «m»), nunca un número solo.

## 3. Arrastre de fichas (editor de jugadas futuro)

Todavía no existe un editor. Cuando se construya:
- Usa Pointer Events (`pointerdown/move/up` con `setPointerCapture`), no eventos de ratón y táctiles por separado. Usa `touch-action: none` solo en la ficha arrastrable, nunca en toda la cancha, porque bloquearía el desplazamiento de la página.
- Área táctil de 44 px como mínimo. La ficha mide 1,9 m en una cancha de 40 m: en un móvil de 360 px son unos 17 px. Añade un círculo invisible más grande para recibir el toque.
- Alternativa sin arrastre (WCAG 2.5.7): seleccionar la ficha y moverla con las flechas, o tocar el destino.
- Ajuste a la cuadrícula y límites de la cancha en el dominio (coordenadas en metros), no en la vista.
- Deshacer por gesto completo: un arrastre es un único paso.

## 4. Sondas de calidad de movimiento

Antes de dar por buena una animación de la cancha o de la interfaz, comprueba:

| Sonda | Qué debe pasar |
|---|---|
| Movimiento reducido | Con `prefers-reduced-motion` o el ajuste de la app, la jugada se recorre por pasos, sin interpolación |
| Interrupción | Pausar, cambiar de velocidad o de paso a mitad de una transición no deja fichas a medio camino ni saltos |
| Reanudación | Reanudar sigue desde el punto exacto (sin reiniciar ni duplicar el reloj) |
| Velocidad | 0,25×, 0,5× y 1× mantienen el orden de los pasos (ya lo comprueba `calidad-tactica.test.ts`) |
| Pestaña oculta | Al volver no hay una ráfaga de fotogramas acumulados |
| Teclado | Reproducir, pausar y avanzar paso a paso son botones alcanzables con Tab y con nombre accesible |
| Rendimiento | Animar solo `transform`/atributos de posición; sin recalcular la cancha entera en cada fotograma |

Las tres primeras y la de rendimiento se prueban en el navegador (`tests/e2e`). La de velocidad ya está cubierta por las unitarias.

## Límites

- No sustituye una revisión con personas daltónicas ni con lector de pantalla.
- La simulación de daltonismo es una aproximación (Machado et al., 2009, severidad completa).
- No decide si una jugada es tácticamente correcta.

Fuentes de ideas (estudiadas, sin copiar código): sondas de interrupción y movimiento reducido de `frankxai/awesome-motion-design-agent-skills` (CC0-1.0). Patrones de pizarras tácticas en `docs/REFERENCIAS-TACTICAS.md`.
