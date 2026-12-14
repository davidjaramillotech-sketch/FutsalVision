# Biblioteca audiovisual (lotes 90–110)

Estado verificado el 2026-12-09; el manifiesto completo se volvió a comprobar el 2026-12-13 (§11). El manifiesto vive en `src/domain/videos.ts` y lo vigila `tests/unit/videos.test.ts`.

## 1. Auditoría de la biblioteca

184 ejercicios: táctica 64, técnica 25, finalización 23, portero 23, fuerza 13, movilidad 11, regate 10, agilidad 6, velocidad 5 y resistencia 4.

- **Con ayuda visual propia** (animación de cancha, esquema desde arriba o ilustración del gesto): 166.
- **Sin ninguna ayuda visual: 18.** Son los que más necesitan ver el movimiento real:
  - Físico y prevención: `fis-prevencion-aterrizajes`, `fis-prevencion-aductores`, `fis-potencia-saltos-horizontales`, `fis-coordinacion-escalera`, `fis-coordinacion-carrera`, `fis-estabilidad-antirrotacion-banda`, `fue-sentadilla-bulgara`.
  - Recuperación: `rec-movilidad-columna`, `rec-cadera-90-90`.
  - Portero: `por-caidas`, `por-borde-area-tres-segundos`, `por-leer-primer-toque-media-distancia`, `por-linea-meta-dos-opciones`.
  - Táctica: `def-presion-cruce-conduciendo`, `def-presion-bloque-bajo-pase-banda`, `def-bloque-medio-franjas`, `jue-pivot-salida-por-zonas`, `jue-salida-tres-pases-bloqueo`.
- **Prioridad pedagógica para vídeo real:** primero los gestos corporales que un esquema no representa bien (aterrizajes, sentadilla a una pierna, Copenhague, caídas del portero, movilidad); después la técnica individual con balón. Para la táctica, la animación de cancha suele explicar mejor que un vídeo.

## 2. Derechos: qué se puede hacer con cada vídeo

| Modalidad | Cuándo | Qué hace la app |
|---|---|---|
| `insercion` | La plataforma permite insertar el vídeo con su reproductor y el autor no lo ha desactivado | Muestra el reproductor oficial de YouTube (`youtube-nocookie.com`) solo cuando la persona pulsa «Ver el vídeo» |
| `enlace` | Solo se puede enlazar (por ejemplo, las páginas del FIFA Training Centre) | Enlace a la página original |
| `local` | Licencia o autorización escrita que permita copiar y distribuir el archivo | Archivo en `public/media`, validado con `check_media.py` |

- **Hoy no hay ningún vídeo alojado** (`local`): ningún recurso encontrado tiene licencia que permita descargarlo y distribuirlo. La prueba lo exige.
- **Evidencia del permiso de inserción:** las Condiciones de Servicio de YouTube permiten mostrar un vídeo con el reproductor insertado; el servicio oEmbed de YouTube responde 200 si el autor permite la inserción y 401 si la desactivó. Se comprobó para cada vídeo el 2026-12-09.
- **Nada se descarga, recorta ni copia.** No se elude ninguna protección.

## 3. Manifiesto (24 vídeos integrados, 27 ejercicios)

Cada registro incluye: id, ejercicios, título en español, título original, autor y canal (de oEmbed), URL, plataforma, idioma, duración, licencia, evidencia del permiso, fecha de verificación, modalidad, atribución, restricciones, estado y correspondencia.

- **15 vídeos de divulgación que ya eran fuentes** (S33–S47): su contenido se estudió por la transcripción automática; **las imágenes no las ha revisado nadie del proyecto**. Canales: La casa del entrenador, DT Gabriel Villalba, Análisis Portero Futsal, Filó Futsal (portugués), Futsal Training, André Caro Futsal (inglés) y Arcomania.
- **9 vídeos del programa «11+» de FIFA** (canal oficial `@fifa`, lista «The "11+" Warm-up»):
  - Parte 11c, sentadilla a una pierna → `fue-sentadilla-bulgara`.
  - Parte 12a, saltos verticales, y parte 15, apoyo y cambio de dirección → `fis-prevencion-aterrizajes`.
  - Parte 14, zancadas largas → `fis-potencia-saltos-horizontales`.
  - Lote 94: partes 7a y 8a, plancha frontal y lateral → `fis-core-planchas`; 9a, isquiotibiales → `fis-prevencion-nordico`; 10a, equilibrio a una pierna → `fis-equilibrio-unipodal`; 12b, saltos laterales → `fis-pliometria-laterales`. Se eligió el nivel 1 (a) de cada ejercicio, salvo los saltos laterales, que en el 11+ son el nivel 2.
  - La correspondencia entre número de parte y ejercicio sale del índice del manual del 11+ (ejercicios 7–12 con tres niveles a, b y c; 13–15 de carrera), consultado en copias secundarias del manual. Los vídeos no tienen descripción. Las imágenes tampoco se han revisado.
