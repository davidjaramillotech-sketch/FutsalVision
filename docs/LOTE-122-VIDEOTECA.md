# Lote 122: videoteca, derechos y ampliación

Fecha: 2026-12-16. Continúa el lote 121 (commits `45383fb` y `b79afe5`).

**No hubo push ni despliegue.** No se tocaron la IA propia, el selector de entrenadores, Mente y Flow, `AGENTS.md` ni `.agents/`, y no hubo llamadas a Gemini.

> **Corrección (lote 124).** De los vídeos contados aquí como «reproductor oficial integrado», **13 no se reproducían dentro de la app**: los 12 del programa «11+» del canal de FIFA (su titular bloquea la reproducción en otras aplicaciones) y uno de fintas bloqueado por la música (LatinAutor - UMPG). La comprobación con oEmbed no lo detectaba. Desde el lote 124 se comprueba cargando cada vídeo en el reproductor insertado; cifras vigentes en `docs/LOTE-124-AUDITORIA-VIDEOTECA.md`.

## Parte 1: revisión de los derechos de los vídeos de VTV

### Qué se comprobó

- **La ficha de Commons de los dos programas (07-11 y 14-11-2026):**
  - autor: Venezolana de Televisión;
  - origen: su canal oficial de YouTube (`@VTV-canal8`, vídeos `2BVBmx7tX8Q` y `AGKO9grz0-M`);
  - licencia: plantilla `PD-VenezuelaGov`.
- **El texto de la plantilla:** declara de dominio público la producción intelectual del sector público venezolano, «incluidas las empresas del Estado», por el art. 325 de la Ley Orgánica del Trabajo (2012), manteniendo el reconocimiento del autor. VTV es la televisión del Estado.
- **Los fotogramas de cada recorte.** Las imágenes de partido llevan el marcador y la marca de agua de la **Liga FUTVE Futsal**. No consta que esas imágenes las produjera VTV, y una búsqueda no aclaró quién produce la señal de la liga. La plantilla cubre lo que produce VTV, no lo que reemite de otros.

### Qué se cambió

| Recorte | Antes | Ahora |
|---|---|---|
| Pizarra del pívot en el 3-1 | Local | **Local**: grafismo propio del programa |
| Lámina del sistema 1-1-2-1 | Local | **Local**: grafismo propio, con la mosca de VTV |
| El pívot en la Liga FUTVE (montaje de partidos) | Local | **Reproductor oficial de YouTube** desde el canal de VTV, empezando en 20:27 |
| Gol ante defensores que se tiran | Local | **Reproductor oficial**, desde 23:31 |
| Portero: salida al 1 contra 1 | Local | **Reproductor oficial**, desde 20:49 |

Los tres MP4 de partido se han borrado de `public/media` y la relación con sus ejercicios se mantiene. Se presentan como **ejemplo táctico de partido**, no como demostración.

Si alguien ya los había guardado para verlos sin conexión, la copia sigue en la caché de su dispositivo, pero la app ya no la muestra.

## Parte 2: modelo de derechos y tipo de demostración

**Tres tipos de demostración**, cada uno con su texto en la tarjeta:
- **Demostración exacta.**
- **Demostración parcial:** trata el mismo gesto o idea.
- **Ejemplo táctico de partido:** nuevo tipo.

**Derechos de cada recurso** (`derechosDe`):

| Tipo | Descargar | Modificar | Redistribuir | Atribución |
|---|---|---|---|---|
| Dominio público | Sí | Sí | Sí | Sí (con reconocimiento del autor) |
| Creative Commons (solo CC BY y CC BY-SA) | Sí | Sí | Sí | Sí |
| Reproductor oficial | No | No | No | Sí |
| Solo enlace | No | No | No | Sí |

No existe la categoría «derechos desconocidos»: un recurso así no entra en la videoteca. Lo vigila `tests/unit/videos-derechos.test.ts`.

**Nuevos campos de la tarjeta:**
- tipo de demostración;
- minuto en que empieza, en los fragmentos de programas largos;
- «Ten en cuenta», con las limitaciones comprobadas;
- derechos.

**Inicio en un minuto concreto** (`inicioSegundos`): el reproductor oficial empieza en ese segundo (`&start=`) y el enlace a YouTube también (`&t=`).

## Parte 3: búsqueda de vídeo local (sin resultados válidos)

