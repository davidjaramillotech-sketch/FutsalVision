# Lote 120: videoteca integrada, vídeos reales locales y reproducción sin conexión

Fecha: 2026-12-15. Rama `main`.

**No hubo push, despliegue, integración de ramas ni llamadas a Gemini.** No se tocaron `AGENTS.md`, `.agents/`, Mente y Flow, el audio ni la IA propia.

## Resumen

| Concepto | Cifra |
|---|---|
| Candidatos con licencia libre encontrados en Wikimedia Commons | 75 (73 en la primera búsqueda y 2 más) |
| Archivos descargados y examinados fotograma a fotograma | 21 |
| **MP4 incorporados a la app** | **2 recortes** de un mismo vídeo (Real Madrid, CC BY 3.0) |
| Enlaces e inserciones externas que siguen igual | 140 (111 de YouTube y 29 enlaces) |
| Total de la videoteca | 142 recursos |

**Ya funciona de verdad**, comprobado con pruebas que reproducen el MP4 real:

- el reproductor integrado en la ficha del ejercicio, la lección, la videoteca y la guía;
- guardar el vídeo para verlo sin conexión;
- reproducirlo y saltar dentro de él ya sin red.

**Lo que no se ha conseguido:** vídeos de fútbol sala con licencia libre que enseñen técnica o táctica con claridad. Los que hay son de partido, grabados de lejos y de noche, o de otros temas. Ver el apartado 3.

## 1. Estado inicial

- **HEAD:** `2f1f2f9` (lote 119).
- **Árbol de trabajo:** solo los cambios pendientes del usuario (Mente y Flow, audio, `AGENTS.md`, `.agents/`, `.gitignore`, `registros-validacion/`).
- **Videoteca:** 140 recursos externos. 111 se ven con el reproductor oficial de YouTube, sin cookies y solo con conexión; 29 son enlaces (FIFA Training Centre, The FA, TikTok). Ninguno era local y `public/media` no existía. El modelo ya preveía la modalidad `local`.
- **Ejercicios:** 186 (el encargo decía 184).
- **Gym Tracker** (`C:\Users\david\Music\Gym tracker web_backup_20260904-121547`, solo lectura). He seguido su patrón:
  - MP4 propios con licencia que permite reutilizarlos;
  - tamaño y SHA-256 verificados antes de dar algo por guardado;
  - reproducción desde un Blob local;
  - YouTube nunca se descarga.

## 2. Reproductor integrado (`src/components/ReproductorLocal.tsx`)

- **Controles:**
  - reproducir y pausar;
  - retroceder y avanzar 5 s;
  - barra de posición: con el ratón o el dedo va a cualquier punto; con el teclado, flechas ±1 s, Re Pág y Av Pág ±5 s, Inicio y Fin;
  - tiempo actual y total;
  - velocidad normal, lenta y muy lenta;
  - volumen, solo si el archivo tiene sonido (los dos actuales no lo tienen y la tarjeta dice «sin sonido»);
  - pantalla completa, con orientación horizontal en el móvil si el sistema lo permite y sin error si no.
- **Teclado:** el recuadro del vídeo acepta espacio o K para reproducir y pausar, y las flechas para saltar 5 s.
- **Estados:**
  - cargando;
  - error («No se ha podido cargar el vídeo» y «Reintentar»);
  - sin conexión y sin guardar («no está disponible ahora»);
  - con conexión («puedes guardarlo», con su tamaño);
  - guardado («se ve sin conexión», con la opción de quitarlo).
- **Adaptación:**
  - vídeo en 16:9 con `object-contain`, ancho máximo para no estirar un original de 640 px en pantallas grandes, y `playsInline` en el móvil;
  - póster, para no descargar el vídeo hasta que se pide (`preload="metadata"`);
  - subtítulos WebVTT que describen la acción e indican que no hay sonido.
