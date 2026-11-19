# Sistema visual: «Futsal Arena» (rediseño 2026-11)

Noche de partido en el pabellón: fondo azul profundo, superficies de pista, líneas blancas de cancha como estructura, **lima** para la acción principal y los enlaces, **amarillo peto** para el equipo propio y **naranja** para el portero. De Performance Pro toma la claridad: cifras grandes en marcadores, sesiones como lista numerada y jerarquía de información. Sustituye al sistema anterior «el pabellón» (claro), que queda como variante clara preparada.

Principio: muchas funciones por dentro, máxima sencillez por fuera. Una sola acción principal (lima) por pantalla.

## Color

Tokens en `src/app/globals.css` (`@theme`), usados como clases de Tailwind (`bg-linea`, `text-grada`…). Los nombres son **semánticos**, así que la variante clara solo cambia valores.

| Token | Oscuro (activo) | Uso |
|---|---|---|
| `pared` | `#0b1f38` | Fondo de la app |
| `linea` | `#132a4b` | Paneles, tarjetas y controles |
| `grada` / `grada-suave` | `#eef3f9` / `#b3c5da` | Texto principal y secundario |
| `pista` | `#3274c9` | Selección (chips, pasos), bordes de estado. Texto blanco encima |
| `pista-oscura` | `#0e3460` | Superficie de pista (marcadores, cancha) |
| `pista-clara` | `#1c4573` | Fila o paso seleccionado |
| `accion` / `sobre-accion` | `#b6f05c` / `#0b1f38` | La acción principal de cada pantalla, y solo esa; pestaña activa |
| `enlace` | `#b6f05c` | Enlaces, cifras destacadas y anillo de foco |
| `peto` | `#ffc61a` | Equipo propio en la cancha, fichas numeradas, grupo «Con balón» |
| `portero` | `#c63f14` | Portero (cuadrado), grupo «Específico» |
| `borde` / `borde-control` | `#2c4b73` / `#7d97b8` | Bordes decorativos / de controles (3:1) |
| `ok`, `alerta`, `alerta-fuerte` | `#17794c`, `#ff9a8f`, `#b42318` | Hecho; texto de error; fondo de error con texto blanco |
| `destaque` | `#b6f05c` | Cifras y acentos sobre paneles **siempre oscuros** (`pista-oscura`, `noche`) |
| `marca` | `#ffc61a` | Rótulo «Vision» de la marca |
| `aviso` | `#ffc61a` | Texto de aviso («Pocos ejercicios todavía») |
| `seleccion` / `sobre-seleccion` | `#ffffff` / `#0b1f38` | Chip, paso o barra seleccionados y su texto |
| `trazo` | `#ffffff` | Líneas fuertes: divisores de sección, marcos, borde de la navegación |
| `barra` | `#071629` | Fondo de la navegación y del campo de búsqueda |
| `foco` / `foco-gap` | `#b6f05c` / `#071629` | Anillo de foco de dos tonos, legible sobre cualquier fondo |
| `sobre-peto` | `#0b1f38` | Número sobre la ficha amarilla |
| `cancha` / `cancha-marco` | `#1b5faa` / `#144a86` | Superficie y marco de la cancha dibujada (las fichas no cambian) |
| `blanco`, `noche` | `#ffffff`, `#071629` | `blanco` fijo; `noche` = panel siempre oscuro, cambia con el tema |

Contraste comprobado con un script (WCAG AA): texto ≥ 4,5:1 y bordes de control ≥ 3:1 en todas las parejas usadas. axe (WCAG 2.2 AA) en las pruebas de navegador.

## Temas de color (fase de color, 2026-11)

Cada tema es un bloque `[data-tema="…"]` de `globals.css` que solo cambia valores de token; el valor por defecto (sin atributo) es **Arena**. Hay cinco: **Arena** (azul noche y lima), **Elite** (verde cancha, blanco cálido y plata), **Pro** (grafito, acero y naranja), **Academy** (claro hueso y verde cancha) y **Premium** (azul pizarra y arena). Valores, ventajas y desventajas en `docs/PALETAS.md`.

