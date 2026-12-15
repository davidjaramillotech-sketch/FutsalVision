# Lote 117: auditoría integral y correctiva

Fecha: 2026-12-15. Rama `main`, sin push ni despliegue.

Alcance: el streaming de Gemini del lote 116, la guía táctica, la experiencia del entrenador, la interfaz, la accesibilidad, la PWA y el riesgo de conflicto con las ramas C y D.

Gemini no se ha llamado nunca en real: todo se ha comprobado con el proveedor simulado del servidor o con `fetch` falso.

## Cómo leer este informe

| Etiqueta | Significado |
|---|---|
| **[Local]** | Prueba real en este equipo: build, servidor `next start` y navegador Chromium con Playwright. |
| **[Mock]** | Prueba con respuestas falsas o con el proveedor simulado. No dice nada de la latencia ni de la calidad real de Gemini. |
| **[Visual]** | Revisado con capturas reales. |
| **[Humano]** | Pendiente de validación humana: un entrenador titulado. |
| **[Autorización]** | Necesita tu permiso porque gasta cuota o llama a un servicio externo. |

## 1. Estado inicial

- **HEAD:** `c64eaa0` (Gemini con respuesta progresiva), sobre `27add3b` (guía táctica).
- **Commits del lote 116:** los dos solo contienen archivos propios del lote. Su `docs/AVANCE.md` no incluye el bloque pendiente de Mente (comprobado con `git show`).
- **Cambios pendientes del usuario:** quedan fuera de este lote y de sus commits.
  - Mente y Flow: `mente.ts`, `Mente.tsx` y sus pruebas.
  - Audio: `audio-mente.ts`, `produccion-audio.ts`, `ReproductorAudio.tsx`, `scripts/audio/`, `produccion/` y `docs/AUDIO-MENTE.md`.
  - Además: `AGENTS.md`, `.agents/`, `.gitignore`, `registros-validacion/` y el bloque de Mente en `AVANCE.md`.
- **Ramas y worktrees:** las ramas `codex/*` y sus worktrees siguen como estaban. No he integrado nada.
- **Herramientas usadas:** Vitest, `tsc`, ESLint, `next build`, Playwright con axe-core, y scripts locales de Playwright para capturas y barridos.
  - No he instalado nada.
  - No he ejecutado HawkScan: no hay clave y es un servicio externo.

## 2. Gemini: problemas encontrados y corregidos

