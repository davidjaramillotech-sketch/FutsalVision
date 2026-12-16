# Lote 123: la videoteca sin conexión

Fecha: 2026-12-16. El requisito principal es que los vídeos se reproduzcan dentro de la app sin Internet. El indicador de progreso pasa a ser **cuántos vídeos se pueden ver de verdad sin conexión**.

**No hubo push ni despliegue.** No se tocaron Mente y Flow, `AGENTS.md`, `.agents/`, la IA propia ni el selector de entrenadores.

> **Corrección (lote 124).** De los vídeos contados aquí como «reproductor oficial integrado», **13 no se reproducían dentro de la app**: los 12 del programa «11+» del canal de FIFA (su titular bloquea la reproducción en otras aplicaciones) y uno de fintas bloqueado por la música (LatinAutor - UMPG). La comprobación con oEmbed no lo detectaba. Desde el lote 124 se comprueba cargando cada vídeo en el reproductor insertado; cifras vigentes en `docs/LOTE-124-AUDITORIA-VIDEOTECA.md`.

## Cifras

| Tipo | Vídeos | Sin Internet |
|---|---|---|
| Alojados por la app (CC BY 3.0 o dominio público) | **4** | **Sí, una vez guardados** |
| Vídeos propios importados | Los que añada la persona | **Sí, siempre** |
| Reproductor oficial de YouTube | 166 | No: sus condiciones no permiten descargarlos |
| Enlaces (FIFA Training Centre, The FA, TikTok) | 29 | No |

## Por qué no hay más vídeos sin conexión

**Ya revisado en los lotes 120 a 122:**
- Wikimedia Commons: 146 categorías de fútbol sala.
- Internet Archive, filtrado por licencia.
- Mixkit, cuya licencia prohíbe redistribuir los archivos.

En Commons e Internet Archive no queda vídeo de fútbol sala que se pueda alojar legalmente y que merezca la pena. Las imágenes de partido de VTV se retiraron en el lote 122 porque no consta quién las produjo.

**Pendiente:** Pexels, Pixabay y Vimeo (con su filtro de Creative Commons). La consulta automática no se pudo hacer en este lote.

Los vídeos de YouTube, TikTok e Instagram **no se descargan**: sus condiciones solo permiten verlos en línea, así que figuran como «Necesita Internet».

## Almacenamiento: análisis y decisión

**Se mantiene la arquitectura del lote 120.**

| Opción | Decisión |
|---|---|
| Cache Storage (`futsal-medios-v1`) | **Se mantiene.** La lee el service worker, sirve peticiones por partes (Range) y las actualizaciones de la app no la borran, porque no lleva el prefijo de versión. |
| IndexedDB | No aporta nada: comparte la misma cuota y no guarda mejor archivos grandes. Migrar obligaría a mover lo ya guardado. |
| Almacenamiento persistente | Se pide con `navigator.storage.persist()` al guardar o importar, para que el navegador no lo borre por falta de espacio. |
| Reproducción | A partir de la copia guardada (Blob): avanzar y retroceder funcionan sin red aunque el service worker aún no controle la página. |
| Espacio | Se comprueba con `storage.estimate()` antes de guardar. |
| Integridad | Se verifica el tamaño y la huella SHA-256; una descarga cortada no deja nada a medias. |

**Nada se descarga solo:** cada vídeo se guarda con su botón y se quita con «Quitar del dispositivo».

## Cambios en la app

**Cada tarjeta lleva una etiqueta de disponibilidad:**
- «Disponible sin conexión: guardado en este dispositivo».
- «Necesita descarga: guárdalo para verlo sin conexión».
- «Necesita Internet: descarga no permitida por su plataforma».
- «Necesita Internet: se abre en su plataforma (descarga no permitida)».
- «Vídeo propio: disponible sin conexión».

**La videoteca:**
- **Entrada:** dice cuántos vídeos se pueden guardar y cuántos necesitan Internet.
- **Sección «En este dispositivo»:**
  - cuántos vídeos de la app están guardados y cuánto ocupan;
  - los vídeos propios y cuánto ocupan;
  - todos los vídeos propios, que se pueden reproducir y borrar desde ahí.
