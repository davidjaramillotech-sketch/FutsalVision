# Lote 124: auditoría de reproducción, sustitución de vídeos bloqueados y descargas fiables

Fecha: 2026-12-16. Rama `main`. Commit anterior: `fc972bc`.

**No hubo push ni despliegue.** No se tocaron Mente y Flow, `AGENTS.md`, `.agents/`, la IA propia, el selector de entrenadores ni Gemini. Los cambios pendientes de otros (Mente, audio, `.gitignore`, `AGENTS.md`) siguen fuera del commit.

## 1. La causa del error «Video no disponible»

El vídeo `oN15EId6A3U`, como todos los del programa «11+» del canal de FIFA, existe, tiene oEmbed 200 y su página dice que se puede insertar. Pero al cargarlo en el reproductor insertado desde la app aparece:

> «Video no disponible. Este video tiene contenido de FIFA, quien bloqueó su reproducción en este sitio web o en esta aplicación.»

Las comprobaciones anteriores (oEmbed y `playableInEmbed`) no ven este bloqueo, que el titular aplica por derechos de contenido. **Solución de raíz:** comprobar cada vídeo cargándolo de verdad en el reproductor insertado desde la propia app, con `scripts/video/comprobar-insercion.mjs`, y tratar los bloqueados como lo que son.

Hubo una consulta directa al servicio interno del reproductor de YouTube, pero quedó bloqueada en esta sesión. La comprobación con el reproductor real reproduce exactamente lo que ve la persona.

## 2. Inventario

| Tipo | Cantidad | Estado |
|---|---|---|
| Vídeos de YouTube insertados, antes del lote | 166 | Comprobados uno a uno en el reproductor insertado |
| — que se reproducen | 153 | Un falso positivo del detector se volvió a comprobar y se reproduce |
| — bloqueados por FIFA | 12 | Todo el «11+» |
| — bloqueados por música (LatinAutor - UMPG) | 1 | `u5-HcEuaQIw`, fintas |
| — eliminados, privados o que piden iniciar sesión | 0 | — |
| Enlaces a FIFA Training Centre, The FA y TikTok | 29 | Nunca se reprodujeron en la app: se abren en su web |
| Locales | 4 | CC BY 3.0 (Real Madrid) o dominio público (pizarras de VTV); se reproducen y se pueden guardar |
| Vídeos propios | Los que importe la persona | En el dispositivo, también sin conexión |

**Los 12 bloqueados por FIFA:** `ijlZzNkgUSA`, `MY-IC4ptlhU`, `mFpOPRUohgA`, `1FTBApO6WWI`, `gf-XEapqXPU`, `U4qn6CHzZ2Q`, `rfZ-i7erbaY`, `oN15EId6A3U`, `V76W_0EaKcg`, `rPugh9vf9Hg`, `-qLxW9S1CoM` y `q_4OC5tUCro`.

**Qué se hace con los bloqueados:** conservan su id y sus relaciones, pero pasan a enlace (`BLOQUEOS_INSERCION` en `videos.ts`).
- La tarjeta dice: «Reproducción no disponible en la app: su titular la bloquea. Se abre en YouTube», con el motivo comprobado.
- No ofrece «Ver el vídeo».
- Va detrás de las alternativas en fichas y lecciones.

**Aviso nuevo:** bajo cualquier reproductor de YouTube, por si un titular bloquea un vídeo más adelante: «Si el reproductor muestra un error (por ejemplo, que su titular lo bloquea), ábrelo en YouTube con el enlace de abajo».

## 3. Sustituciones

**Las 17 alternativas:**
- se reproducen en el reproductor insertado (comprobado igual que el resto);
- se revisaron en su storyboard;
- todas son «demostración parcial»: ninguna se presenta como exacta.

**Las del «11+».** Se usa una demostración completa del programa grabada por The Jackson Clinics (fisioterapia) con dos deportistas (`eMpu5GQbF58`). Es una grabación suya, no una copia del vídeo de FIFA. Cada ejercicio entra como fragmento que empieza en su minuto, localizado en el storyboard:

