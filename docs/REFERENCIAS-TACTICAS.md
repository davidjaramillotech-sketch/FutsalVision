# Referencias de pizarras tácticas (estudiadas el 2026-11-17)

Investigación de solo lectura, hecha con la API pública de GitHub y los archivos raw: no se clonó ni se instaló nada en el proyecto. **No se ha copiado código** en Futsal Vision. El simulador SVG propio se mantiene.

| Repositorio | Licencia | Último commit | Stack | Deporte | Decisión |
|---|---|---|---|---|---|
| [VistaoFootball/futsal-tactical-board](https://github.com/VistaoFootball/futsal-tactical-board) | Sin licencia (todos los derechos reservados) | 2022-12 | React 17, CRA, MUI, Firebase, SVG | Fútbol sala 40×20 | Estudiar ideas; no copiar |
| [Nimsalcade/mydrawtactics](https://github.com/Nimsalcade/mydrawtactics) | Ambigua: el README dice MIT, pero no hay archivo LICENSE | 2026-05 | HTML monolítico, Fabric.js (canvas) | Fútbol 11 | Descartado |
| [Jackalackalack/5v5-football-tactics-board](https://github.com/Jackalackalack/5v5-football-tactics-board) | MIT | 2026-08 | Un solo HTML, vanilla, gif.js por CDN | Fútbol 5 (no sala estricto) | Estudiar |
| [devShounak00/football-tactical-board](https://github.com/devShounak00/football-tactical-board) | Sin licencia | 2026-08 | Vite, React 19, Zustand+immer, Supabase, SVG | Fútbol 11 | Estudiar ideas; no copiar |
| [PabloCorso/tactical-board](https://github.com/PabloCorso/tactical-board) | MIT | 2026-07 (npm 0.1.37) | Librería React 19, canvas, Zustand | Fútbol genérico | Estudiar |
| [isaacboque/pivotiq](https://github.com/isaacboque/pivotiq) | Inconsistente: MIT solo en pyproject.toml, sin archivo LICENSE | 2026-11 | Python, YOLO, OpenCV | Fútbol sala, análisis de vídeo | Descartado: no es una pizarra |

Riesgos vistos:
- Claves públicas de Firebase y Supabase en el código (públicas por diseño, pero de proyectos ajenos).
- Workers descargados de un CDN en tiempo de ejecución (gif.js).
- `innerHTML` con datos sin revisar.
- Proyectos de un solo autor y con poca actividad.

No se encontraron `postinstall`, `eval` ni tokens privados.

## Ideas para el simulador (reimplementar, no copiar)

1. **Reloj de reproducción:** interpolación con *ease-in-out*, con el tiempo de transición separado del tiempo de pausa entre pasos. La velocidad (0,25/0,5/1×) y el paso a paso usan ese mismo reloj. Hoy ya existen velocidad y pasos; la mejora es el *easing* y la pausa explícita.
2. **Trayectoria del balón como curva:** curvas Bézier propias del balón, separadas de las de los jugadores, para pases con efecto o centros. Las coordenadas siguen en metros.
3. **Anotaciones temporales:** notas que aparecen y desaparecen en un instante concreto de la jugada (ampliación natural de `Paso`).
4. **Marcaje y superioridades:** una capa opcional que une a cada defensor con su par y resalta los carriles libres. Se adapta a situaciones de sala como 4 contra 3 con porteros.
5. **Esquema versionado de escena:** `version` en `Escena` y migraciones, igual que `DatosApp` y el borrador de sesión.
6. **Editor:** un único almacén con una sola vía de mutación y deshacer por gesto. Requisitos de arrastre en la skill `futsal-visual-design`.
7. **Exportación:** SVG vectorial y PNG de la cancha. Para vídeo, MediaRecorder en el navegador o FFmpeg, ya instalado. Nunca un worker remoto.
8. **Geometría de la pista:** los puntos de referencia canónicos de una pista de sala (área, punto de penalti a 6 m, doble penalti a 10 m) sirven para validar escenas.

Solo PabloCorso/tactical-board y Jackalackalack/5v5-football-tactics-board permitirían reutilizar código (MIT, con atribución). Aun así, ninguno justifica integrarlo: uno usa canvas y no tiene animación; el otro es un HTML monolítico.