- **Correspondencia:** todos son «tema» (tratan el gesto o la idea con otro montaje). La ficha lo dice: no son la demostración del ejercicio ni los ha revisado un entrenador de Futsal Vision.

### Candidatos pendientes (no integrados)

| Ejercicio | Candidato | Por qué queda pendiente |
|---|---|---|
| `fis-prevencion-aductores` (Copenhague corto) | Vídeos de fisioterapeutas en YouTube (p. ej. The MSK Physio, «Copenhagen raise») | Canales clínicos sin verificar y sin revisión visual; el «sideways bench» del 11+ (parte 8) es parecido pero no es el Copenhague |
| `por-caidas`, `rec-movilidad-columna`, `rec-cadera-90-90`, `fis-estabilidad-antirrotacion-banda`, `fis-coordinacion-*` | Sin fuente oficial encontrada | Buscar en federaciones (RFEF, The FA) y en el manual de porteros de FIFA |
| Ejercicios del FIFA Training Centre (S25–S32) | Las páginas oficiales incluyen vídeo | Solo `enlace`: no hay permiso de inserción; las fuentes ya enlazan esas páginas |

## 4. Integración en la ficha

- Sección «Vídeo»: si el ejercicio tiene vídeos integrados, una tarjeta por vídeo (título, título original si difiere, canal, plataforma, duración, idioma y «Qué mirar»). Si no, el estado vacío de siempre, que remite a la animación o la demostración.
- **Privacidad:** hasta pulsar «Ver el vídeo» no se pide nada a YouTube, ni siquiera la miniatura (por eso no hay miniatura previa). El reproductor usa el dominio sin cookies y `rel=0`.
- **Un solo reproductor a la vez** por ficha. Enlace «Abrir en YouTube» con `noopener noreferrer`.

## 5. Offline e infraestructura

- **Vídeos externos:** necesitan conexión y la ficha lo dice. Sin conexión, el botón se desactiva y aparece «Sin conexión: este vídeo no está disponible». No se prometen sin conexión.
- **El service worker no toca los vídeos:** solo guarda peticiones GET del mismo origen, así que el reproductor de YouTube nunca entra en la caché ni en la precarga.
- **Vídeos propios (cuando los haya):** propuesta para un lote futuro, sin hacer:
  - archivos cortos (3–180 s, hasta 8 MB, H.264/AAC o WebM) en `public/media`, validados con `check_media.py`;
  - fuera de la precarga del service worker (que hoy limita a 6 descargas simultáneas); descarga solo a petición, en una caché aparte con nombre versionado, con botón para borrarla y el espacio usado a la vista (`navigator.storage.estimate`);
  - comprobar la reproducción sin conexión en el E2E de offline.
- **Costes:** con vídeos insertados el alojamiento y la transferencia los pone YouTube, sin coste para el proyecto. Alojar vídeos propios en el mismo despliegue sube la transferencia; no se ha cambiado de proveedor ni activado ningún servicio.

## 6. Pendientes

- Revisión visual de cada vídeo por una persona del proyecto o un entrenador titulado, para poder marcar alguno como «exacta».
- Volver a comprobar la inserción (oEmbed) antes de cada publicación: un autor puede retirar o bloquear un vídeo. Estado «enlace no disponible» si falla.
- Autorizaciones escritas de autores para alojar vídeos propios o grabar demostraciones originales con permiso de quien aparece.

## 7. Lote 98: porteros (enlaces al FIFA Training Centre), guía para aprender y filtro

- **6 recursos más, en modalidad `enlace`** (el reproductor de FIFA no se puede insertar): la página «Goalkeeper techniques» (6 tutoriales: desplazamientos defensivos, blocaje, paradas aéreas, despejes, saque con la mano y tiro) y 5 sesiones de porteros de Antonio García (borde del área, línea de meta, tiros de media distancia, tiros frontales y blocar y seguir jugando). Cada página respondió 200 y tiene módulos de vídeo; las imágenes no se han visto.
  - Ejercicios: `por-desplazamientos`, `por-arco-posicion`, `por-salir-volver`, `por-blocaje`, `por-saque-mano`, `por-borde-area-tres-segundos`, `por-linea-meta-dos-opciones`, `por-leer-primer-toque-media-distancia`, `por-desvio-banda` y `por-blocar-sacar`. Los tres primeros de sesión son las mismas sesiones FIFA en las que se basan esos ejercicios (S53–S55).
