# Catálogo de investigación deportiva

Fuentes consultadas para crear o revisar contenido. Solo se cita como respaldo lo que **se ha leído**. De un vídeo del que solo se conoce el título o la descripción no se afirma nada. No se descarga, copia ni redistribuye material de terceros dentro de la app: los textos son paráfrasis propias y los dibujos, de la app.

Las fuentes que la app muestra al usuario están en `src/domain/fuentes.ts` (S1, S3, S4, S24…). Aquí se anota además qué respalda cada una y sus límites.

## Usadas

### S4 · FIFA Futsal Goalkeeping Coaching Manual (2024)

| Campo | Dato |
|---|---|
| URL | https://www.fifatrainingcentre.com/media/native/community-area-document/resources/futsal/FIFA_GFD_Futsal_Goalkeeper_Manual_EN.pdf |
| Autor | FIFA, Global Football Development Division |
| Tipo | Manual oficial de formación (no es un estudio) |
| Consultado | 2026-11-30, descargado a una carpeta temporal y leído como texto (`pdftotext`) |
| Leído | Índice; capítulo 9 (acciones técnicas sin balón: posición base, desplazamientos, blocaje, desvío, despeje, bloqueo, recuperación, figuras «cruz», apertura en X y caída); capítulo 12 (planes de sesión). El resto, no |
| Fundamento | Portero |
| Qué respalda | Rasgos de la posición base; desplazamiento lateral sin cruzar los pies; no perder de vista el balón al retroceder; atrapar como primera opción y desviar hacia los lados como segunda; rasgos y puntos difíciles de la cruz y la apertura en X; recuperar la posición tras intervenir; reiniciar el juego con la mano |
| Límites | No da dosis ni progresiones por edad para estos ejercicios; las series, repeticiones y descansos de la app son propuestas propias [P]. Las figuras exigen movilidad y el manual advierte de límites biomecánicos |
| Derechos | © FIFA 2024: reproducir contenido requiere permiso y citar la fuente. No se reproducen textos, sesiones ni gráficos |
| Ejercicios | `por-arco-posicion`, `por-salir-volver`, `por-cruz`, `por-apertura-x`, `por-desvio-banda`, `por-blocar-sacar`, `por-saque-mano`, `por-segundo-balon`, `por-segundo-palo-pase`, `por-pies-presion` |

### S24 · Futsal Laws of the Game 2026-27

| Campo | Dato |
|---|---|
| URL | https://assets.the-afc.com/downloads/referees/Futsal-Laws-of-the-Game-2026-2027_EN.pdf |
| Autor | FIFA (copia alojada por la AFC) |
| Tipo | Reglamento oficial, en vigor desde el 22 de octubre de 2026 |
| Consultado | 2026-11-29, por preguntas sobre apartados concretos (saques, portero, faltas acumuladas, duración, expulsiones, áreas) |
| Límites | No se ha leído completo. Las fichas y conceptos anteriores a la ampliación siguen citando la edición 2025-26 (S1) |
| Derechos | Reglamento de FIFA: solo se resume |

## Consultadas y no usadas como respaldo

| Fuente | Motivo | Consultado |
|---|---|---|
| The FA, The Boot Room: «Futsal: goalkeeper techniques», «goalkeeping fundamentals», «technical warm up», «goalkeeper activation» (Tony Elliott, 2018–2020), `thefa.com/bootroom/resources/coaching/…` | Las páginas solo muestran título, ficha y capítulos de vídeo; **los vídeos no se han visto**. Útiles para que una persona los vea; © The Football Association | 2026-11-30 |
| FIFA Training Centre, «Close-range finishing and quick restarts» (Antonio García, 2024-04-02), `fifatrainingcentre.com/en/practice/futsal/block-6/…` | Página leída completa: secuencia de 2 contra 2 con reinicio rápido del portero. Coincide con S4; no se ha creado un ejercicio a partir de ella. © FIFA | 2026-11-30 |

## Pendiente de investigar