| Fuente | Qué se encontró | Decisión |
|---|---|---|
| Wikimedia Commons | Recorrido completo de `Category:Futsal`: 146 categorías y 3 vídeos que no son de «Código Futsal». La búsqueda de texto respondió «too busy». | — |
| Commons: Liga FUTVE Futsal femenina (2 partidos) | Llevan `PD-VenezuelaGov`, pero el autor es La Vinotinto Media, que no consta como sector público. | Descartados: la plantilla no está justificada |
| Commons: «Penalti a favor a Deportivo Lyon» | CC BY-SA 4.0, obra propia de quien lo subió. | Descartado: contraluz y jugadores diminutos, sin valor didáctico |
| Internet Archive, filtrado por licencia | 6 resultados: un videojuego, dos NC-ND o NC-SA, la final de 2007 con una marca de dominio público sin credibilidad y «Distrital Honra Futsal» (Radio Boa Nova, dominio público declarado). | Este último se descarta: partido juvenil grabado desde la grada a 320 × 240, sin valor didáctico y con menores |

**Conclusión:** no hay más vídeo de fútbol sala que se pueda alojar legalmente y que merezca la pena. La ampliación se hace con el reproductor oficial.

## Parte 4: 30 vídeos externos nuevos

**Búsquedas, por categoría:**
- sistemas 4-0, 3-1 y 2-2;
- cierre;
- pívot;
- bloqueos;
- defensa en zona e individual;
- portero-jugador;
- córner;
- saque de banda;
- tiro desde 10 metros;
- transiciones y repliegues;
- calentamiento.

**Verificación:**
- 52 candidatas no repetidas;
- las 52 tienen oEmbed 200 y se pueden insertar;
- de cada una se revisaron fotogramas del storyboard de YouTube (hasta 75 por vídeo), además de su descripción.

**Incorporados, 30:**

| Tema | Vídeos | Ejercicio o ficha |
|---|---|---|
| Sistema 4-0 | `Ave_8m6o8Is`, `Lfgt_NbUx6c` | `tac-rotacion-40`, `des-aislar-ala` |
| Sistema 3-1 | `JEek2i6GFPI`, `5w9gzmpdOeU` | `rot-31-pivot-llegada` |
| Sistema 2-2 | `xNSVJQE4G1I`, `NIudxW9-7mY`, `Hto2SeeYG9E` | `rot-22-sin-oposicion`, `jue-salida-presion` |
| Pívot | `g5ahmHIueJI`, `xJ_wVS5L51E`, `STds7mQWTLI` | `piv-espaldas-descarga`, `jue-pivot-apoyo` |
| Cierre | `P-V8bUHR6MY` | `tac-cobertura` (ficha «Cierre» de la guía) |
| Bloqueos | `hbGc3O0mSo0` | `jue-salida-tres-pases-bloqueo` |
| Defensa en zona e individual | `7tAQ0ik2yr4`, `owoDz7NIjmw`, `9YbywW-ycOI` | `def-bloque-medio-franjas`, `des-vaciar-y-entrar`, `jue-4v3-superioridad` |
| Portero-jugador | `n42Yzw36xes` | `jue-portero-jugador` |
| Córner | `jwNZrK_D83k`, `L06x0qKd-so` | `jue-corner-pantalla`, `por-segundo-palo-pase` |
| Saque de banda | `A5BW9TYab3o` | `jue-banda-pantalla` |
| Tiro desde 10 metros | `V-T8OCYhO0U`, `k3sM8e6g9TU`, `i6vwGPmdPoI` | Ficha de la guía «Desde la sexta falta» (`guias`, nuevo) |
| Transiciones | `6Wx4xgovdqI`, `V6AOEKb0Abo` | `jue-2v1-repliegue-dos-porterias`, `def-3v2-tercero-toca-poste` |
| Superioridad | `h0yDwPtKgIo` | `jue-4v3-superioridad` |
| Finalización | `rm_fbSfzNFI`, `NDUuh2i4eLw`, `p4wR_6cqw6g` | `tiro-segundo-palo`, `tac-1v1-porteros` |
| Calentamiento y posesión | `nl_DEVFYh-g`, `X28OoV4XF9A` | `fis-calentamiento-balon`, `tec-posesion-dos-toques` |