| Ejercicio | Antes (bloqueado) | Ahora |
|---|---|---|
| `fis-movilidad-cadera-tobillo` | `rPugh9vf9Hg` | The Jackson Clinics desde 0:30 (abrir y cerrar la cadera) |
| `vel-frenada-controlada` | `-qLxW9S1CoM` | The Jackson Clinics desde 2:15 (apoyo y cambio de dirección) y ejercicios de frenada de jfreeperformance (`YiBqolSvDQg`) |
| `fis-core-planchas` | `gf-XEapqXPU`, `U4qn6CHzZ2Q` | The Jackson Clinics desde 2:30 (plancha frontal y lateral, tres niveles) |
| `fis-prevencion-nordico` | `rfZ-i7erbaY` | The Jackson Clinics desde 3:45 y el fisioterapeuta de Mangiarelli Rehabilitation (`Yb6yPPLXMM8`) |
| `fis-equilibrio-unipodal` | `oN15EId6A3U` | The Jackson Clinics desde 4:35 (a una pierna sujetando el balón) |
| `fis-equilibrio-devolver-pases` | `q_4OC5tUCro` | The Jackson Clinics desde 4:45 (lanzando el balón a un compañero) |
| `fis-prevencion-aterrizajes` | `MY-IC4ptlhU`, `mFpOPRUohgA` | The Jackson Clinics desde 5:30 y BSR Physical Therapy (`AzZLYpEc93E`) |
| `fis-pliometria-laterales` | `V76W_0EaKcg` | The Jackson Clinics desde 5:40 y RC Performance (`glnA5hh4EXs`) |
| `fis-potencia-saltos-horizontales` | `1FTBApO6WWI` | The Jackson Clinics desde 5:50 (saltos en cruz) |
| `fue-sentadilla-bulgara` | `ijlZzNkgUSA` | Squat University (`-4LVK1crLSw`) |

**Las de fintas y calentamiento:**
- **Fintas** (`hab-fintas-cono`, antes `u5-HcEuaQIw`): fintas paso a paso en pista de fútbol sala (Delantero09, `Ae82sBA6JGo`) y regate entre conos en pista cubierta (Futsal Training, `Syvr7sWm3rU`).
- **Además**, para `fis-calentamiento-neuromuscular`: calentamiento de prevención de lesiones en pista de fútbol sala con Álex Constantino, del FC Barcelona (Egarsat Mutua, `FX-PGQSDNP8`).

**Ningún vídeo bloqueado queda sin alternativa:** cada ejercicio afectado tiene al menos una que se reproduce en la app. Lo vigila `videos-derechos.test.ts`.

**Limitación honesta:** casi todas las alternativas del «11+» son en césped o en gimnasio, no en pista de fútbol sala; la ficha lo dice. Es el material de prevención disponible que se puede insertar.

**Candidatos descartados:**
- Copias del vídeo de FIFA subidas por terceros, por ser de procedencia dudosa.
- `X5YyunLZzBc` (E3 Rehab) y `nYNutt5_nFE` (NSCAC): repiten lo que ya cubre la demostración elegida.
- `jYD-LgQ_7WA`: 10 segundos.
- `kLHJstJvcUE`: 14 minutos de calentamiento general.

## 4. Vídeo sin conexión: fuentes investigadas

| Fuente | Resultado |
|---|---|
| Pexels, Pixabay y Vimeo | Su web responde 403 al acceso automático y la API de Vimeo pide autenticación (401). No se ha intentado sortear. Su revisión queda en manos de la persona: si encuentra un vídeo de fútbol sala con licencia compatible, se comprueba y se aloja. |
| Wikimedia Commons | Categorías ya recorridas (146) y búsqueda de texto otra vez «too busy». Nada nuevo. |
| Internet Archive | `title:(futsal)` da 113 resultados; con licencia, solo un videojuego, un partido juvenil sin valor y una retransmisión de credibilidad dudosa. «fútbol sala» da contenido NC-ND o ND (no se puede recortar). «indoor soccer» CC: ND, NC o no es futsal. Nada válido. |
| DVIDS (ejército de EE. UU., dominio público) | Un único vídeo de fútbol sala: imágenes de recurso de un amistoso en Okinawa, sin valor didáctico según su ficha. |
| YouTube, TikTok e Instagram | Sus condiciones no permiten descargar. No cuentan como vídeo sin conexión. |

**Resultado:**
- Vídeos que se pueden ver sin conexión: los **4 alojados por la app** más los **propios**.
- No se ha encontrado ningún vídeo nuevo descargable legalmente.
- **Qué falta para tener más:** permiso expreso de entrenadores o federaciones para alojar sus vídeos, o vídeos con licencia libre en plataformas que la consulta automática no puede revisar.

## 5. Descargas: el sistema existente, completado

No hay infraestructura nueva: se amplía la del lote 120 (`guardarVideo`, Cache Storage `futsal-medios-v1`, SHA-256, Range y Blob).

| Paso | Cómo funciona |
|---|---|
| Ver si se puede guardar | Etiqueta de disponibilidad en cada tarjeta |
| Descargar | Solo cuando la persona pulsa |
| Progreso | «Guardando… n %» |
| **Cancelar** (nuevo) | «Cancelar la descarga» interrumpe la descarga (`AbortController`) y no queda nada guardado; mensaje «Descarga cancelada» |
| **Reintentar** (nuevo) | Si la descarga falla, el botón pasa a «Reintentar la descarga» |
| Comprobar | Tamaño y huella SHA-256 antes de guardar; mensaje «Guardado y comprobado» |
| Ver sin Internet | Desde la copia guardada |
| Eliminar | «Quitar del dispositivo» |