- Manual de entrenamiento de FIFA (S3): planes de sesión de jugadores de campo (pase, control, regate, finalización).
- Materiales de UEFA y de federaciones de Brasil y España.
- Vídeos de entrenadores especializados: enlazarlos solo después de verlos y comprobar sus condiciones.

## Usadas en el lote de técnica (2026-11-30)

Páginas leídas completas del FIFA Training Centre, sección futsal, «Technical training» (29-08-2023). © FIFA, todos los derechos reservados: se cita la idea que trabaja cada sesión; los montajes, textos y dosis de la app son propios.

| ID | Sesión y autor | URL | Qué respalda | Límites | Ejercicios |
|---|---|---|---|---|---|
| S25 | Control under pressure · José Venancio López | …/practice/futsal/block-1/control-under-pressure.php | Control orientado con suela y empeine, perfil corporal, mirar antes de recibir, fingir el pase | Sin dosis ni notas de seguridad | `tec-mirar-antes`, `tec-posesion-dos-toques`, `pas-triangulo-mirar` |
| S26 | Dribbling to beat an opponent · Jorge Braz | …/block-1/dribbling-to-beat-an-opponent.php | Regate por franjas laterales, fintas, cambio de ritmo | Formato 5 contra 5; adaptado a 2 contra 2 | `reg-2v2-calle` |
| S27 | Passing to progress play · Graeme Dell | …/block-1/passing-to-progress-play.php | Priorizar el pase hacia delante y abrir líneas con superioridad | La página no menciona futsal en el texto, está en su sección | `pas-progresar-zonas` |
| S28 | Shooting in tight spaces · Graeme Dell | …/block-1/shooting-in-tight-spaces.php | Finalizar rápido en poco espacio y atacar el rechace | Igual que S27 | `tiro-juego-zonas` |

(Base de las URL: `https://www.fifatrainingcentre.com/en/practice/futsal/block-1/`.)

También leída y no usada aún: «Passing to keep possession» (Graeme Dell).

## Usadas en el lote 12: físico, pase y sistemas (2026-12-02)

| ID | Fuente | URL | Qué respalda | Límites | Ejercicios |
|---|---|---|---|---|---|
| S29 | FIFA Futsal Fitness Manual (FIFA, 2024). PDF de 8,4 MB descargado a una carpeta temporal y leído como texto | …/resources/futsal/FIFA_Futsal_Fitness_Manual_EN.pdf | Demandas del partido: acciones de alta intensidad, aceleraciones, frenadas y cambios de dirección en espacios reducidos; las frenadas cargan más mecánicamente que las aceleraciones. Ideas de las sesiones de la sección 8: reacción a una señal con sprint, pase con contacto visual con varios balones | Leído: índice, introducción, apartado 2.1 y la sección 8 (planes de sesión) casi entera; **no** leídos los apartados 3-7 salvo búsquedas por palabras. No da dosis para jugadores no profesionales. © FIFA: se cita la idea; montajes y textos son propios | `vel-reaccion-color`, `vel-frenada-controlada`, `fis-calentamiento-neuromuscular`, `pas-multibalon-contacto-visual` |
| S30 | FIFA Training Centre, «1-3 system: space and verticality» (16-01-2024) | …/practice/futsal/block-5/1-3-system-space-and-verticality.php | Elegir entre dos balones y atacar con superioridad aprovechando el ancho, con dos atacantes a un toque | Página leída completa. Muestra la organización sin dosis. Las instrucciones de la app son adaptadas y propias | `jue-1-3-dos-balones` |
| S10 | Revisión «Effects of Exercise-Based Programmes on Injury Incidence and Physical Outcomes in Futsal» (Healthcare, 2026) | https://pmc.ncbi.nlm.nih.gov/articles/PMC13512685/ | Se leyeron resumen, métodos y resultados: 12 estudios aleatorizados con 405 personas; los programas se aplican de media 2,3 veces por semana, unos 25 min y como calentamiento; un estudio con FIFA 11+ midió menos lesiones (6,5 frente a 11,6 por 1000 horas) y otro no mostró diferencia significativa; el equilibrio mejoró de forma inconsistente | Los estudios son pocos y heterogéneos; no prueba que la rutina de la app prevenga lesiones. **No es el programa FIFA 11+**: es un calentamiento neuromuscular propio de 10 minutos | `fis-calentamiento-neuromuscular` |