- **Total del manifiesto:** 30 recursos (24 vídeos insertables de YouTube y 6 enlaces a FIFA) en 37 ejercicios.
- **Aprender con el vídeo** (`domain/guia-video.ts`): bajo los vídeos, «Mientras lo ves, y luego al practicarlo»: errores que debes saber reconocer, cómo saber si lo haces bien (lo observable de su competencia) y qué hacer cuando ya te salga (la progresión). Sale de la ficha; no describe lo que muestra el vídeo.
- **Arquitectura compartida:** un solo manifiesto (`videos.ts`) con la procedencia y los derechos de cada recurso; la biblioteca y el entrenador lo consultan por id de ejercicio, sin duplicar datos.
- **Biblioteca:** filtro «Con vídeo o enlace a vídeo».
- **Entrenador propio:** en los ejercicios que recomienda dice «con vídeo de otro autor en la ficha» solo si el manifiesto lo tiene.

## 8. Lote 99: técnica individual y sistemas (sesiones oficiales de FIFA)

- **Revisadas:** las 7 sesiones del FIFA Training Centre que ya eran fuentes (S25–S28 y S30–S32).
- **Verificadas e integradas como enlace (6):** control bajo presión (4 ejercicios), regatear para superar a un rival, pasar para avanzar, tirar en espacios reducidos, sistema 1-3 y sistema 3-1 (papel del pívot). Cada página respondió 200 y tiene 2 módulos de vídeo.
- **Descartada:** «4-0 system: creating space in behind» (S32): la página no tiene ningún módulo de vídeo detectable.
- **Reutilización:** el registro admite `jugadas` además de `ejercicios`. La sesión del 3-1 aparece en las jugadas «Pívot: proteger, girar y tirar» y «3-1: circular, pívot y llegada» de la cancha, con la misma tarjeta y los mismos datos de procedencia (`videosDeJugada`).
- **Criterio de la auditoría corregido:** un vídeo complementario no rebaja a «pendiente de mejorar» un ejercicio que ya se entiende con su animación.
- **Total del manifiesto al cerrar el lote 99:** 36 recursos (24 insertables de YouTube y 12 enlaces a FIFA) en 45 ejercicios y 2 jugadas. El total actual está en el §9.


## 9. Lote 107: videoteca, 30 vídeos nuevos y vídeos en las lecciones (2026-12-10)

### Verificación

- **Todo el manifiesto se volvió a comprobar el 2026-12-10.** Los 24 vídeos de YouTube que ya había respondieron oEmbed 200, `playableInEmbed: true` y estado OK. Las 12 páginas de FIFA respondieron 200. No había ningún enlace roto.
- **Cómo se verifica cada vídeo nuevo**, con un script que no descarga nada:
  - oEmbed: que existe, el canal y que la inserción está permitida;
  - la página pública: que se puede insertar, su estado, su duración, la fecha de publicación y la descripción.
- **«Qué mirar» se ha escrito a partir del título y de la descripción del autor** (capítulos incluidos). Las imágenes no las ha revisado nadie del proyecto. Todos tienen correspondencia «tema»: tratan la idea, no son la demostración del ejercicio.

### 30 vídeos integrados

Todos son de YouTube, insertables y con conexión. Están en español salvo uno en inglés.

| Bloque | Vídeos (canal) |
|---|---|
| Táctica ofensiva | Sistema 4-0: conceptos; Sistema 4-0: tres tareas; El 3-1 y el pívot; Fases del ataque; Bloqueo: tipos y gestos; Dos ejercicios de bloqueo; Jugar con pívot: tres tareas; Ataque 5 contra 4 con portero-jugador; Tercer hombre; Segundo palo: tres ejercicios (La casa del entrenador) · Sistemas 4-0 y 3-1; Saque de banda «aparición en banda» (Futsal Training) · Dualidades: paralela, pared, diagonal y pívot (Damian Castells) · El 4-0 explicado por Zego; Toma de decisiones, ponencia de Lluís Bernat (Carlos Cabezas Futsal) · El pívot protege el balón de espaldas, en inglés (James Moore) |
| Táctica defensiva | Cómo defender el 4-0; Defensa 2-1-1 (en Y); Transiciones y repliegues; Dos tareas de 1 contra 1; Siete pautas para defender el 1 contra 1 (La casa del entrenador) · Defensa individual: pros y contras (Jorge Palos) · La defensa del pívot, charla de Sergio Gargelli (Carlos Cabezas Futsal) |
| Técnica individual | Control orientado: recibir y percibir; Dos tareas de control orientado; Dominar el 1 contra 1; Dos ejercicios de conducción (La casa del entrenador) · Técnica analítica de conducción (Futsal Training) · Proteger el balón con el cuerpo (Futsalife Tv) |
| Porteros | Fundamentos: la cruz (Análisis Portero Futsal) |

### Descartados y por qué