- **Análisis de partido**, marcados como «ejemplo táctico» y con sus limitaciones: `i6vwGPmdPoI`, `STds7mQWTLI` y `9YbywW-ycOI`.
- **Ejercicios que no tenían vídeo:** `fis-calentamiento-balon` y `tac-1v1-porteros`.
- **Fichas de la guía táctica que ganan vídeo**, porque la guía toma los vídeos de los ejercicios de cada ficha: sistemas 4-0, 3-1 y 2-2; posiciones pívot, cierre y portero-jugador; balón parado (córner, banda y sexta falta).

**Descartados, 22:**

| Motivo | Vídeos |
|---|---|
| Imagen de mala calidad | `Z5aXkcGav9o` (nocturno y oscuro), `Ggr8dowx0bc` (cámara en mano con niños), `-haOHxaB_OE` (pizarra a contraluz), `KzuXztAAAMs` (tablero borroso) y `-xKjQ4Ar9bI` (charla y grabación lejana) |
| Filmación con el móvil de una pantalla de televisión | `yWO3Tkxv8Ss`, `iKNNUSkbMKc`, `U0IPB3mEY6s` |
| Charla a cámara sin demostración | `WmgqyWEG4Vw`, `gAFlDgfLZSY`, `pmzRR5pak30`, `tj9qBVc0UoI` |
| Verticales o de menos de 15 segundos | `DrWXtXUD5Vw`, `37j_oVde25A`, `DBmT-dBnYiA`, `9QeGoAlz9TI` |
| Recopilación de retransmisiones ajenas sin comentario | `LMJlNOew04Q` |
| Repiten lo que ya cubre otro vídeo | `mlG1lh3Vx5Y`, `kixJ4n8xWAI`, `FlXPhwOdRtQ`, `GHU_SdwoyYs` |
| Sin storyboard: no se pudo revisar | `yuRzPu5fx70` |

**Total:** 187 vídeos en la videoteca.

## Parte 5: segunda ronda, 12 vídeos externos más

**Búsquedas:**
- presión alta y basculación;
- contraataque y 3 contra 2;
- faltas con barrera;
- saque del portero con la mano;
- técnica de tiro;
- defensa del segundo palo.

**Verificación:** 25 candidatas nuevas, todas con oEmbed 200 y que se pueden insertar, revisadas en su storyboard.

**Incorporados, 12:**

| Vídeo | Tema | Ejercicio o ficha |
|---|---|---|
| `yEHH3VwGtwA` | Presión alta, entrenamiento real | `def-presion-salida` |
| `BYpeRngHevM` | Salir de la presión, con pizarra | `jue-salida-presion` |
| `-9ggTfHSUzc` | 3 contra 2 y 2 contra 1 por tríos | `jue-transicion-oleadas` |
| `9KE6a_r1bLU` | Dos tareas de 3 contra 2 | `jue-3v2-finalizar` |
| `RaKeFtR94gY` | Tiro sin, con parcial y con oposición | `tiro-espacio-reducido` |
| `JoG6lDYAM14` | Córner: bloqueo y pasillo | `jue-corner-pantalla` |
| `MG6CpTML72I` | Tapar el medio o la banda | `def-temporizar-banda` |
| `ngKbXpKZ3VU` | Saque con la mano (fútbol 11; lo dice la ficha) | `por-saque-mano` |
| `F81MIbx3mvY` | Saque con la mano en futsal | `por-saque-mano` |
| `t_nBgbrbyAA` | Saque e intervención | `por-saque-segun-distancia` |
| `a4mvaQJsBx8` | Análisis de una falta ensayada | Ficha de la guía «Faltas con barrera» |
| `FaLrF30WB_M` | Colocar la barrera | Ficha de la guía «Faltas con barrera» |

`a4mvaQJsBx8` se presenta como ejemplo táctico.

**Descartados, 13:**

| Motivo | Vídeos |
|---|---|
| Fútbol 11 | `W-z_mXsx_bc` |
| Baloncesto | `UTq74TWNOlg`, `ukIX562cc5E` |
| Filmación de una pantalla de televisión | `SM1PTl_XTZw` |
| Recopilación de retransmisiones ajenas | `VQfuWhTkkoc` |
| Charla a cámara | `HGAc44a31WY` |
| Repiten otro ya incorporado | `-RNlEn9UbUg`, `facqwYxGXdE`, `ZRZ3rTbx-M0` |
| Descripción insuficiente para relacionarlo | `WRKxHzZ2Nzc` |
| Menos de 15 segundos | `BDn54E-jZ7I`, `PhsQmqAKRYc`, `HoMcyJIpqKo` |