(Base de las URL de FIFA: `https://www.fifatrainingcentre.com/…`.)

**Leídas:** «3-1 system: role of the pivot» (S31, usada en la jugada `pivot-girar-y-tirar` y en `decide-pivot`), «4-0 system: creating space in behind» (S32, usada en `marcaje-vaciar-y-entrar`) y «2-2 system: 1v1 situations» (4 contra 4 en mitades con salida del portero; **aún sin usar**: ya existe `sistema-22`), todas de FIFA Training Centre (16-01-2024), páginas completas. La sesión describe la idea y la organización; los dibujos, los tiempos y las consecuencias de la app son propios.

**Descartadas como duplicado:** plancha lateral (ya está en `fis-core-planchas`), cuadrado de agilidad (cubierto por `agi-t`), recuperación tras tiro (cubierta por `jue-finalizar-perseguido`), «Role of the pivot» (cubierto por `jue-pivot-apoyo`).

**Páginas no accesibles:** `fifatrainingcentre.com/en/practice/futsal/index.php` devuelve 404; el listado real carga con JavaScript, por lo que las sesiones se localizaron por búsqueda.

## Verificación del reglamento 2026-27 (2026-12-02)

Se descargó la edición 2026-27 (S24, copia de la AFC, 7 MB, «Effective from 22 October 2026») a una carpeta temporal y se comprobó, apartado a apartado, cada afirmación de reglas de la app. La edición 2025-26 (S1, copia de la TFF) **no se pudo volver a abrir**: el servidor responde «403 Forbidden» a las descargas automáticas; por eso las comprobaciones se hacen solo contra 2026-27, que es la vigente.

| Afirmación de la app | Resultado en S24 |
|---|---|
| Cancha 25-42 × 16-25 m (38-42 × 20-25 internacional) | Correcta; la competición puede fijar la medida exacta dentro de esos límites (añadido) |
| Cinco por equipo; cambios ilimitados; con menos de tres no se juega | Correcta; no cuenta la reducción numérica de dos minutos (añadido) |
| Dos tiempos de 20 minutos de juego efectivo | Correcta; las competiciones pueden reducirlos (añadido) |
| Portero: máximo 4 s controlando el balón en su mitad | Correcta |
| Sexta falta acumulada: directo sin barrera desde la marca de 10 m | Correcta; quien lanza debe intentar marcar, y si la falta fue entre la línea de fondo y una línea imaginaria a 10 m puede lanzarse desde el lugar de la falta (añadido) |
| Balón 62-64 cm y 400-440 g | Correcta; no puede botar menos de 50 ni más de 65 cm al soltarlo desde 2 m (añadido) |
| Saque de banda: con el pie, balón quieto, rivales a 5 m, 4 s, sin gol directo | Correcta; también se saca de banda cuando el balón toca el techo (añadido a la lección) |
| Saque de meta: lo lanza el portero con la mano desde su área, 4 s, rivales fuera del área | Correcta |

No se ha encontrado ninguna afirmación incorrecta. Los conceptos de reglas pasan a citar S24 en lugar de S1. Las cifras del dibujo de la cancha (círculo de 3 m, área de 6 m, marcas de 10 m y portería de 3 m) coinciden con el plano del reglamento. **No se ha leído el reglamento completo**: solo estos apartados y la tabla de contenidos.

## Vídeos de YouTube (lote 16, 2026-12-02)

**Método:** con `yt-dlp` se consultaron solo metadatos, descripción y subtítulos (sin descargar vídeo ni audio). De cada vídeo usado se leyó **completa la transcripción automática** (puede tener errores de reconocimiento). **Las imágenes no se vieron**: no se afirma nada sobre distancias, posiciones o gestos que solo se aprecien en pantalla. Medidas, dosis, seguridad, progresiones y esquemas son propios. Todo queda como práctica de campo [P], sin revisión de un entrenador.