| Candidato | Motivo |
|---|---|
| «Cómo entrenar la defensa en zona» (Acadef Fútbol) | No consta que sea fútbol sala; podría ser fútbol 11 |
| «Selección Española: perfil, control orientado y pase» (Toplidercoach) | No consta que sea fútbol sala y la descripción promociona una aplicación |
| «Aprende a conducir pisando hacia atrás» (Fútbol 3M) | Canal de fútbol 11 |
| «Great futsal technique pivot: shielding» (Sergio Gargelli) | Recopilación de jugadas de partidos de terceros: derechos dudosos |
| Jugada de banda de 6 s (Jose Antonio Valle) | Sin explicación |
| «Sergio Mullor: la finalización en el fútbol sala» | El vídeo ya no existe (oEmbed 404) |
| Otros sobre 4-0, 5 contra 4, pívot o defensa individual | Repetían un tema ya cubierto por un vídeo mejor documentado |

### Integración (sin duplicar datos)

- **Vídeos en las lecciones** (`videoteca.ts → videosDeLeccion`): salen de la jugada y de los ejercicios de cada lección, sin otra lista que mantener. Se muestran hasta 3 en la sección «Míralo en vídeo».
  - Ahora tienen vídeo 38 de las 40 lecciones. Antes no lo mostraba ninguna, porque la lección no tenía esa sección.
  - Quedan sin vídeo «Pasa a la pierna que toca» y «Gestionar el final», que es de reglamento.
- **Videoteca** (`/biblioteca/videos`):
  - Reúne todos los recursos, del más sencillo al más avanzado; a igual nivel, por bloque (técnica, ataque, defensa, porteros y físico) y, dentro del bloque, del más corto al más largo. La revisión visual del cierre mostró que, ordenando solo por duración, 9 de las 10 primeras tarjetas eran partes del calentamiento «11+» en inglés.
  - Filtros: bloque (técnica, ataque, defensa, porteros y físico), nivel (iniciación, intermedio y avanzado), dónde se ve (en la app o en la web del autor) y buscador sin acentos.
  - Cada tarjeta enlaza hasta 2 lecciones y 3 ejercicios relacionados.
  - Se pagina de 10 en 10, para que el móvil no cargue 66 tarjetas de golpe.
  - Se accede desde la biblioteca y desde Academia.
- **Corrección de contenido:** la lección «Portero-jugador» no llevaba a su jugada ni a su ejercicio, aunque los dos existían. Ahora tiene `escenaId: "portero-jugador-5v4"` y `jue-portero-jugador`.
- **Tarjeta compartida** (`TarjetaVideo`): la ficha, la lección y la videoteca usan la misma, y el aviso sin conexión dice qué sigue funcionando en cada pantalla.

### Offline

- La pantalla de la videoteca se precarga con el resto de la app y funciona sin red: se puede buscar y leer qué enseña cada vídeo, y avisa de que no se puede ver.
- Los vídeos no se guardan nunca en el dispositivo y el service worker no los toca. No hay vídeos propios ni con licencia de descarga: la sección de vídeos propios de arriba sigue siendo una propuesta.

### Totales

- 66 recursos: 54 insertables de YouTube y 12 enlaces a FIFA.
- Por bloque: técnica 15, ataque 19, defensa 12, porteros 10 y físico 10.
- Por nivel: iniciación 24, intermedio 28 y avanzado 14.
- Ejercicios con vídeo: 79 de 184 (42,9 %); antes, 45 (24,5 %).
- Auditoría audiovisual: clase 1, de 23 a 22; clase 2, de 53 a 45.
  - Son los valores que genera `auditoria-audiovisual.ts`; las tres tablas de `AUDITORIA-AUDIOVISUAL.md` (resumen, cobertura por categoría y los 184 ejercicios) suman lo mismo. La clase 2 cuenta los ejercicios a los que falta el vídeo muy recomendable (45). Otros 20 que también lo necesitan ya tienen un vídeo relacionado y están en la clase 4: en total, 65 ejercicios necesitan ese vídeo.
  - La clase 1 apenas baja porque son gestos corporales (caídas del portero, Copenhague, movilidad) para los que no se ha encontrado una fuente fiable de fútbol sala.

### Cierre técnico (2026-12-11)

- **Recuentos comprobados contra el código:**
  - 66 recursos integrados (54 insertables y 12 enlaces), con ids y URL únicos;
  - por bloque: 15, 19, 12, 10 y 10; por nivel: 24, 28 y 14;
  - 79 de 184 ejercicios y 38 de 40 lecciones con vídeo;
  - clase 1: 22; clase 2: 45.
- **Relaciones:**
  - todos los vídeos de una lección salen de su jugada o de sus ejercicios, y la relación es simétrica;
  - ningún enlace apunta a un ejercicio o una jugada que no exista;
  - los filtros de bloque, nivel y modalidad suman siempre 66.
