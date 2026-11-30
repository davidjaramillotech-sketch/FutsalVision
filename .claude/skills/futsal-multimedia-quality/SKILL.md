---
name: futsal-multimedia-quality
description: Valida los vídeos, animaciones y recursos multimedia de Futsal Vision. Úsala al añadir o revisar vídeos de ejercicios, subtítulos, cámara lenta, animaciones tácticas, metadatos o recursos descargables, o al comprobar que el contenido multimedia faltante se maneja bien. Comprueba existencia, integridad, duración, formato compatible con móvil y subtítulos con ffprobe. No inventa vídeos, no usa material protegido sin autorización y no valida que una demostración sea técnicamente correcta.
---

# Calidad multimedia

## Estado actual (2026-11-18)

- La app **no tiene ningún vídeo**: ningún ejercicio declara `multimedia.video`. El reproductor (`src/components/ReproductorVideo.tsx`) muestra el estado «sin vídeo» y remite a la animación o a la demostración si la hay.
- Hay 9 animaciones tácticas en SVG (`src/domain/escenas.ts`) con cámara lenta (1, 0,5 y 0,25) y modo paso a paso.
- Hay esquemas de ejercicio (`src/domain/esquemas.ts` y `esquemas-ampliacion.ts`, `multimedia.demos`): vista desde arriba de la zona real, con la orientación de cada persona, comprobados por `tests/unit/calidad-demostraciones.test.ts`. La ficha los rotula «Esquema del ejercicio · vista desde arriba» y aclara que no son vídeos.
- Hay ilustraciones del gesto (`src/domain/gestos-datos.ts`, figura articulada lateral o frontal, validada por `src/domain/gestos.ts`). La ficha las rotula «Ilustración del gesto · vista lateral/frontal».
- Una animación generada **no es una demostración técnicamente validada**: la valida un entrenador titulado.
- **Audio (Mente y Flow, 2026-11-18):** no hay ningún audio grabado. Las 7 prácticas y los 6 podcasts de `src/domain/mente.ts` tienen solo guion, que se sigue con lectura guiada o con la voz sintética del dispositivo (Web Speech, solo voces `localService`). No presentes la voz del dispositivo como un audio ni un podcast grabado. No generes archivos con voces del sistema (Windows u otras) sin una licencia que permita redistribuirlos. Si una sesión declara `audio`, el archivo debe existir en `public/` (lo exige `tests/unit/mente.test.ts`) y validarse con ffprobe (duración, códec AAC/Opus, sonoridad).

## Validar archivos de vídeo

```
python .claude/skills/futsal-multimedia-quality/scripts/check_media.py public/media
```

Solo biblioteca estándar y `ffprobe` (FFmpeg ya está instalado). Para cada vídeo (`.mp4`, `.webm`) comprueba:

| Comprobación | Criterio |
|---|---|
| Legible | `ffprobe` lo abre sin error (integridad) |
| Formato | MP4 con H.264 y AAC, o WebM con VP9/AV1: reproducibles en móvil |
| Duración | Entre 3 s y 180 s |
| Tamaño | Hasta 20 MB (aviso por encima de 8 MB: carga en móvil) |
| Resolución | Alto de 360 px como mínimo |
| Subtítulos | Pista de subtítulos o archivo `.vtt` con el mismo nombre (aviso si falta) |
| Metadatos | Aviso si falta el título |

Si la carpeta no existe o está vacía, lo dice y sale sin error: no inventa nada.

## Revisar el código multimedia

1. Todo `multimedia.video` y `multimedia.escenaId` de `ejercicios.ts` apunta a algo que existe (ya lo vigila `tests/unit/biblioteca.test.ts`).
2. El vídeo lleva controles nativos, `playsInline`, `preload="metadata"` y `aria-label`; hay control de velocidad.
3. Los subtítulos se cargan con `<track kind="subtitles" srclang="es">`. Hoy el reproductor **no** incluye `<track>`: añadirlo cuando haya vídeos con subtítulos.
4. Un vídeo que falla al cargar muestra «No se ha podido cargar el vídeo» y la alternativa (ya implementado con `onError`).
5. Ninguna animación parpadea más de 3 veces por segundo y todas se pueden recorrer paso a paso (movimiento reducido).

## Producir contenido nuevo

Distingue siempre el tipo y dilo en la ficha:

1. **Vídeo real grabado**: necesita permiso de quien aparece; sin música ni imágenes de terceros sin licencia.
2. **Animación táctica**: datos en `escenas.ts`; ya existe.
3. **Animación de técnica corporal**: requiere un modelo con esqueleto; Blender está instalado pero no hay modelos. Sin revisión de un entrenador, no es una demostración técnica.
4. **Renderizado programático**: Remotion puede producir vídeos de las animaciones tácticas; en Claude Code está su plugin de skills, pero el paquete no es dependencia del proyecto (instalarlo requiere autorización). Validar el resultado con `check_media.py`.

## Límites

No genera ni descarga vídeos. No valida la corrección técnica del gesto. No modifica archivos.