- **Filtro «Dónde se ve»:**
  - «Guardados, sin conexión (n)», según lo que hay de verdad en el dispositivo;
  - «Se pueden descargar»;
  - «Necesitan Internet»;
  - «Enlace a su plataforma».
- **Aviso sin conexión:** antes decía que no se podía ver ningún vídeo; ahora dice cuántos guardados y propios se pueden ver.

**Código:**
- `disponibilidadDe()` y `TEXTO_DISPONIBILIDAD` en `videos.ts`;
- `videosGuardados()` y `useVideosGuardados()` en `videos-guardados.ts`;
- `useVideosPropios()`, que ahora acepta no indicar destino;
- `TodosMisVideos` en `MisVideos.tsx`.

No hay reproductor nuevo: se usa el del lote 120.

## Validación del escenario real

Prueba `tests/e2e/videoteca-sin-conexion-real.spec.ts`. Usa un perfil de Chromium guardado en disco y no simula ninguna ruta.

1. **Con Internet**, en la videoteca: guarda un vídeo autorizado y espera a que su etiqueta pase a «Disponible sin conexión». Comprueba que los de YouTube nunca dicen que estén disponibles sin conexión.
2. **Desde una ficha**, añade un vídeo propio: un MP4 con sonido generado para la prueba.
3. **Vacía la caché HTTP y cierra el navegador entero.**
4. **Abre otro navegador** con el mismo perfil y **sin red desde el primer momento**.
5. **Entra en la videoteca**, que la sirve el service worker. Comprueba el aviso y el resumen: 1 de 4 vídeos guardados y 1 vídeo propio.
6. **El vídeo descargado:** con el filtro de guardados, se reproduce, se pausa, avanza 5 s y retrocede 5 s.
7. **El vídeo propio:** lo mismo, y además tiene control de volumen.
8. **Borra el vídeo propio** sin conexión, con confirmación, y el resumen se actualiza.

**Resultado:** pasa en móvil y en escritorio.

**Revisión visual:** capturas de la videoteca sin conexión en móvil, con el resumen, el filtro y un vídeo guardado listo para reproducirse.

**Límite honesto:** es Chromium automatizado en este equipo. Conviene repetir los pasos a mano en el móvil donde se use la app; Safari en iOS limita más el almacenamiento.

## Pruebas

| Prueba | Resultado |
|---|---|
| Unitarias | 3385 pasan + 1 pendiente |
| Unitaria nueva | Solo los vídeos alojados por la app pueden figurar como disponibles sin conexión, y solo si están guardados |
| `tsc` | Limpio |
| ESLint, en los archivos tocados | Limpio |
| Build | Correcto |

**E2E**, con el proyecto indicado y 1 worker:

| Archivo | Proyecto | Resultado |
|---|---|---|
| `videoteca-sin-conexion-real` | móvil y escritorio | Pasa |
| `videoteca` | móvil y escritorio | 7 + 7 pasan |
| `reproductor-local` | móvil y escritorio | 3 + 3 pasan |
| `videos-propios` | móvil | 2 pasan |
| `videos` | móvil | 4 pasan |
| `lecciones` | móvil | 5 pasan |
| `guia-tactica` | móvil | 5 pasan |
| `offline` | móvil | 13 pasan |
| `offline-aprendizaje` | móvil | 3 pasan |
| `responsive` | móvil y escritorio | 7 + 7 pasan |

Registros en `registros-validacion/l123-*`.

## Pendiente

- **Más fuentes descargables:** Pexels y Pixabay (licencias que permiten usar y modificar; antes de alojar nada hay que revisar la cláusula de redistribución) y Vimeo con licencia CC BY o CC BY-SA y descarga activada por su autor.
- **Animaciones de la app como vídeo:** se podrían convertir a MP4 las jugadas animadas de la cancha táctica. Sería material propio y sin problemas de derechos, pero esas jugadas ya funcionan sin conexión como animación: decidir si aporta.
- **Gestión de espacio:** el espacio libre total del navegador aún no se muestra en la videoteca.