- **Revisión visual real** (navegador, 390 y 1280 px, build de producción): videoteca, lección con varios vídeos, lección «Portero-jugador», biblioteca y Academia, con red y sin ella. Cambios:
  - Orden de la videoteca: ahora también por bloque (ver arriba).
  - Una tarjeta sola usaba el plural («No son… úsalos… Necesitan»). Ahora usa el singular, en la ficha y en la lección.
  - El aviso sin conexión prometía «la demostración de la ficha» o «la animación de la lección», y algunas fichas y lecciones no la tienen. Ahora dice «La explicación de la ficha/lección sí».
  - Texto de ayuda del buscador más corto: se cortaba a 390 px.
  - Videoteca tiene en Academia su propio icono (reproducir), en lugar del de la biblioteca.

## 10. Lote 109: otras plataformas (2026-12-11)

### Verificación

- **Todo el manifiesto anterior se volvió a comprobar el 2026-12-11:** los 54 vídeos de YouTube respondieron oEmbed 200, `playableInEmbed: true` y estado OK (con la misma duración); las 12 páginas de FIFA, 200. Ninguno roto.
- **Cómo se comprueba cada plataforma** (sin descargar nada):
  - **YouTube:** oEmbed y página pública, como en el lote 107.
  - **The FA (The Boot Room):** la página responde 200 y contiene los vídeos. Están en Vimeo con la inserción limitada a la web de la federación: el oEmbed de Vimeo devuelve `domain_status_code: 403`. Por eso solo se enlazan.
  - **TikTok:** la página pública de la publicación (`statusCode` 0, no privada, autor, fecha y duración). **El oEmbed de TikTok no sirve:** responde 200 incluso con un id inventado.
  - **Instagram y Facebook:** su oEmbed exige una clave de Meta y las páginas piden sesión. Solo se pudo leer el texto público de tres vídeos de Facebook; ninguno pasó el filtro (ver descartados).
- «Qué mirar» sale de la descripción del autor o de la página oficial. Las imágenes no las ha revisado nadie del proyecto: todos son «tema».

### Qué se puede hacer con cada tipo

| Tipo | Plataformas | Qué hace la app |
|---|---|---|
| 1. Insertable | YouTube | Reproductor sin cookies, solo al pulsar «Ver el vídeo» |
| 2. Solo en su plataforma | FIFA Training Centre, The FA | Tarjeta con «Ver en FIFA Training Centre / The FA» |
| 3. Enlace que puede caducar | TikTok | Tarjeta con «Ver en TikTok» y el aviso de que la publicación puede desaparecer o pedir sesión. TikTok sí permite insertar, pero su reproductor carga código de TikTok y no tiene modo sin cookies: la app solo enlaza |
| 4. Con licencia de descarga | Ninguna encontrada | Sigue sin haber vídeos `local` |

### 21 recursos nuevos

| Plataforma | Recursos |
|---|---|
| YouTube (4) | Dos ejercicios de porteros con su ficha escrita (Jose Antonio Valle, publicados también en el blog de Fútbol Emotion) · Movimientos básicos y rodado de suela, nivel 1, de US Youth Futsal con Keith Tozer (canal Senda) |
| The FA (8) | Fundamentos del portero, calentamiento técnico y activación del portero (Tony Elliott) · ¿Presionar o cubrir? (Mike Skubala, seleccionador inglés) · Defender en inferioridad 1 contra 2 (Luis de Barros) · Posesión y contraataque (Julie Callaghan) · Pase, recepción y combinaciones (Pete Sturgess) · Crear y aprovechar espacios (Ian Bateman) |
| TikTok (5) | Tiro de puntera y tres ejercicios; movimiento «Dicesar», del 2-2 al 3-1 (André Caro) · Dos 2 contra 2 simultáneos (HassFutsal) · Reacción y achique en cruz (cristian.mieles12) · Controlar con la suela (Neide Oliveira) |
| FIFA Training Centre (4) | Preparación física: activación de agilidad y velocidad, pases con varios balones, resistencia anaeróbica con un juego de posesión y la entrevista a Gary Phillips |

### Descartados y por qué