- **Un solo archivo para todas sus ubicaciones:** el reproductor vive en `TarjetaVideo`, que ya comparten la ficha del ejercicio, la lección y la videoteca. La guía y Conceptos llegan al vídeo por sus enlaces («En vídeo»). No hay copias.

## 3. Vídeos: qué se buscó, qué se descartó y qué entró

### Fuentes y método

- **Fuente:** Wikimedia Commons, porque permite descargar y documenta autor y licencia de cada archivo. Se usaron su API y sus categorías, con un identificador de cliente genérico.
- **Ritmo:** un archivo cada 30 s y respetando cada orden de espera. Commons respondió con límites (`429` y `retry-after: 600`) y su buscador estuvo «too busy»; eso redujo la cobertura de la búsqueda.
- **Examen:** cada candidato se examinó con hojas de fotogramas generadas con ffmpeg, primero una muestra repartida y después un fotograma por segundo en los tramos útiles.
- **Relaciones:** solo se relaciona un vídeo con un ejercicio cuando se ve hacer lo que enseña la ficha.
- **YouTube:** no se ha descargado nada directamente de YouTube; sus condiciones no lo permiten aunque el vídeo sea CC BY. Lo descargado procede de las copias que Commons aloja y ofrece para descargar.

### Incorporados (archivos MP4 locales)

| Archivo | Original | Licencia | Relación (verificada en los fotogramas) |
|---|---|---|---|
| `/media/porteros-estiradas-y-recolocarse.mp4` (11 s, 589 KB) | Real Madrid, «Train like a Real Madrid goalkeeper!», 0:48–0:59 | CC BY 3.0 (publicado así por el club; en Commons) | `por-segundo-balon` (Parar y volver a colocarte) y `por-caidas`: estirada y parada, se levanta y se recoloca, estirada al otro lado |
| `/media/porteros-paradas-con-la-pierna.mp4` (12 s, 688 KB) | El mismo vídeo, 1:34–1:46 | CC BY 3.0 | `por-apertura-x` (relación temática): paradas a balones rasos estirando la pierna por el suelo |

- **Modificaciones declaradas,** como pide la licencia: recortado, convertido a MP4 H.264 de 640 × 360 y **sin el audio original**. Estos vídeos del club suelen llevar música de fondo, y no consta que la licencia CC BY del club cubra una música de terceros.
- **Atribución visible** en cada tarjeta, con enlace a la licencia y al original en Commons.
- **Aviso en «Qué mirar»:** que es fútbol 11, que la portería y las distancias no son las del fútbol sala y que no es la técnica exacta de la ficha. La relación es «tema», no «exacta».
- **Dónde aparecen:**
  - fichas de `por-segundo-balon`, `por-caidas` y `por-apertura-x`;
  - lecciones `portero-blocar-desviar` y `portero-uno-contra-uno`;
  - la videoteca, con el filtro «En la app, también sin conexión»;
  - las fichas de la guía cuyos ejercicios los incluyen.

### Examinados y descartados

| Material | Motivo |
|---|---|
| 15 clips del torneo de fútbol sala de Año Nuevo de Orebić (Croacia, 2014–2015; CC BY-SA 3.0) | Partidos de noche, grabados de lejos y con la cámara en mano: se ve fútbol sala, pero no una acción táctica identificable que se pueda enseñar con seguridad |
| «Entrenamiento de futsal» (UNMSM, CC BY-SA 4.0) | Sesión al aire libre vista de lejos; termina en primeros planos de una persona. No enseña un ejercicio reconocible |
| «Ochotorrena - Guaita - Alves» (Valencia, CC BY-SA 3.0) | Calentamiento de porteros de fútbol 11 grabado de lejos y con la cámara en movimiento; repite lo que ya muestra el recorte elegido, con peor toma |
| Noticias, ceremonias, entrevistas y ponencias (FUTVE, Euro femenina, Gates…) | No son instructivos |
| Retransmisiones completas de la Liga FUTVE (marcadas en Commons como «PD Venezuela official») | Contienen fútbol sala real y podrían dar clips de balón parado o portero-jugador, pero duran de 15 a 100 minutos (de 140 MB a 2,3 GB). Habría que localizar y recortar cada acción con criterio de entrenador y confirmar antes la condición de dominio público. Queda pendiente |

