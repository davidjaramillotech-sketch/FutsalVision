# Paletas de color de Futsal Vision

> Fase de color (2026-11-19). Cinco temas dentro de la app para compararlos con la interfaz real: **Arena** (la actual, azul noche y lima) y las cuatro nuevas **Elite**, **Pro**, **Academy** y **Premium**. Todavía no hay una elegida: el tema por defecto sigue siendo Arena.

## Cómo verlas en local

```
npm run revisar:paleta        # compila y sirve en http://localhost:3100
npm run revisar:paleta:dev    # modo desarrollo en http://localhost:3100
```

- Aparece un botón **«Paleta»** abajo a la derecha (en móvil, sobre la barra de pestañas) con las cinco opciones.
- También se abre una paleta directamente con `http://localhost:3100/?tema=elite` (`pro`, `academy`, `premium` o `arena`); el navegador la recuerda.
- El selector **solo existe en esas compilaciones** (`NEXT_PUBLIC_REVISION_TEMA=1`, que el script pone solo para su proceso). Un `npm run build` normal no lo incluye y la app usa Arena.
- La preferencia se guarda en su propia clave (`fv-revision-tema`), fuera de los datos de la persona: no entra en las copias de seguridad ni se borra con «Borrar todos mis datos».
- Capturas de cada pantalla y tema (móvil 390 px y escritorio 1280 px): `docs/propuestas-visuales/capturas/color-<tema>-<pantalla>-<movil|escritorio>.png`. No se versionan; se regeneran con Playwright.

## Qué es común a todas

- **Las fichas de la cancha no cambian**: equipo propio amarillo peto, rival blanco y portero cuadrado naranja con borde blanco. Solo cambian la superficie y el marco de la cancha. Las fichas siguen distinguiéndose en visión normal, protanopia, deuteranopia y tritanopia.
- **Accesibilidad medida, no supuesta**: `npm run contraste:temas` (texto 4,5:1; bordes, relleno de selección y foco 3:1; fichas sobre la cancha 3:1) y axe WCAG 2.2 AA en 8 pantallas × 2 tamaños × 5 temas: 0 infracciones y ningún desbordamiento horizontal.
- **Mismo ambiente deportivo en cualquier color**: cabecera de pista (línea media y círculo central) en Academia, Cancha y Conceptos, marcador oscuro de duración en Inicio y de dosis en la ficha, y fichas de aprendizaje con cabecera de equipación.
- **El color nunca va solo**: los textos de las leyendas hablan de formas («círculo vacío», «punto relleno»), no de colores.

## Las cuatro direcciones

### Futsal Elite: verde cancha profundo, blanco cálido y plata
Fondo `#0a2118`, tarjetas `#0f2d1e`, texto `#f4efe4`, acento esmeralda suave `#8fe3b3`, botón principal blanco cálido `#f1e9d4`, cancha `#1c6b3c`.
- **Transmite:** seriedad y profesionalidad; el verde remite a la pista sin gritar.
- **Ventajas:** la cancha verde es la más literal de las cuatro; el botón crema es discreto y elegante; mucha coherencia entre pantallas.
- **Desventajas:** es oscuro (se lee peor al sol que una versión clara); casi todo es verde, así que la jerarquía depende más del tamaño y del peso que del color.

### Futsal Pro: grafito, gris acero y naranja deportivo
Fondo `#14171b`, tarjetas `#1f242b`, texto `#f5f6f8`, acento y botón naranja `#ff7a1a`, selección acero `#4b76b7`, cancha `#36475d`.
- **Transmite:** rendimiento y energía; parece una app de análisis deportivo.
- **Ventajas:** la acción principal salta a la vista al instante; el contraste entre naranja y grafito es muy alto; la cancha en gris pizarra recuerda a una pizarra táctica.
- **Desventajas:** es la más «intensa» de las cuatro (si lo que molestaba era la agresividad, esta es la que más se acerca); oscura, con la misma pega para el sol; el naranja de acción convive con el naranja del portero (se distinguen por forma y texto).

### Futsal Academy: claro hueso, verde cancha y carbón
Fondo `#f5f3ec`, tarjetas blancas, texto carbón `#1f2427`, verde principal `#1f6b43`, paneles oscuros `#134d31` con cifras en amarillo suave, cancha `#2a7a4b`.
- **Transmite:** academia, claridad y lectura cómoda; el verde de la cancha da la identidad y el carbón, la seriedad.
- **Ventajas:** única variante clara, así que se lee bien al sol y en exterior; la mejor para leer Conceptos o una ficha larga; los paneles verdes oscuros (cabeceras de pista, marcadores) mantienen el aire deportivo sin que toda la pantalla sea oscura; el foco es carbón con separador blanco y se ve en cualquier fondo.
- **Desventajas:** menos «dramática» que las oscuras; con muchas tarjetas blancas sobre el hueso, la pantalla puede verse algo plana si no hay paneles de pista; en un gimnasio con poca luz deslumbra más.

### Futsal Premium: azul pizarra, arena y blanco cálido
Fondo `#18212b`, tarjetas `#212c38`, texto `#f7f3ea`, acento y botón arena `#e6d5b0`, selección pizarra `#5377ab`, cancha `#4a6480`.
- **Transmite:** elegancia y sobriedad; una marca de gama alta.
- **Ventajas:** es la más tranquila y la menos agresiva; la arena sobre el azul pizarra es muy legible y distinguida.
- **Desventajas:** es la que menos recuerda al fútbol sala (podría ser una app de banca o de relojes); poca energía para una app de entrenamiento; oscura.

## Recomendación

**Elegiría Futsal Academy como paleta principal** y **combinaría con Elite como modo oscuro**.

- Resuelven lo que pediste: la combinación azul oscuro + lima/amarillo era agresiva y poco profesional, y Academy es la más calmada y legible, con el verde de la pista como identidad.
- **Comparten el verde**: la misma identidad en claro (Academy, para el día y el exterior) y en oscuro (Elite, para la noche o el pabellón), en vez de dos apps distintas.
- Resuelve de paso el riesgo que arrastramos con el tema oscuro: leer la app al sol.
- Pro es la alternativa si prefieres energía y contraste; Premium, si prefieres sobriedad por encima de todo, pero es la que menos «huele» a fútbol sala.

Lo que faltaría para dejarlo cerrado (no se ha hecho: esta fase es solo para elegir): que el modo claro/oscuro siga al sistema (`prefers-color-scheme`) y un ajuste para cambiarlo a mano, y retirar el selector temporal.

## Detalles técnicos

Los temas viven en `src/app/globals.css` (un bloque `[data-tema="…"]` por tema) y solo redefinen tokens semánticos; ver `docs/DISENO.md` para la lista de tokens. `src/lib/temas.ts` contiene la lista de temas y el script que aplica `?tema=` antes de pintar (solo en compilaciones de revisión). `scripts/contraste-temas.mjs` lee los valores de `globals.css` y comprueba el contraste de cada tema, y `tests/unit/temas.test.ts` lo ejecuta con el resto de las pruebas.
