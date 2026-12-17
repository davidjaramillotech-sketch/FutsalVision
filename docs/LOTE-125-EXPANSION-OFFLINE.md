# Lote 125: expansión de la videoteca sin conexión

Fechas: 2026-12-16 y 2026-12-17. Rama `main`; parte de `a907b42`, comprobado.

**No hubo push ni despliegue.** No se tocaron Mente y Flow, el audio, `AGENTS.md`, `.agents/`, `.gitignore`, la IA propia ni el selector, y no hubo llamadas a Gemini. Nadie ha sido contactado.

## 0. Qué incluían las cifras del lote 124

Las categorías son **excluyentes**: 216 = 170 insertados + 42 enlaces + 4 locales. Los 4 locales **no** estaban dentro de los 170. Ahora el informe del lote 124 lo aclara.

## 1. Resultado medido

| Categoría | Cantidad | Qué significa |
|---|---|---|
| Total de recursos | **217** | Cada recurso se cuenta una sola vez |
| **A.** Se reproducen dentro de la app con Internet | **175** | 170 con el reproductor oficial de YouTube (todos comprobados en el lote 124) y 5 alojados por la app |
| Solo enlace a su plataforma | **42** | FIFA Training Centre, The FA, TikTok y 13 de YouTube bloqueados por su titular |
| **B.** Se pueden descargar legalmente | **5** | Los mismos que C: licencia que permite copiarlos y redistribuirlos |
| **C.** Incorporados al almacenamiento de la app (`public/media`) | **5** (1 nuevo) | 2 de Real Madrid (CC BY 3.0) y 3 pizarras de VTV (dominio público) |
| **D.** Guardados en el dispositivo | Depende del dispositivo | En la prueba real se guardaron **5 de 5** y se vieron sin conexión tras cerrar el navegador. Nada se guarda solo |
| **E.** Vídeos propios | Los que importe cada persona | En las pruebas se importaron y borraron 5 (vídeo de prueba generado por el proyecto) |
| Vídeos nuevos que se ven sin conexión en este lote | **1** | La pizarra «El ala en el 3-1» |
| Vídeos con licencia verificada | **217** | 3 de dominio público, 2 Creative Commons, 170 de reproducción oficial permitida (comprobada) y 42 solo enlace. Ninguno con derechos desconocidos |
| Vídeos pendientes de autorización | **0 solicitados** | 12 posibles colaboradores registrados, ninguno contactado (`docs/COLABORADORES-VIDEO.md`) |
| Ejercicios con algún vídeo | 161 de 186 | 132 con vídeo que se reproduce en la app; **6 con vídeo que se ve sin conexión** (5 antes) |
| Lecciones con algún vídeo | 39 de 40 | 39 que se reproducen en la app; **6 con vídeo que se ve sin conexión** |

**La conclusión, sin rodeos:** después de investigar a fondo, solo se ha podido incorporar **1 vídeo nuevo que se ve sin conexión**. No hay más vídeo de fútbol sala que se pueda alojar legalmente en las fuentes accesibles. El crecimiento real depende de autorizaciones de los autores o de que la persona revise a mano Pexels y Pixabay.

## 2. Fuentes investigadas