### Enlaces externos

Los 140 recursos de YouTube, FIFA, The FA y TikTok siguen sin cambios. Se ven con su reproductor oficial (YouTube) o se abren en su plataforma, siempre con conexión. Ninguno se presenta como disponible sin ella.

## 4. Sin conexión

- **Guardar** (`src/lib/videos-guardados.ts`):
  - solo cuando la persona pulsa «Guardar para verlo sin conexión», y solo para archivos de la app con licencia libre (no hay botón de descarga en los vídeos externos);
  - primero comprueba el espacio libre;
  - descarga el archivo completo mostrando el progreso, verifica tamaño y SHA-256 contra el registro y solo entonces lo guarda;
  - si la descarga se corta o no coincide, no queda nada a medias y se dice por qué;
  - pide almacenamiento persistente si el navegador lo permite.
- **Reproducir guardado:** se usa un Blob local, de modo que avanzar y retroceder funcionan sin red aunque el service worker todavía no controle la página.
- **Service worker:** sirve `/media/*` desde la caché de vídeos.
  - Responde a peticiones parciales (HTTP Range) con 206, con rangos abiertos o desde el final, y con 416 si el rango es imposible.
  - Lo no guardado va a la red y **nunca se guarda solo**.
  - La caché de vídeos no lleva el prefijo de versión: una actualización de la app no borra lo guardado. Los vídeos tampoco se precargan al instalar.
- **Los cuatro estados del encargo:**
  1. **Disponible sin conexión:** guardado y verificado.
  2. **Con conexión:** se descarga al verlo.
  3. **Descargable:** botón para guardarlo, con su tamaño.
  4. **No disponible ahora:** sin red y sin guardar.
- **El resto de la app sin conexión:** guía, ejercicios, lecciones, conceptos, cancha y datos, comprobados en el lote 119 y otra vez en este (E2E `offline` y `offline-aprendizaje`). Gemini sigue indicando que necesita conexión, y la IA propia no se ha tocado.

## 5. Videoteca

- **Filtro «Dónde se ve»:** nueva opción «En la app, también sin conexión» (modalidad `local`).
- **Filtro de duración:** hasta 1 min, de 1 a 5 min y más de 5 min.
- **Ya existían:** bloque, nivel, búsqueda (que también encuentra sistemas y posiciones) y la relación con ejercicios y lecciones en los dos sentidos.
- **No se ha creado** una segunda videoteca: los locales están en el mismo manifiesto (`VIDEOS`).
- **Lecciones:** cuando hay vídeos locales, van primero, porque se ven en la app y también sin conexión.

## 6. Pruebas

| Prueba | Resultado |
|---|---|
| Unitarias | 3376 pasan + 1 pendiente, 99 archivos |
| `sw-medios.test.ts` (nueva) | 6: rangos, 416, red sin guardar, sin red y actualización que no borra |
| `videos-locales.test.ts` (nueva) | 6: licencia, archivo real con tamaño, SHA-256 y faststart, póster y subtítulos, ningún vídeo sin registrar, relaciones, filtro y lecciones |
| `tsc --noEmit` y ESLint | Limpios |
| `next build` | Correcto |
| E2E `reproductor-local` (nueva, MP4 real) | 3/3 en móvil y escritorio |
| E2E `videoteca` | 7/7 en móvil y escritorio |
| E2E `videos` | 4/4 en móvil |
| E2E `lecciones` | 5/5 en móvil |
| E2E `offline` | 13/13 en móvil |
| E2E `offline-aprendizaje` | 3/3 en móvil |
| E2E `entrenador` | 8/8 en móvil |
| E2E `entrenador-flujo` (simulado) | 4/4 en móvil |
| E2E `guia-tactica` | 4/4 en móvil |
| E2E `responsive` | 7/7 en móvil |
| E2E `centro-tactico` | 24/24 en móvil |
| E2E `formacion` | 6/6 en móvil |
| E2E `aprendizaje` | 4/4 en móvil |
| E2E `demostraciones` | 11/11 en móvil |
| Desbordamiento a 360, 390, 430, 768, 1024, 1280 y 1440 px (ficha, videoteca y lección) | 0 en todos |

