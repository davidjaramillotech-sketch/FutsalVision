# Lote 121: ampliación de la videoteca (PARCIAL)

Fecha: 2026-12-15. El lote se interrumpió por el límite de uso. Este documento recoge lo hecho y lo que falta.

**No hubo push ni despliegue.** No se tocaron la IA propia, Mente y Flow, `AGENTS.md` ni `.agents/`.

## Fuentes investigadas

| Fuente | Resultado |
|---|---|
| Wikimedia Commons | Retransmisiones de «Código Futsal» (VTV) con la plantilla PD-VenezuelaGov, que se apoya en el art. 325 de la Ley Orgánica del Trabajo de Venezuela. Es la única fuente útil de fútbol sala real con permiso de descarga. |
| Internet Archive (526 resultados) | Casi ninguno declara licencia. Dos son CC BY-NC-ND (no permite modificarlos); uno es fútbol de interior con paredes; una final de 2007 marcada como dominio público solo por quien la subió. Descartados. |
| Mixkit (11 clips de fútbol sala callejero) | Su licencia prohíbe redistribuir los archivos sin modificar. La app permitiría guardar copias, así que no se usa. |
| Pexels y Pixabay | Bloquean el acceso automático (403) y sus API piden una cuenta. Sin revisar. |
| Getty, Adobe Stock, Depositphotos | Son de pago. |

## Vídeos locales incorporados en este lote

3 recortes de «Código Futsal» (VTV, 14-11-2026), sin el audio original y examinados fotograma a fotograma:

- **El pívot en el 3-1** (pizarra, 9 s): `rot-31-pivot-llegada` y `jue-pivot-apoyo`.
- **El pívot en la Liga FUTVE** (26 s, texto en pantalla): `piv-espaldas-descarga`.
- **Conducir ante defensores que se tiran** (18 s, gol real): `def-temporizar-banda`, `def-1v1-porteria` y `fin-tiro-conduccion`.

**Total:** 5 vídeos locales (2 del lote 120 y 3 nuevos) y 145 en la videoteca.

**Descartados de ese programa:**
- **4 de los 5 goles del «Top 5»:** la jugada no se identifica con seguridad.
- **Entrevistas y plató.**

## Importación de vídeos propios

En la ficha de cada ejercicio y en cada lección, «Añadir un vídeo tuyo»:

- **Formato y tamaño:** MP4 o WebM, como mucho 200 MB.
- **Datos:** título, descripción, autor y procedencia.
- **Confirmación de derechos:** obligatoria.
- **Comprobaciones al guardar:**
  - que el navegador lo pueda reproducir;
  - el espacio libre;
  - si ya hay uno igual, pide confirmación antes de duplicarlo.
- **Almacenamiento:** en la caché de vídeos del dispositivo. No se sube a ningún sitio ni va en las copias de seguridad.
- **Reproducción:** con el reproductor del lote 120.
- **Eliminar:** con confirmación previa.

Archivos: `src/lib/videos-propios.ts` y `src/components/MisVideos.tsx`.

## Pruebas

| Prueba | Resultado |
|---|---|
| Unitarias | 3376 pasan + 1 pendiente, incluida la integridad (tamaño, SHA-256 y licencia) de los 3 archivos nuevos |
| `tsc` | Limpio |
| E2E | **No ejecutadas en este lote.** `reproductor-local.spec.ts` se ha ajustado a 5 vídeos locales, sin ejecutar |
| Importación de vídeos propios | **Sin pruebas todavía** |

## Pendiente

1. Build y E2E (`reproductor-local`, `videoteca`, `lecciones`, `offline`) con los cambios.
2. Pruebas unitarias y E2E de la importación: tamaño, tipo, derechos, duplicado, borrado y volumen con un vídeo con sonido generado para la prueba.
3. Revisar cuatro programas más de VTV:
   - descargado y sin examinar, en el scratchpad de la sesión: «07.11.2026 Código Futsal - Actualidad y protagonistas…»;
   - sin descargar: «22.11.2026… Torneo Apertura», «28.11.2026… Estructura y formato» y «Código Futsal - Torneo Clausura 2026 de la Liga FUTVE».
   - La descarga a 480p del del 22.11 dio 404; hay que probar con el original.
4. Objetivo de 10 vídeos externos nuevos: no abordado.
5. Informe completo y sección en `AVANCE.md`.