| Fuente | Consulta o método | Resultado |
|---|---|---|
| Wikimedia Commons, VTV | Recorrido de `Category:Videos of futsal` y de las fichas de los 7 programas de «Código Futsal» | 5 programas no revisados antes. Descargados en 360p (clausura, cabarcas, actualidad, apertura y balance) y originales (Apertura del 21-11 y 28-11), con huella SHA-1 igual a la de Commons. Revisados en hojas de fotogramas cada 10 s |
| — Apertura (21-11) | «Conociendo de futsal», 16:00-16:30 | **Pizarra «El ala»**, grafismo propio de VTV: **incorporada** |
| — Clausura | Revisión completa | Ruedas de prensa, entrevistas y formato del torneo; sin pizarras |
| — Cabarcas | Revisión completa | «Conociendo de futsal» con textos sobre el preparador físico y el ayudante técnico; sin interés para los ejercicios |
| — Balance | Revisión completa | Estudio, entrevistas y goles; sin pizarras |
| — 28-11 | Revisión completa del original | «Conociendo de futsal» sobre el formato de la competición; sin interés para la técnica |
| — Actualidad (sin fecha) | — | Es el programa del 07-11, ya revisado (descarga incompleta, descartada) |
| Wikimedia Commons, fútbol | `Category:Videos of association football` (18 categorías, unos 320 vídeos) | Partidos, ruedas de prensa y archivo histórico. El único entrenamiento, «Girls football training» (CC BY-SA 3.0, 9 s), no enseña nada concreto. Las categorías de entrenamiento y porteros no existen |
| Pexels | Licencia: permite usar y modificar dentro de una obra mayor (una app con la ficha); prohíbe revender o redistribuir en otros bancos | Su web responde 403 al acceso automático (lote 123), y los buscadores no indexan sus vídeos de fútbol sala. **No se pudo encontrar ni descargar nada.** |
| Pixabay | Licencia: uso libre; prohíbe distribuir de forma *standalone*; incorporarlo a una app es uso permitido según su FAQ | Mismo bloqueo; sin resultados en buscadores |
| Mixkit | Licencia | Sigue descartado: prohíbe poner los archivos a disposición de terceros, y la app permite guardarlos |
| Vimeo CC | — | 403 en la web y 401 en la API (lote 123) |
| Internet Archive | `title:(futsal)`, «futbol sala», «futebol de salao» e «indoor soccer» con licencia CC (lote 124) | Nada válido: NC, ND, fuera del fútbol sala o sin valor didáctico |
| DVIDS (dominio público de EE. UU.) | Búsqueda de fútbol sala | Un único vídeo de recurso de un amistoso, sin valor didáctico |
| Federaciones (FIFA, UEFA y nacionales) | Lotes 120-124 | Todos los derechos reservados; FIFA además bloquea su «11+» en otras apps. Haría falta una solicitud formal |
| YouTube, TikTok, Instagram y Facebook | — | Solo sirven para identificar autores; no se descarga nada de ellas |

## 3. Vídeo incorporado

| Recurso | Fuente | Licencia y evidencia | Recorte | Archivo | Relación |
|---|---|---|---|---|---|
| `local-futsal-ala-funciones-3-1` | VTV, «Código Futsal \| Torneo Apertura de Futsal 2 rumbo al ascenso», 21-11-2026, en Wikimedia Commons (origen: canal oficial de VTV, `oVLSL0AHLCE`) | Dominio público (PD-VenezuelaGov, art. 325 LOTTT; la plantilla incluye las empresas del Estado). Solo grafismo propio del programa, sin imágenes de partido. Atribución a VTV | Segundos 972,0-978,6 del original de 1920 × 1080 (SHA-1 `ca861f13…` = Commons); sin el audio original | `public/media/futsal-ala-funciones-3-1.mp4`: 640 × 360, H.264, 6,6 s, 316.091 bytes, SHA-256 `7b5fedd4…` | Ejercicio `des-aislar-ala` y, a través de él, la ficha «Ala» de la guía táctica |

- **Qué se ve:** el ala marcada en la banda del 3-1 y sus funciones: desborde y 1 contra 1, generar juego en banda e ida y vuelta constante.
- **Tipo:** demostración parcial; es una ilustración, no una jugada.
- **Limitación:** algunos números del dibujo se repiten; lo que importa es la posición marcada «ALA».

**Grafismo descartado:**
- **Clausura y 28-11:** gráficos del formato del torneo, sin valor para entrenar.
- **Cabarcas:** textos sobre el preparador físico.
- **Imágenes de partido:** su productor no consta (lote 122).

## 4. Vídeos propios: más relaciones

- **Fichas de la guía táctica** (posiciones, sistemas, conceptos y balón parado): también tienen «Añadir un vídeo tuyo», además de los ejercicios y las lecciones. Ejemplo: tu pívot de espaldas, en la ficha «Pívot».
- **«En este dispositivo»**, en la videoteca: cada vídeo propio enlaza a su ejercicio, lección o ficha.

**Comprobado de nuevo:**
- importar MP4 y WebM, con límite de 200 MB y control de espacio, duplicados y derechos;
- reproducir con volumen;
- ver sin conexión tras cerrar y abrir el navegador;
- borrar con confirmación.

**Privacidad:** el archivo se queda en la caché del dispositivo y no se sube a ningún sitio.