| ID | Vídeo | URL | Qué se tomó | Ejercicios |
|---|---|---|---|---|
| S33 | «Cómo entrenar la velocidad en fútbol sala», Fútbol-Sala: La casa del entrenador (2025) | https://www.youtube.com/watch?v=OtsdH11G5gw | Duelo a un balón lanzado y variantes de salida; recuperación de 1 a 3 min en velocidad máxima; 2 contra 1 a una de dos porterías con repliegue; «cambio al fallo» en 3 contra 3 | `vel-duelo-balon-lanzado`, `jue-2v1-repliegue-dos-porterias`, `jue-3v3-cambio-al-fallo` |
| S34 | «5 tareas para entrenar el 3vs2», mismo canal (2026) | https://www.youtube.com/watch?v=IakY8aoNjWc | Conducir por el eje, dar amplitud, ocupar segundo palo y rechace; relevo tras la pérdida y temporización en inferioridad | `jue-3v3-cambio-al-fallo` |
| S35 | «Cómo regatear en fútbol sala», DT Gabriel Villalba (2025) | https://www.youtube.com/watch?v=8X5j57YHPSw | Pisada para frenar al defensor y arrancar; «pie a pie» lateral con recorte hacia dentro | `reg-frena-arranca-suela`, `reg-pie-a-pie` |

**Descartado:** el tercer regate de S35 (caño con el exterior), porque depende de ver el gesto; 4 de las 5 tareas de S34 (necesitan muchos comodines o repiten ejercicios existentes); «retornos» de S33 que ya cubre `jue-transicion-oleadas`.

## Vídeos de YouTube (lote 18, 2026-12-03)

Mismo método que en el lote 16: `yt-dlp` para metadatos, descripción y subtítulos automáticos (sin descargar vídeo ni audio), en una carpeta temporal. Se leyó **completa** la transcripción automática de los cinco usados (puede tener errores de reconocimiento). **Las imágenes no se vieron.** Todos son del canal «Fútbol-Sala: La casa del entrenador», así que representan el criterio de un solo autor.

| ID | Vídeo | URL | Qué se tomó | Ejercicios |
|---|---|---|---|---|
| S36 | Coberturas en fútbol sala (2025) | https://www.youtube.com/watch?v=g4DSicux4jA | 2 contra 2 con miniporterías: la diagonal vale 3 puntos y la paralela 1, para provocar la cobertura | `def-2v2-porterias-diagonales` |
| S37 | 5 ejercicios para mejorar la defensa (2026) | https://www.youtube.com/watch?v=7A6gm2_IQxQ | 1 contra 1 con apoyo en diagonal (dos toques, una vez por jugada) para enseñar a cerrar el centro | `def-1v1-apoyo-diagonal` |
| S38 | Defensa individual (2025) | https://www.youtube.com/watch?v=iknsNTGAy7g | Apoyos de banda con devolución obligatoria al pasador; entrar en el espacio del defensor antes de soltar | `jue-apoyo-devuelve-al-pasador` |
| S39 | Presión alta (2026) | https://www.youtube.com/watch?v=ImgBM-YKtVQ | Salto defensivo con el pase, como máximo a 5 m, con dos cambios de par (no un 2 contra 1) | `def-salto-cambio-par` |
| S40 | Fintas (2025) | https://www.youtube.com/watch?v=I2AZq3zbs5U | Fintar solo con el defensor cerca; control con finta; desmarque para recibir sin pegarse al pasador | `hab-control-con-finta`, `jue-amaga-y-pide`, `jue-apoyo-devuelve-al-pasador` |

**Visto solo el título (no se usó):** el resto de resultados de búsqueda (coberturas y permutas, portero en regresiones, fintas de otros canales). La transcripción de «Regresiones con portero» (`H6JLkHBGg1o`) se descargó pero no se leyó ni se usó. Los subtítulos en portugués dieron «429 Too Many Requests» y no se reintentó.