**Qué comprueba la E2E del reproductor:**

- **Reproducción real:** el tiempo avanza y el vídeo es de 640 × 360 y está listo para reproducirse. El servidor responde 206 a las peticiones parciales.
- **Controles:** ±5 s, la barra con el teclado, la pausa y la pantalla completa, y la zona del vídeo no tiene violaciones de axe.
- **Sin conexión:**
  - guardado verificado;
  - sin red y tras recargar, se reproduce y se salta dentro del vídeo;
  - el service worker devuelve 206 por partes;
  - al quitarlo, pasa a «no disponible».
- **Error y reutilización:** un 404 muestra «No se ha podido cargar» con «Reintentar», y el mismo reproductor aparece en la lección y en la videoteca filtrada.

**Reglas antiguas actualizadas, no rebajadas:**

- **«No hay ningún vídeo local»** pasa a: **«la carpeta de medios solo contiene vídeos registrados con licencia libre»**, más la comprobación de tamaño y SHA-256 de cada archivo.
- **Fecha de comprobación:** 2026-12-15 para los locales.
- **Suma de los filtros de modalidad:** incluye la modalidad `local`.
- **Total:** 142 vídeos.

**De paso:** corregido un plural que ya existía en la auditoría audiovisual («2 vídeo relacionado» → «2 vídeos relacionados»).

## 7. Pendiente

1. **Más vídeos locales de fútbol sala:**
   - recortar acciones de las retransmisiones de la Liga FUTVE (balón parado, portero-jugador, transiciones), con criterio de entrenador y confirmando su dominio público;
   - repetir la búsqueda en Commons cuando su buscador no esté saturado (categorías de calentamientos y entrenamiento por club);
   - vídeos propios grabados con permiso (`docs/GUION-GRABACION.md`).
2. **Importar un vídeo propio** autorizado por el usuario a una ficha, como hace Gym Tracker. No está hecho.
3. **Volumen:** solo se ha probado con vídeos sin sonido. Cuando haya uno con audio, añadir su prueba.
4. **Revisión de un entrenador** del uso de material de fútbol 11 para porteros de fútbol sala.

## 8. Archivos

- **Nuevos:**
  - `src/components/ReproductorLocal.tsx`, `src/lib/videos-guardados.ts` y `src/domain/videos-locales.ts`;
  - `public/media/` (2 MP4, 2 pósteres y 2 subtítulos);
  - `scripts/video/convertir-commons.sh`;
  - las pruebas `tests/unit/sw-medios.test.ts`, `tests/unit/videos-locales.test.ts` y `tests/e2e/reproductor-local.spec.ts`;
  - este informe.
- **Modificados:**
  - `scripts/sw-plantilla.js`: ruta `/media/` con Range;
  - `src/domain/videos.ts`: tipo `ArchivoVideo`, plataforma Wikimedia Commons y registro de los locales;
  - `src/domain/videoteca.ts`: clasificación, duración y orden en lecciones;
  - `src/components/VideoExterno.tsx`: reproductor y atribución en la tarjeta;
  - `src/vistas/Videoteca.tsx`: filtros;
  - `src/domain/auditoria-audiovisual.ts`: el plural;
  - las pruebas `videos.test.ts`, `videoteca.test.ts` y `videos-lote110.test.ts`;
  - `docs/AUDITORIA-AUDIOVISUAL.md` (regenerado) y `docs/AVANCE.md`.

## 9. Commits

Un commit local con este lote; ver `git log`.