**Grabar desde la app** no se ha construido: el navegador del móvil ya permite grabar al elegir el archivo, y no se justifica un sistema propio.

## 5. Solicitudes de autorización

En `docs/COLABORADORES-VIDEO.md` están:
- un registro de 12 posibles colaboradores (entrenadores, academias, clínicas, VTV y Liga FUTVE), con especialidad, vídeos ya integrados, fuente oficial, vía de contacto pública, permiso necesario y estado;
- el modelo de solicitud en **español e inglés**;
- el procedimiento para cuando llegue una autorización.

**Estado de todos:** «Sin contactar». No se envía nada sin la aprobación expresa del responsable.

## 6. Pruebas

| Prueba | Resultado |
|---|---|
| Unitarias | **3386 pasan** + 1 pendiente. La de derechos exige que de VTV solo se alojen pizarras (ahora 3) |
| Integridad del nuevo MP4 | Tamaño, SHA-256 y licencia, en `videos-locales.test.ts` |
| `tsc` | Limpio |
| ESLint, en los archivos tocados | Limpio |
| Build | Correcto |

**E2E**, una a una con 1 worker:

| Archivo | Proyecto | Resultado |
|---|---|---|
| `videoteca-sin-conexion-real` | móvil y escritorio | Pasa; detalle abajo |
| `descargas` | móvil y escritorio | 3 + 3 pasan |
| `reproductor-local` | móvil | 3 pasan |
| `reproductor-local` | escritorio | Primera ejecución: 1 fallo por tiempo agotado esperando al service worker. Repetida: 3 pasan |
| `videos-propios` | móvil y escritorio | 3 + 3 pasan, con la prueba nueva de la ficha de la guía |
| `guia-tactica` | móvil y escritorio | 5 + 5 pasan |
| `guia` | móvil | 6 pasan |
| `centro-tactico` | móvil | 24 pasan |
| `videoteca` | móvil y escritorio | 7 + 7 pasan |
| `videos` | móvil | 4 pasan |
| `lecciones` | móvil | 5 pasan |
| `offline` | móvil | 13 pasan |
| `offline-aprendizaje` | móvil | 3 pasan |
| `responsive` | móvil y escritorio | 7 + 7 pasan |

**La prueba real sin conexión:**
1. Guarda los **5** vídeos autorizados e importa uno propio con sonido.
2. Cierra Chromium por completo.
3. Lo abre con el mismo perfil y sin red desde el inicio.
4. La videoteca carga y dice «5 de 5».
5. El vídeo de portero, la **pizarra nueva del ala** y el propio se reproducen, se pausan, avanzan y retroceden.
6. El audio del propio suena.
7. El propio se borra sin conexión.

**Incidencias:**
- **Selector de la guía:** el formulario de vídeos propios dentro de la ficha añade un segundo `<details>`. Tres pruebas buscaban el único `<details>` de la ficha y fallaron; ahora usan `:scope > article > details`.
- **Fallo inicial de `videos-propios` en móvil:** coincidió con una descarga pesada en paralelo. Repetida, pasa.
- **Espera al service worker:** a veces se agota con el equipo cargado (también en el lote 124). Al repetir, pasa.

Registros en `registros-validacion/l125-*`.

## 7. Limitaciones y próximas oportunidades

1. **Autorizaciones de autores.** Es lo que más vídeo sin conexión puede dar. Los mejores candidatos son José Antonio Valle (pizarras cortas), Futsal Training (fútbol sala real en pista) y La casa del entrenador. El paso siguiente es que el responsable apruebe enviar las solicitudes.
2. **Pexels y Pixabay revisados a mano.** Si la persona descarga desde el navegador un vídeo de fútbol sala con licencia de Pexels o Pixabay y lo pasa, se comprueba la licencia, se convierte y se incorpora con la misma cadena.
3. **Más pizarras de VTV.** Revisar los programas nuevos de «Código Futsal» que vayan llegando a Commons; la sección «Conociendo de futsal» es la que tiene grafismo útil.
4. **Animaciones propias.** Las jugadas de la cancha táctica podrían convertirse a MP4. Serían material propio sin problemas de derechos, pero esas jugadas ya funcionan sin conexión como animación. Queda pendiente decidir si aporta.