| # | Problema | Gravedad | Corrección | Validación |
|---|---|---|---|---|
| 1 | Pulsar «Nueva conversación» durante una respuesta hacía que esa respuesta apareciera en la conversación nueva. | Alta | Cada conversación tiene un número. La respuesta de una conversación anterior se descarta y la petición se cancela. | [Local] E2E nueva |
| 2 | Un error de Gemini a mitad del flujo (evento `error` en el SSE) se daba por respuesta completa. | Alta | Se convierte en error del proveedor; si es `RESOURCE_EXHAUSTED`, cuenta como cuota agotada y no se reintenta. | [Mock] |
| 3 | Si la conexión se cortaba sin motivo de fin, el texto parcial se presentaba como completo. | Alta | Si no llega el motivo de fin, se trata como error y la respuesta queda marcada como incompleta. | [Mock] |
| 4 | Si quien consume el flujo dejaba de leer, la petición a Gemini seguía abierta. | Media | El generador aborta su controlador al salir y el lector SSE cancela la descarga. | [Mock] |
| 5 | Un corte por tiempo mostraba «se ha cortado por su longitud». | Media | Mensaje propio: «Gemini tardó demasiado… se ha quedado a medias». | [Mock] y revisión del código |
| 6 | Un fallo después de recibir texto (plazo, red, saturación) borraba el texto y respondía el entrenador propio. | Media | Se conserva el texto recibido, sin marcas de cita, con el motivo del corte. Si falla antes del primer texto, el comportamiento no cambia. | [Mock] |
| 7 | Una respuesta detenida mostraba «Gemini · undefined» y el aviso de un modelo real con el proveedor simulado. | Media | Evento nuevo `inicio` con el modelo y si es simulado. Además, la cabecera se protege si falta el modelo. | [Local] E2E y [Visual] |
| 8 | Los tiempos del simulado aparecían como si fueran de Gemini. | Media | La línea de tiempos dice «Tiempos del modo de pruebas (no son de Gemini)». | [Local] E2E |
| 9 | Las instrucciones citaban documentos de tipo «Guía táctica», pero la etiqueta que recibe el modelo es `tipo="Concepto"`. | Media | Ahora se identifican por el título («Guía táctica: …»). | [Mock] |
| 10 | Seguimientos como «Dame otro ejercicio» o «Explícamelo con un ejemplo» se clasificaban como breves. «¿Y cómo lo defiendo?» buscaba en la guía sin el tema anterior. | Media | `esSeguimiento`: una pregunta de seguimiento hereda el desarrollo de la anterior y busca en la guía con ella. Ejercicios y ejemplos piden siempre desarrollo. | [Mock] con conversaciones simuladas |
| 11 | La búsqueda en la guía convertía «defiendo» en «defendo», que no coincide con «defender» ni con «defensa». | Media | Raíz corregida a «defen». | [Mock] |
| 12 | Faltaba una regla explícita contra las instrucciones escondidas en mensajes anteriores. | Baja | Regla añadida. Las instrucciones nuevas (versión `flujo-2`) también piden contestar solo a lo nuevo en los seguimientos, describir los ejercicios con concreción y dar un plan B («Si no sale»). | [Mock] |
| 13 | La caché podía guardar preguntas sobre la propia persona («tengo 15 años…», «me duele…»). | Baja | Esas preguntas no se guardan. | [Mock] |
| 14 | Los errores no dejaban rastro en el registro del servidor. | Baja | Se registran solo el código y el tiempo, nunca el texto ni la clave. | Revisión del código |
| 15 | Las actualizaciones de estado podían ejecutarse con la pantalla ya cerrada. | Baja | Se usa una referencia `montado` y la petición se cancela al salir. | Revisión del código |
| 16 | Lectores de pantalla: el aviso «escribiendo» aparecía y desaparecía, y el final de la respuesta no se anunciaba de forma fiable. | Media | Una sola región `role="status"`, siempre presente, que anuncia la espera, la respuesta lista, la respuesta a medias o el error. El texto no se lee trozo a trozo. | [Local] E2E y axe |

**Comprobado sin cambios necesarios:**

- **Orden y duplicados:** los trozos llegan en orden y sin duplicarse, también con líneas partidas entre lecturas de red y con dos peticiones simultáneas. [Mock]
- **Reintentos:**
  - un solo reintento ante 500 o 503 antes del primer byte;
  - ninguno ante 429 ni ante una cuota agotada a mitad;
  - nunca hay reintentos infinitos. [Mock]
- **Errores:**
  - entrada no válida → 400;
  - límite de peticiones → 429 con `Retry-After`;
  - sin configurar → 503;
  - entrada mayor de 40 KB → 413;
  - otro origen → 403. [Local] y [Mock]
- **Caché:**
  - solo guarda preguntas sueltas, sin historial, así que nunca sirve la respuesta de otra conversación;
  - la clave incluye la versión de las instrucciones, el modelo, la posición y el nivel compartidos y la pregunta normalizada;
  - caduca a las 6 horas, guarda como mucho 100 respuestas y vive en la memoria del proceso;
  - los documentos de la app solo cambian al desplegar, y desplegar reinicia el proceso y vacía la caché. [Mock]
- **Historial:**
  - como mucho 5 intercambios desde el cliente;
  - a partir de 5 turnos se resume y conserva la alternancia usuario/modelo, comprobado con 11 turnos;
  - las preguntas antiguas pasan por `sinMarcas`. [Mock]
- **Secretos:**
  - la clave solo está en el servidor (`server-only`);
  - el registro no guarda preguntas, respuestas ni la clave;
  - `.env.local` no se ha leído.