| Candidato | Motivo |
|---|---|
| Futsal Training YT, «Salida de presión 2-2» y «3-1» (TikTok, 45 s) | Sin explicación: solo el título |
| André Caro: pase fantasma, segundo palo, step-overs, tiro (TikTok, 5–59 s) | Fragmentos sin explicación o promocionales; otro anuncia rodilleras |
| DT Gabriel Villalba, «Movimientos en futsal» (TikTok) | La publicación no dice qué enseña |
| El blog de mangel, porteros (TikTok) | Montaje sobre vídeo de otro (*green screen*): derechos dudosos |
| Publicación de pases y paredes (TikTok) | Publicada por una cuenta distinta de la que la firma: posible copia |
| e5tiven: defensa individual y defensa en Y (TikTok) | Repiten temas ya cubiertos por vídeos más completos |
| Sergi_futsal: vendajes y reglas del portero (TikTok) | No es entrenamiento ni encaja con ningún ejercicio |
| Inttactic, La pizarra de toque, Sergio Salaberry, Nic.fut (TikTok) | Fútbol 11 o 7, no fútbol sala |
| Joey Sports Futsal, «3-1 rotation» (Vimeo, 30 s) | Sin explicación |
| Otros de Vimeo (Futsal Terra, «What the Futsal», FIFA *brand film*, partidos) | Resúmenes, promoción o anuncios, sin valor didáctico |
| «Curso de lecciones tácticas» (Facebook) | Promociona un curso de pago |
| «Micro análisis: giro» (Facebook) | Imágenes de partido de origen no aclarado |
| Diario Olé, «Entrenamiento de un arquero de futsal» (Facebook) | Vídeo ajeno sin autor ni explicación |
| The FA, «Mastering the ball» (3 sesiones) | La página no tiene vídeo |
| The FA, «individual and combination play» | No es de fútbol sala |
| J. A. Valle, «Sesión nº 1» (YouTube) | Sin descripción |
| US Youth Futsal, niveles 2 y 3 | Progresiones del mismo ejercicio: se enlaza el nivel 1 y el texto remite al canal |
| Instagram (Reels) | El buscador no las indexa y la plataforma exige sesión: ningún candidato verificable |
| Clubes (ElPozo, Inter, Barça) y RFEF | Solo resúmenes de partidos y noticias, sin ejercicios explicados en abierto |
| Football Australia | Sus vídeos de sesiones son de fútbol, no de fútbol sala |

### Integración

- **Un solo manifiesto** (`videos.ts`): nuevas plataformas `the-fa` y `tiktok`, `NOMBRE_PLATAFORMA` y el campo `puedeCaducar`. La videoteca, las fichas, las lecciones y las jugadas los toman de ahí.
- **Tarjeta:** dice la plataforma («enlace a TikTok», «The FA · enlace a su web»), el enlace es «Ver en TikTok/The FA» y las publicaciones de TikTok avisan de que pueden desaparecer. No se pide nada a TikTok ni a The FA hasta que la persona pulsa el enlace.
- **Videoteca:** el filtro «Dónde se ve» dice ahora «En su plataforma (enlace)» y el buscador encuentra también por plataforma («tiktok», «the fa»).
- **Relaciones revisadas:** la sesión de pase de The FA no se une a `jue-4v4-condicionado`, porque la llevaría a «Gestionar el final», una lección de reglamento. La sesión de porteros de The FA no se une a `por-apertura-x`: la página no menciona la apertura en X.
- **Sin conexión:** nada nuevo se guarda; la tarjeta avisa igual que antes.

### Totales

- 87 recursos: 58 insertables de YouTube y 29 enlaces (16 de FIFA, 8 de The FA y 5 de TikTok).
- Por bloque: técnica 20, ataque 23, defensa 14, porteros 16 y físico 14.
- Por nivel: iniciación 33, intermedio 38 y avanzado 16.
- Ejercicios con vídeo: 99 de 184 (53,8 %); antes, 79. Lecciones con vídeo: 39 de 40 (gana «Pasa a la pierna que toca»; «Gestionar el final» sigue sin vídeo).
- Auditoría audiovisual: clase 1, de 22 a 21 (`por-segundo-balon` sale del guion de grabación porque ya tiene vídeo relacionado); clase 2, de 45 a 35.

## 11. Lote 110: huecos de la biblioteca, 45 vídeos nuevos (2026-12-13)

### Cómo se buscó y se comprobó

- **Búsqueda:** tres investigaciones en paralelo (técnica y finalización; porteros y físico; táctica, balón parado y otras plataformas) con el buscador web y la lectura de páginas públicas, sin servicios de pago. Se buscaba vídeo solo para lo que no tenía ninguno: 85 ejercicios y 11 jugadas.
- **Comprobación de cada candidato** (script local, sin descargar nada): oEmbed de YouTube (existe, canal, inserción permitida) y página pública (`playableInEmbed`, estado OK, duración, fecha de publicación y descripción completa del autor). Los buscadores solo daban título y fragmento; la duración y la descripción salen de esta comprobación.
- **Todo el manifiesto anterior se volvió a comprobar el 2026-12-13:** los 58 vídeos de YouTube (OK, insertables y con la misma duración), las 16 páginas de FIFA y las 8 de The FA (200) y las 5 publicaciones de TikTok (públicas, misma duración). Ninguno roto.
- **«Qué mirar» sale de la descripción del autor** («Según su descripción…»). Las imágenes no las ha revisado nadie del proyecto: todos son «tema».

### 101 candidatos comprobados, 45 integrados

