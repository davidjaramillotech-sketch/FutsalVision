# Lote 126: incorporación de vídeo autorizado

Fecha: 2026-12-17. Rama `main`; parte de `3217819`, comprobado.

**No hubo push ni despliegue.** No se tocaron Mente y Flow, el audio, `AGENTS.md`, `.agents/`, `.gitignore`, Gemini ni la IA propia.

## Resultado: ningún vídeo nuevo, y por qué

La persona responsable indicó que tiene autorización de colaboradores y creadores. **Para incorporar un vídeo concreto faltan tres cosas, y ninguna estaba disponible:**

| Qué falta | Situación |
|---|---|
| **Alcance** | No consta qué autores, qué vídeos ni qué permisos (descargar, alojar, guardar en el dispositivo, ver sin conexión, recortar, atribución, condiciones). El encargo pide no extender una autorización a vídeos que no cubra ni inventar su alcance. |
| **Evidencia** | No hay ningún documento ni mensaje de autorización. Se buscó en el repositorio y en Descargas, Escritorio y Documentos. No se inventa ninguno. |
| **Archivos** | No hay ningún archivo original. Descargar los vídeos de YouTube **no está permitido por las condiciones de YouTube**, aunque el autor esté de acuerdo: solo con su propio botón o con permiso de YouTube. Los archivos tiene que enviarlos el autor. |

**Por eso no se ha incorporado ningún vídeo nuevo.** El lote deja preparado todo lo necesario para que, en cuanto lleguen la evidencia y los archivos, incorporarlos sea mecánico y seguro.

## Lo que se ha construido

1. **Registro de autorizaciones** (`src/domain/autorizaciones.ts`), por cada autorización:
   - titular, fuente y estado («declarada sin alcance», «documentada» o «denegada»);
   - material autorizado vídeo a vídeo;
   - los cinco permisos, donde `null` significa «no consta»;
   - atribución, condiciones, evidencia y notas.

   Los tres autores prioritarios (José Antonio Valle, Futsal Training y La casa del entrenador) quedan como «declarada sin alcance», con la nota de lo que se dijo el 2026-12-17.
2. **Regla de alojamiento** (`faltaParaAlojar` y `puedeAlojarse`). Un vídeo solo se aloja si:
   - la autorización está **documentada**;
   - la **evidencia** existe en `docs/autorizaciones/`;
   - el vídeo está **expresamente** en el material;
   - constan **descargar, alojar, guardar en el dispositivo y ver sin conexión**.

   Si falta algo, la función devuelve qué falta, en español.
3. **Nueva categoría de derechos:** «autorización expresa» en `derechosDe`. Un vídeo local con `autorizacion` se presenta como «Autorización expresa de [autor]».
4. **Pruebas** (`tests/unit/autorizaciones.test.ts`, 4 casos):
   - una autorización declarada sin alcance no habilita nada;
   - una documentada tiene evidencia que existe;
   - solo cubre su material, con los cuatro permisos;
   - todo vídeo alojado por autorización está cubierto.

   `videos-derechos.test.ts` admite la nueva categoría sin pedirle una URL de licencia.
5. **Plantilla de evidencia** (`docs/autorizaciones/PLANTILLA.md`): quién concede, por qué medio, texto íntegro, cómo se comprobó al remitente, alcance vídeo a vídeo, permisos, atribución, condiciones y SHA-256 de los archivos recibidos.
6. **Conversión** (`scripts/video/convertir-commons.sh`), la misma de siempre, sin crear otra:
   - `CON_AUDIO=1` conserva el sonido, solo si la autorización cubre el audio, música incluida;
   - una duración de `0` convierte el vídeo entero;
   - el póster ya no falla con recortes de un segundo o menos.

   Probado con el vídeo de prueba del proyecto.
7. **`docs/COLABORADORES-VIDEO.md`:**
   - estado de los tres autores: «Declarada sin alcance (2026-12-17)»;
   - una **lista priorizada de 29 vídeos** que ya están en la app, para confirmar el alcance uno a uno (9 de Valle, 10 de Futsal Training y 10 de La casa del entrenador);
   - avisos de derechos de terceros: dos análisis de Valle usan imágenes de la LNFS, y en los de Futsal Training salen jugadores reales.

## Cifras (sin cambios en el contenido)

| | Cantidad |
|---|---|
| Vídeos nuevos incorporados | **0** |
| Vídeos con autorización documentada | **0** (3 autores con autorización declarada sin alcance) |
| Vídeos que se pueden descargar legalmente | 5 (2 CC BY 3.0 y 3 de dominio público) |
| Vídeos almacenados en la app (`public/media`) | 5 (los mismos) |
| Vídeos guardados en el dispositivo | Los que guarde cada persona; en la prueba real, 5 de 5 |
| Total de recursos | 217: 170 insertados, 42 enlaces y 5 locales; 175 se reproducen en la app |
| Ejercicios, lecciones, posiciones y conceptos mejorados | 0 en este lote. Los vídeos propios ya se pueden unir a posiciones y conceptos desde el lote 125 |

## Pruebas

| Prueba | Resultado |
|---|---|
| Unitarias | **3390 pasan** + 1 pendiente (102 archivos; 4 casos nuevos) |
| `tsc` | Limpio |
| ESLint, en los archivos tocados | Limpio |
| Build | Correcto |

**E2E**, una a una con 1 worker, todas a la primera:

| Archivo | Proyecto | Resultado |
|---|---|---|
| `videoteca-sin-conexion-real` | móvil y escritorio | Pasa; detalle abajo |
| `descargas` | móvil y escritorio | 3 + 3 pasan (cancelar, reintentar, 390 px y vídeo bloqueado) |
| `reproductor-local` | móvil y escritorio | 3 + 3 pasan (incluye peticiones Range) |
| `videos-propios` | móvil y escritorio | 3 + 3 pasan (incluye unirlo a una ficha de la guía) |
| `videoteca` | móvil y escritorio | 7 + 7 pasan |
| `responsive` | móvil y escritorio | 7 + 7 pasan (360, 390 y 1280 px) |
| `guia-tactica` | móvil | 5 pasan |

**La prueba real sin conexión:** guarda los 5 vídeos autorizados e importa uno propio con sonido, cierra Chromium por completo y lo reabre con el mismo perfil y sin red desde el inicio. Los vídeos se reproducen, se pausan, avanzan y retroceden, y el audio del propio suena.

Registros en `registros-validacion/l126-*`.

## Para incorporar los vídeos autorizados

Por cada autor:

1. **Evidencia:** copia `docs/autorizaciones/PLANTILLA.md` como `docs/autorizaciones/<valle|futsal-training|casa-entrenador>.md` con el texto íntegro de la autorización y su alcance vídeo a vídeo. Sirve la lista priorizada de `docs/COLABORADORES-VIDEO.md`.
2. **Archivos:** que el autor envíe los originales y se dejen fuera del repositorio, por ejemplo en una carpeta de Descargas, indicando la ruta.
3. **Incorporación:** con eso, en el siguiente lote:
   - se pasa la autorización a «documentada» con su material y permisos;
   - se convierte cada archivo;
   - se registra con `autorizacion: "<id>"`;
   - se examina fotograma a fotograma, se relaciona con sus ejercicios y la ficha de la guía;
   - y se valida sin conexión.

   Las pruebas impiden alojar cualquier vídeo que la autorización no cubra.