**Descartado:** la tarea de «quedarse en línea» de S39 (zona prohibida y reparto difícil de representar sin ver las imágenes) y la de reposiciones con balones de apoyo de S37 (necesita demasiada organización para esta app). Las medidas de S37 (20 × 20 m) se redujeron para tres personas.

## Vídeos de YouTube (lote 19, 2026-12-04)

Mismo método: solo metadatos y subtítulos automáticos; **las imágenes no se vieron**.

| ID | Vídeo | URL | Qué se tomó | Ejercicios |
|---|---|---|---|---|
| S41 | El «pasito» del portero (Análisis Portero Futsal, 2021) | https://www.youtube.com/watch?v=4fHDFZrqnn4 | Paso corto hacia delante cuando el atacante gana el interior, plantado antes del golpeo | `por-pasito-antes-del-tiro` |
| S42 | Pase y control del portero (Filó Futsal, 2023, portugués) | https://www.youtube.com/watch?v=3tnBwiZ41vg | Pase a pared, control con la suela, cambio de pierna y pase entre dos obstáculos | `por-pisar-cambiar-pie` |
| S43 | Técnica de disparo, 5 ejercicios (Futsal Training, 2023) | https://www.youtube.com/watch?v=h88qrSc-M-Y | Descarga con la suela y tiro de primera; correr la banda y cortar al centro. La transcripción describe poco: la organización es propia | `tiro-pase-atras-suela`, `tiro-banda-corte-centro` |

**Leídas y no usadas:** `ejCq4-d12zU` (golpeo con interior, empeine y puntera; ya cubierto por las fichas de tiro) y `LDeL7ef1E64` (juego de reposición del portero; la transcripción automática es ininteligible, así que no se dedujo nada de ella).

## Vídeos de YouTube (lote 29, 2026-12-05)

Mismo método: `yt-dlp` solo para metadatos y subtítulos automáticos, sin descargar vídeo ni audio. Transcripciones leídas **completas**; **las imágenes no se vieron**.

| ID | Vídeo | URL | Qué se tomó | Ejercicios |
|---|---|---|---|---|
| S44 | 3c2 + repliegue para transiciones (La casa del entrenador, 2024) | https://www.youtube.com/watch?v=QX-BD29oo0U | Un defensor pasa y toca el poste antes de defender; tres carriles en ataque; replegar al espacio y no al balón | `def-3v2-tercero-toca-poste` |
| S45 | Toe poke: tutorial y 3 ejercicios (André Caro Futsal, 2025, inglés) | https://www.youtube.com/watch?v=PuG-Ffhc-yM | Apoyo más atrás que en otros golpeos; parado → control, rodar y golpear → de primera | `tiro-puntera-tres-pasos` |
| S46 | Saques de futsal (Arcomanía, 2025) | https://www.youtube.com/watch?v=go_AoQ8eADk | Qué lanzamiento usa para cada distancia: rodado, media altura al contraataque, hombro y gancho | `por-saque-segun-distancia` |
| S47 | 7 ejercicios de pases y controles (Futsal Training, 2023) | https://www.youtube.com/watch?v=QpLZ2VbBN0o | La variante de la pared que deja el balón pisado al compañero que entra | `pas-pared-balon-pisado` |

**Inferido (no está en la fuente):** medidas, dosis, reparto de personas, progresiones y riesgos. El «pase de exterior a la carrera» no tiene fuente.

**Leídas y no usadas:** `KzuXztAAAMs` (transiciones con apoyos de fondo; la organización no se entiende sin ver las imágenes) y `Xo4HBMvTyzA` (mecanizar el saque con palo y bandas atadas; no se incluye material atado sin supervisión). `Vx93pgeiU8I` no tenía subtítulos.

## Tiro: superficie, altura y pierna menos hábil (lote 33, 2026-12-06)

Búsqueda en español, portugués e inglés con `yt-dlp` (solo metadatos y subtítulos automáticos; YouTube limitó las peticiones con un 429 y no se insistió) y con la búsqueda web gratuita.