| Bloque | Integrados (canal) |
|---|---|
| Técnica (15) | Rondos: para qué y cuatro tareas; Control orientado y lateralidad; Tres ejercicios con pívot (La casa del entrenador) · Rondos 3c1 y 7c4 (Carlos Cabezas) · Recibir, girar y encarar, nivel 1 (US Youth Futsal) · Parar y pasar con la suela (Heart & Sole Futsal Academy) · Pase al primer toque; Dualidades: la pared (Futsal Training) · Cómo hacer un pase; Cómo chutar (DeportesUncomo, con un entrenador de fútbol sala) · Cómo hacer fintas (Futsalife Tv) · Recortar y tirar; Circuito técnico con tiro; Rodar con la suela y tirar (André Caro) · Las cuatro esquinas (Carlos Cabezas) |
| Ataque (9) | Rondos 4c2 y 5c2 (J. A. Valle) · Tres tareas de finalización (Damian Castells) · 1c1 con cuatro comodines; Salida de presión paso a paso; Cinco jugadas de banda media (La casa del entrenador) · El 2c1 y el 1c1 del ala; Una jugada de saque de banda (James Moore) · Rotación del 2-2 (FUTSAL TODAY) |
| Defensa (5) | Defensa en zona (La casa del entrenador) · Zonal en 1-2-1; Presión alta con 1, 2 o 3 (La Vida Fútbol) · Presión en inferioridad 3c4 (Carlos Cabezas) · Defender el 2c1 con el portero (FUTSAL TODAY) |
| Porteros (6) | Split o paso de valla; Desplazamiento lateral (Análisis Portero Futsal) · Técnicas del portero, partes 1 y 2, Tony Elliott (canal oficial de la FA, insertable) · Caída baja, despeje y cruz (Carlos Cabezas, con Javi Gómez) · 1c1 o tiro (Entrenamiento Porteros Rafa Fernández) |
| Físico (10) | FastSTART, calentamiento neuromuscular para futsal (New Zealand Football) · «11+» partes 2, 6 y 10b (FIFA) · Copenhague (Aspetar) · Aductores (fisioterapeuta, en español) · Cadera 90/90 (fisioterapeuta) · Estiramientos para fútbol sala (clínica de fisioterapia) · 2c2 con repliegue (J. A. Valle) · Circuito de fuerza (Futsal Training) |

- 25 en español y 20 en inglés. Tres no son de futsal y lo dicen en «Qué mirar» (Copenhague de Aspetar, aductores y 90/90): se aceptaron porque el gesto es el mismo y la fuente es sanitaria.
- **Encajes directos:** la parte 10b del «11+» (a una pierna lanzando el balón) es la idea de «Devuelve pases a la pata coja»; el vídeo de Heart & Sole es casi «Pase con la suela al compañero que llega».
- **Posible solapamiento:** las partes 1 y 2 de Tony Elliott pueden ser los mismos vídeos que ya enlazaba la página de The FA «goalkeeping fundamentals». Se integran porque estos sí se ven dentro de la app; conviene comprobarlo viéndolos.

### Descartados y por qué

| Candidatos | Motivo |
|---|---|
| J. A. Valle: jugadas de banda y córner (6–9 s), 1c portero (20 s), «cobertura y recolocación» (10 s) · Coaching fútbol, fintas (10 s) · Futbs Moderno, 1c1 con hándicap · Profive, rondo 3x1 (18 s) · Xavier Costa y Damon Shaw, transiciones (38–41 s) | Clips sin explicación en el vídeo o demasiado cortos |
| «Como controlar el balón por alto» (Desafío futsal M) · Appito, tiro de puntera de Rodrigo · BR FUTSAL, caída lateral | Canal amateur con enlaces de afiliado, o canal promocional de una aplicación o de calzado; hay alternativa mejor |
| James Moore, «Screen» · Seven Futsal, 20 jugadas de banda · Futsal Coaching Videos, «Set plays» (37 min) | Imágenes de partidos de origen no aclarado o recopilaciones |
| André Caro, rotación 2-2 «Dicesar» (YouTube) | El mismo autor y movimiento ya están enlazados en TikTok |
| artyomfutsal, 2-2 contra la presión | La descripción es sobre todo venta de libros y cursos |
| Jorge Braz (clínic, 88 min), Fede Vidal (federación de Łódź), Giustozzi (AFA, 2 h) | Charlas valiosas pero sin forma de comprobar qué parte trata cada tema; quedan para revisión manual |
| Fútbol 11 o genéricos (Fútbol Emotion, FIFA programa de porteros, Courtois, Ter Stegen, SIKANA, Cooper Coaching, rondos de fútbol, trivela) | No son de fútbol sala |
| Otros del mismo tema (Joserra Laguna, La casa del entrenador «finalización», Futsal Training «salida X», recopilaciones de tiro, segundo vídeo de split, otros «11+») | Repetían un tema ya cubierto en este lote |
| David Haynes (porteros), kilian belmonte, «Dr.» sin acreditar, T-test | Autor no identificable |
| TikTok (@chivita.futsal, @hassfutsal), Instagram y Facebook | No se pudieron verificar sin sesión; el oEmbed de TikTok no sirve (ver lote 109) |

### Integración