- **Métricas:** separadas en preparación, primer texto, total, tokens de entrada, salida y razonamiento, reintentos, caché, complejidad, documentos y caracteres enviados.
  - El cliente mide aparte el primer texto y el total en el navegador.
- **`scripts/medir-gemini.mjs`:** sigue preparado. Se niega a arrancar sin `--confirmo` y sin clave. No se ha ejecutado. [Autorización]

## 3. Guía táctica: auditoría de los 46 temas

He leído las 46 fichas una a una (volcado completo de cada campo). Sin errores graves; sí afirmaciones imprecisas y huecos.

**Corregido:**

- **Reglamento (`abp-faltas`):** decía que en el tiro libre indirecto «el primer toque tiene que ser un pase». Lo correcto es que el gol solo vale si otro jugador toca el balón.
- **Reglamento (`abp-sin-barrera`):** desde la sexta falta, lanzar desde el lugar de la falta es una opción si fue más cerca de la portería y fuera del área, y quien lanza debe intentar marcar. Ahora coincide con la ficha de Conceptos, ya revisada.
- **Universalidad falsa (`lec-ritmo-marcador`):** «el tiempo es efectivo» solo vale en competición oficial; en muchas ligas aficionadas el reloj corre. El error asociado ahora es «dar por hecho cómo corre el reloj».
- **Sistemas (`sis-40`):** el 4-0 se describía «en rombo bajo». Ahora es «por detrás del balón, en línea o en arco».
- **Terminología:** «permuta» significa cosas distintas en ataque (intercambio de posiciones) y en defensa (el superado ocupa el sitio de quien le ayudó). Se aclara en `at-rotaciones` y en `dm-coberturas-ayudas`.
- **Sistemas híbridos (`sis-elegir`):** se explica que los sistemas se mezclan (salir en 4-0 y acabar en 3-1, atacar en 3-1 y defender en zona 2-2).
- **Tema nuevo `dm-alturas`:** «Alturas de la defensa: toda la pista, media pista o bloque bajo».
  - Diferencia la altura del tipo de marca, explica cuándo usar cada altura y dice que no hay una correcta para todo el partido.
  - Enlaza a las fichas defensivas que ya existían, a 3 lecciones, 3 ejercicios, 3 jugadas, 1 situación y 2 casos reales.
  - La guía pasa de 46 a **47 temas**.
- **Aplicación práctica:** 33 temas tienen ahora «Si no sale» y 32 también «Cuándo no conviene» (la lectura de superioridades solo lleva «Si no sale»): todos los de ataque, defensa y transiciones, más los sistemas 3-1, 4-0 y 2-2, el portero-jugador, los cuatro de balón parado salvo la regla de la sexta falta, las salidas del portero y la lectura de superioridades.
  - Están en `guia-decisiones.ts` para revisarlos juntos.
  - Son criterios de práctica habitual (nivel «P»), redactados sin presentarlos como reglas universales.

**Comprobado sin cambios:**

- **Referencias:** «FastSTART» es real (vídeo de New Zealand Football verificado en el lote 110).
- **Sistemas, posiciones y reglas:** las definiciones de 3-1, 2-2, las posiciones, las figuras del portero, el saque de banda y los cuatro segundos del portero coinciden con el resto de la app.
- **Casos reales:** los 28 enlaces guía → caso (26 antes de `dm-alturas`) tratan el tema de su ficha.
  - Los casos separan hecho (con fuente obligatoria), análisis y propuesta, con certeza y límites, y `casos-tacticos.test.ts` lo vigila.
  - La guía no hace afirmaciones propias sobre equipos.

**Pendiente:**

- [Humano] Ninguna ficha la ha revisado un entrenador titulado, tampoco los textos nuevos de decisión ni `dm-alturas`.
- No he vuelto a comprobar en Internet las fuentes de los 18 casos: se verificaron cuando se crearon.

## 4. Conexión entre módulos

