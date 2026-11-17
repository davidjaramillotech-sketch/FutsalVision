# Sistema visual: «el pabellón»

La app se parece al lugar donde se juega: la pared clara de un polideportivo, el azul de la pista, el amarillo de un peto y el naranja del portero. El elemento protagonista es la propia cancha; lo demás se mantiene sobrio.

## Color

Los tokens están en `src/app/globals.css` (`@theme`) y se usan como clases de Tailwind (`bg-pista`, `text-grada`…).

| Token | Valor | Uso |
|---|---|---|
| `pared` | `#edf1f5` | Fondo de la app |
| `linea` | `#ffffff` | Paneles y controles |
| `grada` | `#0f2540` | Texto principal |
| `grada-suave` | `#4a5d78` | Texto secundario |
| `pista` / `pista-oscura` | `#1b5faa` / `#144a86` | Color principal, navegación, cancha |
| `pista-clara` | `#d9e8f7` | Selección y estados activos |
| `peto` | `#ffc61a` | La acción principal de cada pantalla, y solo esa |
| `portero` | `#c63f14` | El portero en la cancha |
| `ok`, `alerta` | `#17794c`, `#b42318` | Sesión hecha, errores y acciones destructivas |
| `borde-control` | `#7a8ba3` | Borde de campos y botones (contraste 3:1 con el fondo) |

Los pares de texto y fondo se eligieron para cumplir contraste AA. La comprobación automática con axe (WCAG 2.2 AA) no encuentra infracciones en ninguna de las 11 pantallas, con datos y sin ellos.

## Tipografía

Una sola familia, Archivo, usando su eje de anchura:

- `.titular` y `.cifra`: anchura 68 % y peso 800, como el dorsal de una camiseta. Para títulos y números.
- Texto: anchura normal, 16 px, interlineado 1,5, líneas de 65 caracteres como máximo (`max-w-prose`).

Los títulos van en minúscula con mayúscula inicial. No se usan etiquetas en mayúsculas.

## Componentes (`src/components/ui.tsx`)

- `Boton` y `EnlaceBoton`: variantes `accion` (amarillo, una por pantalla), `primario`, `secundario`, `peligro` y `discreto`. Altura mínima de 44 px.
- `Campo` y `Grupo`: enlazan etiqueta, ayuda y error con el control.
- `Marca`: casilla o radio con aspecto de ficha.
- `Contador`: sumar y restar personas con botones grandes.
- `Aviso`, `EstadoVacio`, `Cargando`, `Confirmar` (diálogo nativo), `Panel`, `Seccion`, `Dato`, `Evidencia`.
- `Cancha` y `ReproductorEscena`: vista superior en SVG. En móvil la cancha gira a vertical.

## Estados

Cada pantalla tiene estado de carga (esqueleto con texto para lectores de pantalla), vacío (qué falta y un botón para resolverlo) y error (qué ha pasado y cómo seguir). Hay página de error general y de ruta no encontrada.

## Accesibilidad

- Foco siempre visible: anillo amarillo con borde oscuro, legible sobre claro y sobre azul.
- Enlace «Saltar al contenido», regiones con nombre y un único `h1` por pantalla.
- En la cancha el color nunca es la única señal: cada ficha lleva su letra, hay leyenda y la jugada está descrita paso a paso en texto.
- La animación solo arranca al pulsar. Con «reducir el movimiento» (del sistema o de Ajustes) se recorre por pasos.
- Navegación: barra inferior de cinco pestañas en móvil y barra lateral en escritorio.