**Espacio:** se comprueba antes de guardar, nunca hay descargas automáticas y una descarga cortada o corrupta no deja nada guardado.

## 6. Cifras actuales (todo integrado)

| | Antes del lote (lote 123) | Ahora |
|---|---|---|
| Vídeos | 199 | **216** |
| Se reproducen en la app con conexión (reproductor insertado) | 166 declarados; 153 reales | **170**, todos comprobados |
| Solo enlace a su web | 29 | **42** (29 + 13 bloqueados) |
| Locales, que se pueden ver sin conexión una vez guardados | 4 | 4 |
| Ejercicios con algún vídeo | 161 de 186 | 161 de 186 |
| Ejercicios con un vídeo que se reproduce en la app | — | **132 de 186** (el resto solo tiene enlaces) |
| Lecciones con un vídeo que se reproduce en la app | — | 39 de 40 |

La lección que falta es «Gestionar el final», que es de reglamento y no lleva vídeo a propósito.

> **Aclaración (lote 125).** Las categorías de esta tabla son **excluyentes**: 216 = 170 insertados + 42 enlaces + 4 locales. Los 4 locales no están dentro de los 170. Con Internet también se ven en la app, así que lo reproducible dentro de la app era 174.

## 7. Pruebas

| Prueba | Resultado |
|---|---|
| Unitarias | 3386 pasan + 1 pendiente (101 archivos) |
| Unitarias nuevas | Los bloqueados son enlace con motivo y sin reproductor; cada ejercicio afectado tiene una alternativa que se reproduce; la disponibilidad «no insertable» |
| `tsc` | Limpio |
| ESLint, en los archivos tocados | Limpio |
| Build | Correcto |

**E2E**, una a una con 1 worker:

| Archivo | Proyecto | Qué cubre | Resultado |
|---|---|---|---|
| `descargas` (nuevo) | móvil y escritorio | Descargar con progreso, cancelar (no queda nada), fallo de red (no queda nada y se ofrece reintentar), reintento con «Guardado y comprobado» y borrar. A 390 px, los controles caben, miden al menos 40 px de alto y no hay desbordamiento. El vídeo bloqueado no ofrece reproductor, dice que es por FIFA, enlaza a YouTube y su alternativa va primero | 3 + 3 pasan |
| `videoteca-sin-conexion-real` | móvil y escritorio | **Prueba real**, detallada abajo | Pasa |
| `videoteca` | móvil y escritorio | | 7 + 7 pasan |
| `videos` | móvil y escritorio | Ajustada a la ficha con alternativas | 4 + 4 pasan |
| `reproductor-local` | móvil y escritorio | Incluye peticiones por partes (Range) | 3 + 3 pasan |
| `videos-propios` | móvil y escritorio | | 2 + 2 pasan |
| `lecciones` | móvil y escritorio | | 5 + 5 pasan |
| `guia-tactica` | móvil | | 5 pasan |
| `offline` | móvil | | 13 pasan |
| `offline-aprendizaje` | móvil | | 3 pasan |
| `responsive` | escritorio | | 7 pasan |
| `responsive` | móvil | Primera ejecución: 1 fallo por tiempo agotado esperando al service worker en «recargar sin conexión», con el equipo muy cargado. Repetida sola: 7 pasan | 7 pasan al repetirla |

**La prueba real sin conexión:**
1. Con Internet, guarda los **4 vídeos autorizados** e importa un vídeo propio con sonido.
2. Vacía la caché HTTP y **cierra Chromium por completo**.
3. Lo abre con **el mismo perfil y sin red desde el inicio**.
4. La videoteca carga: 4 de 4 guardados y 1 propio.
5. Dos de los guardados y el propio **se reproducen, se pausan, avanzan y retroceden**.
6. El audio del propio está decodificado, sin silenciar y con volumen. Los 4 vídeos de la app no tienen sonido, por diseño.
7. El propio se borra sin conexión.

Registros en `registros-validacion/l124-*`.

## 8. Documentación corregida

- **Lote 121:** nota de que 3 de sus 5 recortes de VTV dejaron de alojarse en el lote 122. Ya se había corregido que fueron 5 los ejercicios sin vídeo que lo ganaron, no 8.
- **Lotes 122 y 123:** nota de que 13 de los vídeos que contaban como reproducibles en la app estaban bloqueados.

## 9. Pendiente

- **Volver a pasar `comprobar-insercion.mjs` de vez en cuando:** los titulares pueden bloquear vídeos más adelante. El aviso bajo cada reproductor cubre ese caso mientras tanto.
- **Vídeo descargable:** solo puede crecer con permisos expresos o con fuentes que se revisen a mano (Pexels, Pixabay, Vimeo CC).
- **Enlaces de FIFA Training Centre, The FA y TikTok:** 29 que no se reproducen en la app. 25 ejercicios solo tienen ese tipo de enlace, o nada.