- **Enlaces:** las pruebas unitarias validan que cada lección, ejercicio, jugada, situación, caso, concepto y tema relacionado de la guía existe. Incluye `dm-alturas`. [Mock]
- **Desde Gemini:** un enlace `/conceptos#guia-<id>` abre la ficha correcta y la muestra en pantalla. [Local] E2E
- **Búsqueda y filtros:** el texto de búsqueda incluye ahora «Cuándo no conviene» y «Si no sale». El texto normalizado se calcula una vez por ficha.
- **De la teoría a la práctica:** todas las fichas llevan a algo que practicar (ejercicio o situación), condición que ya exigía una prueba. 38 llevan además a una jugada de la Cancha.
- **Duplicación:** el tema de alturas no copia las fichas defensivas: decide entre ellas y enlaza.

## 5. Interfaz, responsive y accesibilidad

**Botón «Preguntar» desactivado:**

- **Causa:** viene de antes del lote 116 (`ui.tsx`, noviembre). Todo el botón quedaba al 50 % de opacidad, con texto oscuro sobre verde apagado, que en capturas reducidas parecía un bloque sin texto. Además, `hover` lo iluminaba aunque estuviera desactivado.
- **Corrección, solo en la variante `accion`:** desactivado se ve como un contorno con texto `grada-suave` legible, y `hover` no cambia nada.
- **Resto de variantes:** mantienen su 50 % de opacidad, que ahora va en cada variante y no en la base.
- **Revisión:** desactivado, activo, `hover` y foco a 390 y 1280 px; desactivado también a 360, 768 y 1440 px. [Visual]

**Barrido [Local]:** 15 rutas × 7 anchos (360, 390, 430, 768, 1024, 1280 y 1440 px).

- **Desbordamiento horizontal:** ninguno.
- **axe-core (WCAG 2.0 A/AA, 2.1 AA, 2.2 AA):** 0 violaciones en las 15 rutas a 360 y a 1280 px.
- **Áreas táctiles por debajo de 24 px:** ninguna real. Las que salían eran el enlace de salto oculto y `input` visualmente ocultos dentro de etiquetas más grandes.
- **Botones o enlaces sin nombre accesible:** ninguno.
- **Capturas revisadas:**
  - entrenador vacío, respondiendo y detenido a 360, 768 y 1440 px;
  - la ficha `dm-alturas` desplegada a 360, 768 y 1440 px. [Visual]

**Movimiento reducido:** el lote no añade animaciones. El texto progresivo es texto que crece, sin animación.

## 6. Rendimiento

- **Guía:** fragmento propio de `/conceptos`, de unos 100 KB (29 KB comprimidos). Solo se carga en esa pantalla.
  - La búsqueda ya no normaliza las 47 fichas en cada tecla ni en cada pregunta: lo guarda por ficha.
- **Entrenador:** fragmento de unos 73 KB (25 KB comprimidos).
- **Re-renderizado:** con cada trozo de texto se vuelve a pintar la conversación (sin React Compiler). Con 6 intercambios como máximo y los trozos de Gemini (frases), no lo he visto lento.
  - No he añadido memoización en `EntrenadorIA.tsx` para no ampliar el conflicto con la rama D.
  - Queda como mejora opcional.
- No hay cifras de latencia reales: siguen pendientes del script de medición. [Autorización]

## 7. PWA y offline

- **Service worker:** ignora todo lo que no sea GET, así que la ruta POST `/api/entrenador/flujo` no pasa por él ni por su caché.
- **E2E `offline`:** 13/13 en móvil después de los cambios. [Local]
- **Sin conexión:** el entrenador propio sigue respondiendo; Gemini avisa y cede el turno.

## 8. Pruebas ejecutadas (resultados exactos)

| Prueba | Resultado |
|---|---|
| Unitarias, batería completa | 3342 pasan + 1 pendiente, 94 archivos (también en la última ejecución, tras el evento `inicio`) |
| `entrenador-flujo.test.ts` | 31/31 (14 nuevas) |
| `guia-tactica.test.ts` | 13/13 (6 nuevas) |
| `tsc --noEmit` y ESLint (`src`, `tests`, script) | Limpios |
| `next build` | Correcto (dos veces) |
| E2E `entrenador-flujo` (simulado) | 4/4 en móvil y escritorio (1 nueva: «Nueva conversación» durante una respuesta) |
| E2E `entrenador-generativo` (simulado) | 4/4 en móvil y escritorio |
| E2E `entrenador` | 8/8 en móvil y escritorio |
| E2E `guia-tactica` | 2/2 en móvil y escritorio |
| E2E `offline` | 13/13 en móvil |
| E2E `responsive` | 7/7 en móvil |
| E2E `app` | 9/9 en móvil |