| ID | Fuente | Qué se tomó | Verificación | Ejercicios |
|---|---|---|---|---|
| S48 | FIFA Training Centre, «Circuito de golpeo/finalización» (fútbol playa, PDF de una página, sin fecha) | Secuencia: balón elevado al pecho, control, conducción corta y tiro; el portero entrena reflejos | Texto y dibujo vistos completos. Es de **fútbol playa**: solo se adapta la secuencia | `tiro-control-pecho-y-tiro` |

**Inferido (no está en la fuente):** todas las medidas, dosis, progresiones, regresiones y riesgos; las tres alturas y la regla de puntos dobles son montajes propios. `tiro-empeine-tras-enganche`, `tiro-tres-alturas` y `tiro-pierna-menos-habil-doble-valor` no tienen fuente publicada: son práctica de campo [P].

**Leída y no usada como fuente:** `ejCq4-d12zU` (D. T. Gabriel Villalba, «Cómo patear el balón en fútbol sala», 2024). Se leyó la transcripción automática completa (no las imágenes). Explica que el empeine se usa con el balón a un lado tras un enganche y la puntera con el cuerpo de frente, y que el punto de contacto decide la altura. **No se cita ni se enlaza** porque a mitad del vídeo incluye el patrocinio de una casa de apuestas, publicidad inapropiada para menores. La idea general del enganche es técnica común, redactada de nuevo en las fichas.

**Leída y descartada:** artículo de EF Deportes n.º 150 (2010), sistema de ejercicios de golpeo con empeine en una escuela técnica: estudio preexperimental sin grupo de control, de fútbol 11. No respalda nada del futsal.

**Sin leer por el límite de YouTube:** `ydclfbT_xlQ` (Muleke Zika, golpeo fuerte en futsal), `80RG-khStEE` (Método do Futsal, cuatro golpeos) y `DvfMY1yZNx0` (Marcelo Belletti, cuatro ejercicios de finalización). Quedan para otro lote.

## Presión y salida: planes de futsal de la FIFA (lote 34, 2026-12-06)

Hallazgo: la FIFA publica planes de sesión de **futsal en español** (PDF de una página, con dibujo) en `https://www.fifatrainingcentre.com/media/native/test/`. Se descargaron nueve solo para leerlos (no se redistribuyen ni se incluyen en el proyecto) y se leyeron **completos, texto y dibujo**, cuatro. Se cita cada uno por su nombre de archivo.

| ID | Plan (FIFA Training Centre, sin fecha) | Qué se tomó | Ejercicio |
|---|---|---|---|
| S49 | `futsal_pressing-ES`: presionar en inferioridad numérica | Ataque 4-0 contra defensa con un defensor fijo en su mitad; la línea de medio campo solo se cruza conduciendo; principios de presión | `def-presion-cruce-conduciendo` |
| S50 | `futsal_low-block-press-ES`: presión en bloque bajo | 4 contra 4 en media pista con dos porteros; el pase a banda desencadena la presión; sin contraataque tras gol o parada | `def-presion-bloque-bajo-pase-banda` |
| S51 | `futsal_Defending-in-a-mid-block-ES`: defensa en bloque medio | 5 contra 5 en franjas; los defensores solo usan las dos centrales; presionar al receptor al salir el pase | `def-bloque-medio-franjas` |
| S52 | `futsal_using-the-pivot-overcome-press-ES`: utilizar al pívot para superar la presión | Tres franjas (3 contra 3, 1 contra 1, portería); nadie avanza sin pasar por el pívot; el pívot solo apoya en la franja 2 | `jue-pivot-salida-por-zonas` |

**Inferido (no está en los planes):** dosis, series, progresiones, regresiones, errores frecuentes, riesgos y la adaptación a 8 de campo y 2 porteros (los planes organizan tres equipos de 5 con rotación; aquí se juega con dos equipos). En S49 la frase «uno de los defensores debe permanecer en su propio campo» se interpretó como que ese defensor no sale de su mitad.

