# Lote 122: videoteca, derechos y ampliación

Fecha: 2026-12-16. Continúa el lote 121 (commits `45383fb` y `b79afe5`).

**No hubo push ni despliegue.** No se tocaron la IA propia, el selector de entrenadores, Mente y Flow, `AGENTS.md` ni `.agents/`, y no hubo llamadas a Gemini.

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
