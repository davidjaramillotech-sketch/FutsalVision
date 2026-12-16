# Lote 121: ampliación de la videoteca

Fecha: 2026-12-15.

**No hubo push ni despliegue.** No se tocaron la IA propia, Mente y Flow, `AGENTS.md` ni `.agents/`.

> **Corrección posterior (lotes 122 y 124).** De los 5 recortes de VTV de este lote, 3 (el pívot en la Liga FUTVE, el gol ante defensores que se tiran y la parada en el 1 contra 1) **ya no se alojan**. Sus imágenes llevan la marca de la Liga FUTVE y no consta que las produjera VTV, así que la plantilla PD-VenezuelaGov no basta para redistribuirlas. Ahora se ven con el reproductor oficial desde el canal de VTV. Solo siguen como vídeo local las 2 pizarras. Cifras vigentes: `docs/LOTE-124-AUDITORIA-VIDEOTECA.md`.

## Resultado frente a los objetivos

| Objetivo | Conseguido |
|---|---|
| 15 vídeos locales de fútbol sala | **5** (de 2 a 7). No apareció más material de fútbol sala que se pudiera descargar legalmente; no se ha rellenado con material dudoso. |
| 10 vídeos externos nuevos | **10** |
| 20 ejercicios o lecciones con mejor demostración | **17 ejercicios** con vídeo nuevo; **5 de ellos no tenían ninguno** (corregido en el lote 122: antes decía 8 por error). |
| Importar vídeos propios | Hecho, con pruebas unitarias y de navegador. |

La videoteca pasa de 142 a **157 recursos**.

## Fuentes investigadas

| Fuente | Resultado |
|---|---|
| Wikimedia Commons | Programas «Código Futsal» de Venezolana de Televisión con la plantilla PD-VenezuelaGov: dominio público por el art. 325 de la Ley Orgánica del Trabajo de Venezuela, con reconocimiento del autor. **Única fuente de fútbol sala real que se puede descargar.** Revisados dos programas (07-11 y 14-11-2026). |
| Internet Archive (526 resultados) | Casi ninguno declara licencia; dos son CC BY-NC-ND (no permite recortarlos); uno CC BY 4.0 es fútbol de interior con paredes (no futsal); una final de 2007 marcada como dominio público solo por quien la subió, sin credibilidad para una retransmisión. Descartados. |
| Mixkit | 11 clips de futsal callejero, pero su licencia prohíbe redistribuir los archivos sin modificar, y la app permite guardar copias. Descartado. |
| Pexels y Pixabay | Bloquean el acceso automático (403) y sus API piden una cuenta. No se pudieron revisar. |
| Getty, Adobe Stock, Depositphotos | De pago. Descartados. |
| CONTENTbible | Sin licencia indicada. Descartado. |
| YouTube | Fuente de los 10 externos. Solo se insertan, nunca se descargan. |
| FIFA, UEFA, federaciones, clubes, universidades, TikTok, Instagram | Sin candidatos nuevos con licencia de descarga en las búsquedas. Instagram sigue sin poder verificarse (su oEmbed exige una clave de Meta). |

## Vídeos locales incorporados

Todos son recortes de «Código Futsal» (VTV), sin el audio original (podía llevar música) y examinados fotograma a fotograma antes de relacionarlos:

| Vídeo | Programa | Duración | Ejercicios |
|---|---|---|---|
| El pívot en el 3-1 (pizarra) | 14-11 | 9 s | `rot-31-pivot-llegada`, `jue-pivot-apoyo` |
| El pívot en la Liga FUTVE | 14-11 | 26 s | `piv-espaldas-descarga` |
| Conducir ante defensores que se tiran | 14-11 | 18 s | `def-temporizar-banda`, `def-1v1-porteria`, `fin-tiro-conduccion` |
| Portero: salir al 1 contra 1 y cerrar abajo el primer palo | 07-11 | 13 s | `por-salida-1v1`, `por-balon-suelto-llegar-antes` |
| Sistema 1-1-2-1: el cierre o líbero (lámina) | 07-11 | 5 s | `rot-31-pivot-llegada` |

**Descartados de esos programas:**
- **Los goles y paradas que no se identifican con seguridad:** 4 de 5 goles del 14-11 y 4 de 5 paradas del 07-11.
- **Entrevistas, plató y tablas de clasificación.**

La lámina del sistema se relacionó primero también con `def-rombo`, pero ese ejercicio pertenece a la lección de reglamento «Gestionar el final», que debe seguir sin vídeo. Se quitó esa relación.

## Vídeos externos integrados

Se comprobaron con su oEmbed, con la página (se pueden insertar, duración y fecha) y viendo los fotogramas del storyboard o las miniaturas.