## Resumen del lote 122

| | Antes del lote | Ahora |
|---|---|---|
| Vídeos en la videoteca | 157 | **199** |
| Locales (se ven sin conexión si se guardan) | 7 | **4** (3 retirados por derechos) |
| Reproductor oficial integrado | 121 | **166** |
| Solo enlace (FIFA Training Centre, The FA, TikTok) | 29 | 29 |
| Ejercicios con vídeo | 158 de 186 | **161 de 186** |
| Lecciones con vídeo | 39 de 40 | 39 de 40 |

- **Lección sin vídeo:** «Gestionar el final», que es de reglamento y no lleva vídeo a propósito. Igualmente se le puede añadir un vídeo propio.
- **Vídeos nuevos:** 45 externos (42 de otros autores y 3 fragmentos de VTV), ningún local.
- **Tipo de demostración:**
  - 7 son ejemplos tácticos de partido;
  - ninguno está marcado como demostración exacta, porque nadie ha visto los vídeos enteros comparándolos con la ficha.

### Importación de vídeos propios

Hecha en el lote 121 y probada en este. Las pruebas cubren:
- MP4 y WebM;
- el límite de 200 MB;
- el espacio disponible;
- los duplicados, con confirmación;
- la confirmación de derechos;
- la persistencia tras recargar;
- la reproducción sin conexión;
- el volumen, con un vídeo con sonido;
- el borrado con confirmación;
- la accesibilidad con axe.

Privacidad: el archivo se queda en la caché del dispositivo. No se sube a ningún sitio ni va en las copias de seguridad.

### Pruebas del lote 122

| Prueba | Resultado |
|---|---|
| Unitarias | 3384 pasan + 1 pendiente (101 archivos) |
| `tsc` | Limpio |
| ESLint, en los archivos tocados | Limpio |
| Build | Correcto |

**E2E**, con el proyecto indicado y 1 worker:

| Archivo | Proyecto | Resultado |
|---|---|---|
| `videoteca` | móvil y escritorio | 7 + 7 pasan |
| `videos` | móvil y escritorio | 4 + 4 pasan |
| `guia-tactica` | móvil y escritorio | 5 + 5 pasan, con la prueba nueva de la ficha de 10 metros |
| `lecciones` | móvil y escritorio | 5 + 5 pasan |
| `videos-propios` | móvil y escritorio | 2 + 2 pasan |
| `reproductor-local` | móvil y escritorio | 3 + 3 pasan |
| `offline` | móvil | 13 pasan |
| `offline-aprendizaje` | móvil | 3 pasan |
| `responsive` | móvil | 7 pasan |

**Revisión visual** con capturas: tarjeta de una ficha en móvil, videoteca filtrada en móvil y ficha de ejercicio en escritorio.

Registros en `registros-validacion/l122-*`.

### Pendiente y punto de continuación

- **Miniaturas:** las tarjetas de YouTube no muestran miniatura hasta que se pulsa «Ver el vídeo». Es deliberado, desde el lote 91: abrir una ficha no avisa a YouTube. Mostrarlas exigiría pedir imágenes a YouTube en cada visita o guardarlas en la app, y las miniaturas también tienen derechos de autor.
- **Filtro por tipo de demostración:** la videoteca aún no lo tiene; el tipo se ve en cada tarjeta.
- **Instagram:** sin verificar; su oEmbed exige una clave de Meta.
- **Más búsquedas por hacer:**
  - técnica individual (control orientado, conducción, protección, regate);
  - ala derecha e izquierda;
  - defensa del pívot, del 4-0 y del 2-2;
  - saque de centro;
  - análisis de selecciones nacionales;
  - preparación física específica.
- **Cómo seguir:**
  - las candidatas se verifican con `verif.py` (oEmbed y página) y se revisan con `sb.py` (storyboard), dos scripts del scratchpad de la sesión que habría que recrear;
  - se añaden a la lista `lote122` de `videos.ts`, a la clasificación de `videoteca.ts` y al conjunto `LOTE_122` de `videoteca.test.ts`;
  - después se regeneran los informes con `REGENERAR_INFORME=1`.