**Descargadas y leídas después (lote 35):** `futsal_defending_the_edge-ES`, `futsal_defending_the_goal-ES` y `futsal_defending-mid-range-shots-ES` (usadas); `futsal_playing_out_from_the_back_under_pressure-ES` y `futsal_ball-control-ES` (leídas completas, aún sin ejercicio).

**Usadas en el lote 46 (2026-12-07):**

| ID | Plan (FIFA Training Centre, sin fecha) | Qué se tomó | Ejercicio |
|---|---|---|---|
| S56 | `futsal_ball-control-ES`: control de la pelota bajo presión (se leyó el texto completo) | Es la versión en español del material ya citado como S25 (4 contra 4 más un comodín, 20 × 20 m, mínimo dos toques). Lo único nuevo es la variante: con porteros, tras tres pases se juega en toda la pista | Amplía `tec-posesion-dos-toques`, sin ejercicio nuevo para no duplicar |
| S57 | `futsal_playing_out_from_the_back_under_pressure-ES`: sacar el balón jugado bajo presión (texto y dibujo vistos) | 4 contra 4 más porteros, 3 contra 3 en la propia mitad y 1 contra 1 del pívot en la rival; saque corto del portero; tres pases antes de buscar al pívot; bloqueos para liberar líneas de pase | `jue-salida-tres-pases-bloqueo` |

**Inferido:**
- Que los compañeros pueden subir tras el pase al pívot: sale del dibujo, con flechas hacia la mitad rival, no del texto.
- Dosis, progresiones, errores y riesgos.
- La forma segura del bloqueo: quieto, sin empujar y sin contacto en la iniciación.

**Reglamento sin confirmar del todo:** la lista de faltas de la Regla 12 de futsal (FA, S1) incluye impedir el avance de un rival. La definición que distingue *estar* en el camino de *moverse* a él se vio en la Regla 12 de la IFAB de fútbol 11, no en la interpretación de futsal, que no se abrió. Por eso la ficha solo dice que moverse al camino en el último momento o empujar «puede» pitarse falta, y no cita el reglamento.

**Búsqueda web:** el único plan de la FIFA que menciona un plazo de 5 segundos tras perder el balón (`FIFA_Session_Plan_Boubou_ES`) no indica si es de futsal ni de fútbol 11, por lo que no se usa.

## Portero: planes de futsal de la FIFA (lote 35, 2026-12-06)

Mismos PDF de una o dos páginas de `fifatrainingcentre.com/media/native/test/`, leídos **completos, texto y dibujos**. Son planes de portero con 3 o 4 porteros y 6 atacantes; aquí se adaptan a un portero con 2 o 3 compañeros.

| ID | Plan (FIFA Training Centre, sin fecha) | Qué se tomó | Ejercicio |
|---|---|---|---|
| S53 | `futsal_defending_the_edge-ES`: defender el borde del área | Zona de 15 × 20 m, línea de conos a 9 m; el atacante controla y tiene 3 s (2 toques tras un rechace); el portero solo sale para despejar o desviar con el pie | `por-borde-area-tres-segundos` |
| S54 | `futsal_defending_the_goal-ES`: defender desde la línea de meta | Atacante en el área (segundo palo) y parejas en dos zonas de banda de 5 m; balón al área o a la banda; el portero se mantiene entre el balón y la línea de meta; paso de valla deslizando el talón | `por-linea-meta-dos-opciones` |
| S55 | `futsal_defending-mid-range-shots-ES`: defender ante disparos desde media distancia | Franja central de 2 × 20 m; el atacante elige remate de primeras o control orientado (3 s); el portero sale en cuanto detecta que controla | `por-leer-primer-toque-media-distancia` |

**Inferido (no está en los planes):** dosis, progresiones, regresiones, errores frecuentes, riesgos y el reparto con un solo portero (los planes usan 3 o 4 porteros que rotan). **Se dejó fuera:** el contraataque tras blocaje de S55 y el «punto de 5 metros» que el atacante pisa, porque la medida del plan no es clara; el 2 contra 1 tras blocaje de S54 aparece solo como progresión.