- Mismo manifiesto (`videos.ts`) y misma tarjeta: aparecen en la ficha, la jugada, la lección y la videoteca.
- **Relaciones revisadas para no colarse en lecciones ajenas:** la defensa zonal va a «Bloque medio por franjas» y no a «Defensa en rombo», porque esta está en «Gestionar el final», una lección de reglamento que debe seguir sin vídeo.
- **Videoteca:** `?q=` abre la videoteca ya buscando (la usa el entrenador). También sin conexión: el service worker guarda la página sin la consulta.
- **Entrenador propio:** responde «¿qué vídeos hay de…?» con los vídeos y dónde verlos, avisando de que son de otros autores y necesitan conexión.

### Totales

- 132 recursos: 103 insertables de YouTube y 29 enlaces (16 FIFA, 8 The FA y 5 TikTok).
- Por bloque: técnica 35, ataque 32, defensa 19, porteros 22 y físico 24. Por nivel: iniciación 52, intermedio 61 y avanzado 19.
- **Ejercicios con vídeo: 143 de 184 (77,7 %); antes, 99.** Por categoría: regate 10/10, resistencia 4/4, técnica 20/25, portero 20/23, táctica 54/64, fuerza 10/13, velocidad 4/5, finalización 15/23, movilidad 5/11 (antes 0) y agilidad 1/6.
- Jugadas con vídeo: 27 de 31 (antes 20). Siguen sin vídeo: «Zigzag y tiro», «Del 4-0 al 3-1: se queda de pívot», «Pérdida con portero-jugador» y «Del contraataque al ataque posicional».
- Lecciones con vídeo: 39 de 40. «Gestionar el final» sigue sin vídeo: no se encontró ninguno fiable de una federación, árbitros o entrenador sobre tiempo muerto y faltas acumuladas.
- Auditoría audiovisual: clase 1 (imprescindible), de 21 a 9; clase 2, de 35 a 18.

### Pendientes de vídeo (sin candidato fiable)

Pase y tiro con el exterior, pase largo de cambio de orientación, volea, tres alturas, control con el pecho y tiro, pierna menos hábil (solo había fútbol 11), escalera de coordinación, skipping, espejo, test en T, gato-camello, tobillo, hombros, trote regenerativo, antirrotación con banda, bicho muerto, juego con los pies del portero, segundo palo defensivo, interceptar con la sombra y al tercer hombre, vaciar el centro y el córner con pantalla. Para estos, la propuesta sigue siendo grabación propia (`GUION-GRABACION.md`).

## 12. Lote 113: segunda ronda para los huecos (2026-12-14)

- **Búsqueda con otras estrategias:** portugués (futsal brasileño), italiano, federaciones y FIFA, con el buscador web.
  - El italiano (calcio a 5, FIGC) solo dio PDF y fichas, ningún vídeo.
  - Las fichas de FIFA Futsal Fitness (Gary Phillips) no tienen vídeo insertado: no se integran como vídeo.
- **Todo el manifiesto se volvió a comprobar el 2026-12-14**, todo disponible y con la misma duración: 111 vídeos de YouTube, 16 páginas de FIFA, 8 de The FA y 5 publicaciones de TikTok.
- **16 candidatos comprobados y 8 integrados**, todos de YouTube e insertables:
  - Trivela y cuatro controles de balón alto (BR FUTSAL, en portugués).
  - El control con el pecho de Falcão, en su canal oficial.
  - El control con la suela del portero (Filó Futsal).
  - Una falta y un córner ensayados (André Caro).
  - Defender un 3 contra 2 (Damon Shaw).
  - Activación tras pérdida (La casa del entrenador).
- **Descartados:**

  | Candidato | Motivo |
  |---|---|
  | «Planeta de Goleiro» | Portero de fútbol 11 (habla del lateral) |
  | Gargelli, falta (título «Best Futsal Goals») | Posible recopilación de goles |
  | James Moore, córner | Imágenes de partido de origen no aclarado |
  | Profive, 1x3; André Caro, tres remates | Clips de 12–19 s |
  | André Caro, 3-1 | Encaje débil |
  | Filó, circuito de porteros | Repetía el canal y el tema |
  | Vídeos de físico | Sin autor con autoridad comprobable |

- **Totales:**
  - 140 recursos: 111 insertables y 29 enlaces.
  - Por bloque: técnica 38, ataque 34, defensa 21, porteros 23 y físico 24.
  - Ejercicios con vídeo: 153 de 186; jugadas: 28 de 33.
- **Siguen sin vídeo fiable:**
  - Técnica y finalización: pase largo, volea, tres alturas, pierna menos hábil, enganche y tiro.
  - Defensa: segundo palo defensivo y salida del portero al rebote.
  - Físico: escalera, skipping, espejo, test en T, bicho muerto, Pallof, movilidad de columna, tobillo, hombros, trote y recuperación con balón.