- **Reglas que cumplen todos:** las fichas de la cancha no cambian (equipo propio amarillo peto, rival blanco, portero cuadrado naranja con borde blanco); solo cambian la superficie y el marco de la cancha. La forma y el texto acompañan siempre al color.
- **Contraste:** `npm run contraste:temas` lee los valores de `globals.css` y comprueba texto 4,5:1, bordes y relleno de selección 3:1, foco 3:1 y las fichas sobre la cancha, en los cinco temas (sale con 1 si algo incumple).
- **Revisar en local:** `npm run revisar:paleta` (o `…:dev`) compila con `NEXT_PUBLIC_REVISION_TEMA=1` y muestra un botón «Paleta» abajo a la derecha. También vale `http://localhost:3100/?tema=elite`. Sin esa variable (un `npm run build` normal) no hay selector ni se lee ninguna preferencia. La preferencia se guarda en su propia clave (`fv-revision-tema`), fuera de los datos de la persona, las copias de seguridad y «Borrar todos mis datos».
- **Cabecera de pista:** `Pagina cabecera="pista"` pone el mismo título y la misma entrada dentro de un panel de pista (Academia, Cancha y Conceptos). Las fichas de aprendizaje llevan una cabecera de equipación.

## Tipografía

- **Big Shoulders** (tamaño óptico de cartel, `opsz 72`, peso 800): `.titular` y `.cifra`, como los rótulos de un pabellón. Cifras tabulares.
- **Archivo**: texto, 16 px, interlineado 1,5, líneas de 65 caracteres como máximo.
- Ambas se sirven desde la propia app con `next/font` (sin peticiones a Google, también sin conexión).
- Títulos en minúscula con mayúscula inicial; sin etiquetas en mayúsculas.

## Código deportivo (siempre con forma y texto, nunca solo color)

- Fichas de la pizarra: **círculo amarillo** = con balón / equipo propio, **círculo blanco** = sin balón y en equipo / rival, **cuadrado naranja** = portero / específico (`.ficha-grupo`, `FichaGrupo`).
- Con quién se hace un ejercicio: fichas amarillas por persona y un cuadrado naranja si exige portero, más el texto «Solo», «En pareja» o «En grupo» (`FichasPersonas`, `Modalidad`).
- `.motivo-cancha`: línea media y círculo central tenues detrás de un panel. Decorativo, sin información.
- Títulos de sección con la línea blanca de la cancha debajo (`Seccion`).

## Navegación

- **Móvil:** cinco pestañas: Inicio · Academia · Entrenar · Progreso · Más. Academia queda marcada en Biblioteca, Cancha, Conceptos y Mente y Flow; Más, en Calendario, Perfil y Ajustes.
- **Escritorio:** barra lateral agrupada (Academia · Tu progreso · Tú) con todas las secciones.
- **«Más»** lista todas las secciones: nada queda escondido. Ninguna ruta se ha eliminado (`/entrenar/habilidad` y demás siguen igual).

## Componentes

- `src/components/ui.tsx`: `Boton`/`EnlaceBoton` (`accion` lima, una por pantalla; `primario` azul; `secundario`; `peligro`; `discreto`), `Pagina` (`ancho="amplio"` para rejillas), `Seccion`, `Panel`, `Aviso`, `EstadoVacio`, `Campo`, `Grupo`, `Marca`, `Contador`, `Dato`, `Evidencia`.
- `src/components/Deporte.tsx`: `TarjetaFundamento`, `TarjetaEjercicio`, `IconoFundamento`, `FichaGrupo`, `EtiquetaGrupo`, `FichasPersonas`, `Modalidad`, `ayudaVisual`.
- `src/components/Aprendizaje.tsx`: `FichaAprendizaje`, patrón para conceptos y futuras microlecciones (etiqueta, resumen, cuerpo, demostración, «para practicarlo», pie). No simula ningún tutor.
- `Cancha`, `Reproductor`, `ReproductorEscena`, `ReproductorDemo`: vista superior en SVG con colores propios (pista azul, líneas blancas); en móvil la cancha gira a vertical.

## Fundamentos

`src/domain/fundamentos.ts`: nueve fundamentos en tres grupos (Con balón: Control y dominio, Pase, Regate y conducción, Tiro al arco · Sin balón y en equipo: Defensa, Táctica, Juego real · Específico: Portero, Físico). Es una capa de presentación sobre los temas y áreas existentes: no cambia ids, categorías ni datos guardados. Rutas `/academia` y `/academia/[fundamento]`.

## Estados y accesibilidad

- Cada pantalla tiene estado de carga, vacío (qué falta y cómo resolverlo) y error.
- Foco siempre visible: anillo lima separado por un borde oscuro, legible sobre el fondo, sobre la pista y sobre la acción lima.
- «Saltar al contenido», regiones con nombre y un único `h1` por pantalla.
- La animación solo arranca al pulsar; con «reducir el movimiento» se recorre por pasos.
- Controles de al menos 44 px; en la sesión guiada, 56 px (64 px en modo cancha).