Ninguna prueba se ha relajado ni eliminado. Tres expectativas cambian porque cambió el comportamiento:

- `detenida: true` pasa a ser `incompleta: "detenida"`.
- La línea de tiempos del simulado lleva su aviso.
- Hay un evento `inicio` antes del primer texto.

## 9. Ramas C y D

- **Zonas protegidas:** `asistente.ts`, `asistente-ampliado.ts`, `entrenador-servicio.ts`, `eleccion-entrenador.ts`, `/api/entrenador` y el selector siguen sin cambios respecto a HEAD.
- **Archivos que también toca la rama D:** este lote edita `EntrenadorIA.tsx`, en zonas que ya eran del lote 116: `preguntar`, el botón «Nueva conversación», el bloque de espera, `RespuestaServicio` y los componentes nuevos del final. Los conflictos con D siguen siendo los mismos cinco archivos de base.
- **Cuidado al integrar D:**
  - si D cambia el texto o la estructura del bloque de espera o de `RespuestaServicio`, habrá que unir a mano la región `role="status"` y los avisos de respuesta incompleta;
  - el tipo `RespuestaServicioOk` tiene campos nuevos (`incompleta`, `motivo`, `metricas`).
- **`ui.tsx`:** cambia en las clases de los botones. Ni C ni D lo modifican.

## 10. Resumen por área

| Área | Estado de implementación | Validación | Problemas pendientes |
|---|---|---|---|
| Streaming de Gemini | Completo y corregido (16 problemas) | [Mock] y [Local] con el simulado | Latencia real sin medir [Autorización] |
| Errores y recuperación | Completo | [Mock] | Comprobar con Gemini real la forma exacta de sus errores dentro del SSE [Autorización] |
| Caché | Completa, sin preguntas personales | [Mock] | Ninguno conocido |
| Instrucciones | Versión `flujo-2` | [Mock]: formato, contexto y seguimiento | Calidad real de las respuestas [Autorización] y [Humano] |
| Guía táctica | 47 temas, 33 con decisiones | Unitarias de contenido y enlaces; E2E | Revisión de un entrenador [Humano] |
| Conexión entre módulos | Completa | Unitarias y E2E | — |
| Botón «Preguntar» | Corregido | [Visual] y E2E | — |
| Responsive | Sin problemas en 7 anchos | [Local] y [Visual] | — |
| Accesibilidad | 0 violaciones axe; estado anunciado | [Local] | Prueba con un lector de pantalla real [Humano] |
| Rendimiento | Búsqueda con texto precalculado | Medición de fragmentos | Memoizar la conversación, opcional |
| PWA y offline | Sin cambios de comportamiento | [Local] E2E offline | — |

## 11. Limitaciones

- No hay ninguna cifra real de Gemini: ni latencia, ni tokens, ni calidad.
- La calidad táctica la he revisado yo, contrastándola con el resto de la app y con el reglamento ya documentado. No sustituye a un entrenador titulado.
- No he probado con lectores de pantalla reales (NVDA o VoiceOver), solo con axe y con la estructura ARIA.

## 12. Recomendaciones para el lote 118

1. **Con tu autorización,** lanzar `node scripts/medir-gemini.mjs --confirmo` y decidir con datos el modelo rápido y el plazo.
2. **Revisión humana** de la guía, empezando por `dm-alturas`, `guia-decisiones.ts` y los sistemas.
3. **Decidir sobre la rama D** antes de volver a tocar `EntrenadorIA.tsx`, sobre todo si se quiere memoizar la conversación.
4. **Ampliar la decisión práctica** a las posiciones («qué mirar antes de recibir» en cada puesto), con el mismo formato.