| Vídeo | Canal | Ejercicio | Nota |
|---|---|---|---|
| `GuDv31ql0oo` | Futsal Academy | `fis-coordinacion-escalera` | Antes sin vídeo |
| `iqpHgeGxo40` | La casa del entrenador | `jue-3v3-porteros` | Antes sin vídeo |
| `cXU7vs_jepY` | Carlos Cabezas | `def-interceptar-sombra` | Antes sin vídeo |
| `8NMpYB6YeX0` | La casa del entrenador | `tac-pared` | |
| `q5QVVnrVuXI` | La casa del entrenador | `jue-4v3-superioridad` | |
| `bxBuV0EOh5w` | Carlos Cabezas | `jue-3v3-cambio-al-fallo` | |
| `muYmJuqr4j0` | Coach Renan (Futsal Kingdom) | `tec-posesion-dos-toques` | |
| `WRzv31ikZOs` | Entrenamiento Porteros Rafa Fernandez | `por-cruz` | |
| `GtTN6xrcTSo` | Fútbol Emotion | `por-pies-presion` | **Fútbol 11, no futsal**; lo dice la ficha. Antes sin vídeo |
| `ltrY1K8YbEA` | PLT4M | `agi-t` | **Preparación física general, no futsal**; lo dice la ficha. Antes sin vídeo |

Todos tienen correspondencia «tema»: ninguno se presenta como la demostración exacta, porque nadie ha revisado el vídeo completo contra la ficha.

**Descartados:**
- **`fatVpARpmdo`:** casi todo el vídeo es el entrenador hablando a cámara.
- **`an48M26o7uI`:** fútbol 11, en francés y repite lo de `GtTN6xrcTSo`.
- **`ISQNW46FCkY`:** en indonesio, un idioma que la app no admite, y repite el de la escalera.
- **`J1F3McHichc` y `TMgzbgnTv-c`:** duran entre 3 y 5 segundos.

## Importación de vídeos propios

En la ficha de cada ejercicio y en cada lección, «Añadir un vídeo tuyo»:

- **Formato y tamaño:** MP4 o WebM, como mucho 200 MB.
- **Datos:** título, autor, procedencia y descripción opcional.
- **Confirmación de derechos:** obligatoria.
- **Comprobaciones al guardar:**
  - que el navegador lo pueda reproducir;
  - el espacio libre;
  - si ya hay uno igual en el mismo sitio, pide confirmación (nunca sobrescribe).
- **Almacenamiento:** en la caché de vídeos del dispositivo, que no se borra al actualizar la app. No se sube a ningún sitio ni va en las copias de seguridad.
- **Reproducción:** con el reproductor del lote 120, también sin conexión.
- **Eliminar:** con confirmación previa.

Archivos: `src/lib/videos-propios.ts` y `src/components/MisVideos.tsx`.

**Cambio visible:** las lecciones sin vídeos de la app ahora muestran la sección «Míralo en vídeo» con solo «Añadir un vídeo tuyo».

## Pruebas

| Prueba | Resultado |
|---|---|
| Unitarias | 3381 pasan + 1 pendiente. Incluyen `videos-propios.test.ts` (validación, guardado, duplicado, borrado y falta de espacio) y la integridad de los 5 MP4 (tamaño, SHA-256 y licencia). |
| `tsc` | Limpio |
| Build | Correcto |

**E2E**, con el proyecto indicado y 1 worker:

| Archivo | Proyecto | Resultado |
|---|---|---|
| `videos-propios` | móvil y escritorio | 2 + 2 pasan |
| `reproductor-local` | móvil y escritorio | 3 + 3 pasan |
| `videoteca` | móvil y escritorio | 7 + 7 pasan |
| `videos` | móvil | 4 pasan |
| `lecciones` | móvil | 5 pasan |
| `offline` | móvil | 13 pasan |
| `offline-aprendizaje` | móvil | 3 pasan |
| `responsive` | móvil | 7 pasan |

La E2E de importación genera su propio vídeo de prueba (patrón de color y un tono), que está en `tests/fixtures/video-con-sonido.mp4`, y con él comprueba:

- añadir un vídeo, incluido el rechazo si no se confirman los derechos;
- reproducirlo;
- **el volumen**, porque el vídeo tiene sonido;
- la accesibilidad con axe;
- verlo sin conexión tras recargar;
- eliminarlo.

Los registros están en `registros-validacion/l121-*`.

## Pendiente

- **Tres programas de VTV sin revisar:** «22.11.2026… Torneo Apertura», «28.11.2026… Estructura y formato» y «Torneo Clausura 2026». El transcodificado a 480p del 22-11 dio 404; habría que probar con el original.
- **Pexels y Pixabay:** revisarlos a mano en el navegador.
- **Vídeo exacto:** revisar entero cada vídeo nuevo para poder marcar alguno como demostración exacta.
