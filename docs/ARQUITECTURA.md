# Futsal Vision: arquitectura (versión 0.1)

## Decisiones

| Tema | Decisión | Motivo |
|---|---|---|
| Framework | Next.js 16 (App Router), React 19, TypeScript, Tailwind 4 | Rutas y páginas estáticas hoy; sitio para API y autenticación mañana. |
| Datos | En el navegador (`localStorage`) detrás de la interfaz `Repositorio` | Se desarrolla y prueba en local sin instalar nada ni pagar servicios. |
| Dominio | `src/domain`, TypeScript puro sin React ni DOM | Reutilizable tal cual en Expo/React Native. Una prueba lo vigila. |
| Cancha | SVG 2D con interpolación propia | Sin dependencias. Las escenas son datos, válidos también para una vista 3D. |
| React Three Fiber, GSAP | No instalados todavía | La vista superior 2D explica las jugadas. El 3D se añade cuando aporte claridad. |
| PostgreSQL y cuentas | Aplazados | No hacen falta para un jugador en un dispositivo. Ver «Camino a servidor». |
| Cache Components | Desactivado (la plantilla lo traía activo) | No hay datos de servidor en esta versión. |

Dependencias de ejecución: solo `next`, `react` y `react-dom`.

## Capas

```
src/app/         rutas (una por pantalla) y metadatos
src/vistas/      una vista cliente por pantalla
src/components/  sistema de diseño, navegación, cancha y reproductores
src/lib/almacen  estado en el navegador (datos y sesión en curso); única pieza que toca localStorage
src/domain/      reglas del producto, sin interfaz
tests/unit/      831 pruebas del dominio (reglas deportivas, áreas y temas, guía, demostraciones, service worker y copias de seguridad incluidos)
tests/e2e/       109 pruebas por proyecto (móvil y escritorio), con accesibilidad
```

Las vistas leen con `useApp()` y escriben con `actualizar()`. El dominio nunca conoce la interfaz.

## Modelo de datos (`src/domain/types.ts`)

- `Perfil`: posición, nivel, experiencia, menor de edad, objetivos, material, días, minutos, molestias y participantes habituales.
- `Plan`: 4, 8 o 12 semanas; lista de `SesionPlan` (fecha, semana, fase, focos).
- `RegistroSesion`: fecha, modo, participantes, series hechas por ejercicio, esfuerzo (1–10), cansancio (1–5), duración y nota.
- `Evaluacion`: sprint de 10 m, zigzag con balón, salto vertical y toques.
- `Ejercicio`, `Escena` y `Concepto`: contenido de la biblioteca, con fuentes y nivel de evidencia.
- `DatosApp`: todo lo anterior con `version: 1`, para poder migrar.

El plan guarda los focos de cada día, no los ejercicios. Los ejercicios se eligen el día de la sesión, porque dependen de cuántas personas y porteros haya.

## Regla de participantes

`campo = personas − porteros`, con 1 a 10 personas y 0 a 2 porteros.

| Personas | Porteros | Jugadores de campo |
|---|---|---|
| 4 | 0 | 4 |
| 4 | 1 | 3 |
| 4 | 2 | 2 |
| 2 | 0 | 2 |
| 2 | 1 | 1 |
| 1 | 1 | 0 |

Cada ejercicio y cada jugada declara cuántos jugadores de campo y porteros necesita. Solo aparece si el grupo los tiene. Un portero solo recibe únicamente trabajo de portería y movilidad.

## Sesión del día (`sesion.ts`)

1. Filtra los ejercicios posibles: participantes, nivel, material, molestias, menor de edad y modo.
2. Tiempo disponible = minutos del perfil × factor del modo (normal 1, reducido 0,7, recuperación 0,5). Un valor no válido (NaN, fuera de 15–180) se acota.
3. Empieza con activación y termina con vuelta a la calma, proporcionadas al tiempo (`minutosCalentamiento`: ≈17 % y ≈11 %, entre 2 y 7 min y entre 2 y 5 min). Se acorta la duración de la ficha, nunca se alarga (campo `segundos` de `EjercicioSesion`).
4. Reparte los ejercicios principales entre los focos. Si uno no cabe, entra con menos series (mínimo una); si ninguno cabe, se conserva el más corto con una serie y se avisa.
5. Los descansos no se recortan y hay un tope de ejercicios de intensidad alta (normal 2, reducido 1, recuperación 0): acortar la sesión no puede subir la intensidad.
6. Si los focos se agotan (pasa al entrenar solo), completa con técnica, nunca con velocidad, resistencia o fuerza.
7. Modo reducido: una serie menos. Recuperación: solo intensidad baja.
8. `sesion.minutos` ≤ tiempo disponible en todas las combinaciones de la matriz de pruebas (salvo el caso extremo del punto 4).
9. Tope de ejercicios principales (normal 5, reducido 4, recuperación 3). Si los elegidos son tan cortos que la sesión no llega al 60 % del tiempo, se admiten hasta 2 más; el tope de intensidad alta y las series de cada ficha no cambian.
10. Calentamiento, estiramientos y movilidad nunca son ejercicios principales; en recuperación sí entran los regenerativos (trote suave, movilidad).
11. Como mucho 3 ejercicios de tiro por sesión, para no acumular golpeos que cargan ingle y aductores.
12. **Enfoque por área** (opción `area`): los principales salen solo de esa área (por su tema principal), con todas las reglas anteriores. En semana de descarga del plan se quita la intensidad alta. Si el área no es posible, se avisa y se usa la sesión habitual; si da para menos del 60 % del tiempo (por ejemplo, tiro sin portería), se avisa con los minutos reales. Una sesión con área no se registra como la sesión del plan.

## Áreas, temas y biblioteca (`taxonomia.ts`, `ejercicios.ts`, `ejercicios-ampliacion.ts`)

- **Área** es la sección que ve el jugador: Físico (16 temas), Habilidad (18), Tiro al arco (16), Portero (5) y Táctica (4). Cada área tiene su página en `/entrenar/<área>`, con todos sus temas y un aviso claro en los que aún no tienen ejercicios. Desde ahí se prepara una sesión de esa área (`/entrenar?area=…`).
- **Tema** es lo que se trabaja. `Ejercicio.temas` tiene uno o varios: el primero es el principal y decide el área; los demás son etiquetas que lo hacen aparecer en otros temas sin duplicarlo ni cambiar su id.
- La **categoría** de siempre (10 valores) se conserva porque la usan el plan, las sesiones, las estadísticas y los datos guardados. `AREA_DE_CATEGORIA` las relaciona y una prueba vigila que el tema principal no contradiga la categoría.
- Biblioteca: 63 ejercicios (30 iniciales con sus ids intactos y 33 de la ampliación). Todos los temas de Físico, Habilidad y Tiro al arco tienen al menos uno. Los nuevos traen además espacio, alternativa para entrenar solo, variante en grupo y etiquetas de búsqueda.
- Evidencia: todos son práctica de campo («P»). Las dosis son propuestas prudentes, no prescripciones validadas, y **ningún ejercicio está revisado por un entrenador titulado**. Las fuentes citadas (S6, S10) dan contexto del tema, no validan la dosis.
- Los menores no reciben fuerza de intensidad alta (incluye saltos y pliometría marcados como «alta»). Es un criterio prudente pendiente de revisión profesional.

## Fundamentos y Academia (`fundamentos.ts`, `vistas/Academia.tsx`)

Capa de presentación sobre las áreas y temas (rediseño 2026-11, ver `docs/PROPUESTA-FUNDAMENTOS.md` y `docs/DISENO.md`): nueve fundamentos en tres grupos (Con balón, Sin balón y en equipo, Específico). Un fundamento agrupa temas existentes; «Juego real» es una lista explícita de ejercicios existentes (situaciones de partido). No cambia temas, áreas, categorías, ids ni datos guardados, y las rutas antiguas (`/entrenar/habilidad`…) siguen igual.

- Rutas: `/academia` (portada) y `/academia/[fundamento]` (9 páginas prerenderizadas, disponibles sin conexión).
- `modalidad` (solo, en pareja o en grupo) y `requierePortero` salen de `participantes`: alimentan los filtros de Biblioteca y las tarjetas.
- `CONCEPTOS_RELACIONADOS` une fundamentos y conceptos en los dos sentidos (Academia ↔ Conceptos).
- **Pendiente:** la sesión guiada *por fundamento* (decisión aprobada: tema principal o secundario). Hoy la página de un fundamento prepara la sesión de su área más cercana y lo dice.
- Navegación: móvil con Inicio · Academia · Entrenar · Progreso · Más; escritorio con barra lateral agrupada. «Más» lista todas las secciones.

## Sesión en curso y recarga (`borrador.ts`, `cronometro.ts`, `lib/almacen.ts`)

Mientras se entrena, la sesión se guarda como **borrador** en `localStorage` bajo su propia clave (`futsal-vision:sesion-en-curso`, versión 1), separada del historial (`futsal-vision:v1`). Viaja en las copias de seguridad como `sesionPendiente` (ver «Copias de seguridad»).

- Se guarda tras cada cambio (serie, repeticiones, pausa, esfuerzo, notas…), cada 10 s con el cronómetro en marcha y al ocultar o cerrar la página.
- Contiene: ejercicios y series con resultados, ejercicio actual, modo, participantes y porteros, etapa (ejercicios o cierre), esfuerzo, fatiga, duración, notas y tiempo acumulado.
- Se valida al leer (`validarBorrador`): versión, rangos, ejercicios existentes y solo campos conocidos. Un borrador dañado o de otra versión avisa y no bloquea; no se borra solo.
- Al recargar se ofrece **Continuar** o **Descartar** (con confirmación). El historial nunca se toca.
- El id del borrador es el id del registro final: guardar dos veces, o recuperar un borrador cuyo registro ya existe, no duplica nada.
- **Regla de tiempo:** solo cuenta el tiempo con la página abierta y el cronómetro en marcha. Una sesión recuperada vuelve **en pausa** con el tiempo del último guardado; el tiempo con la página cerrada no se suma. Con la pestaña oculta pero viva (pantalla bloqueada) el tiempo sí corre. Tras un cierre brusco se pueden perder hasta 10 s.
- Si el navegador no puede escribir, se muestra un aviso y la sesión sigue funcionando; si falla el guardado del registro final, el borrador se conserva para reintentar.
- Varias pestañas: si otra pestaña escribe o termina la misma sesión, esta deja de guardar el borrador y avisa; se puede elegir «Seguir en esta pestaña». No hay fusión de datos entre pestañas.
- Repeticiones y segundos se acotan al teclearlos (999 y 7200), igual que el validador del historial, para que un dato absurdo no invalide el almacenamiento.
- Al pasar la medianoche con la sesión abierta no se reinicia nada; el registro conserva el día en que empezó.
- Al recuperar, «ya guardada» se decide mirando lo escrito en disco, no la memoria.
- «Borrar todos mis datos» también elimina el borrador.

### Entrenamiento guiado (`guia.ts`, `vistas/Guia.tsx`, `lib/sonido.ts`)

- Fases de **trabajo** y **descanso**. Las series de tiempo tienen cuenta atrás y, al llegar a cero, se marcan solas como hechas. Las de repeticiones no tienen límite: se cierran con «Serie hecha». Tras cada serie hay el descanso de la ficha (`descansoSeg`, máximo 10 min), salvo que no quede trabajo. «Saltar descanso» lo corta a conciencia.
- **Un solo cronómetro de sesión.** El reloj de la fase mide solo la fase en curso, nunca se suma al total y se pausa, se reanuda y se termina en el mismo instante que el de la sesión.
- Un único tic por segundo (`useEffectEvent`) que cae justo cuando el reloj de la fase cumple un segundo entero, también tras una pausa con fracciones acumuladas. La fase siguiente empieza en el instante en que venció la anterior, no cuando llega el tic, para que no se acumule desfase.
- La posición (ejercicio y serie) no se guarda: sale de las series marcadas.
  - Marcar a mano la serie que tocaba equivale a «Serie hecha».
  - Teclear repeticiones o segundos, o marcar series sueltas de otro ejercicio, no mueve la posición ni reinicia la fase.
  - Desmarcar una serie lleva a ella, y su fase empieza de cero.
- La cuenta atrás sale de los segundos **previstos**, no del valor anotado en la serie: corregir ese valor no acorta ni completa la serie en curso.
- **Pantalla bloqueada o pestaña congelada:** si una fase vence con más de 3 s de retraso (`MARGEN_RETRASO_MS`), la serie **no** se da por hecha ni se encadenan fases. El panel dice que el tiempo se cumplió y espera a «Serie hecha». Un descanso vencido tarde da paso al trabajo desde ese momento. El total de la sesión sigue la regla de tiempo de arriba.
- «Pasar al siguiente ejercicio» pide confirmación. Las series que faltan **no** se marcan como hechas: vuelven al final y se puede terminar sin ellas.
- Persistencia: el borrador guarda `guia` = `{ fase, faseMs, descansoMs? }`. Al recargar, la fase vuelve **en pausa** con su tiempo, igual que la sesión.
- **Compatibilidad del formato (sin cambio de versión, probado):**
  - `guia` es opcional. Un borrador o una copia sin ella sigue siendo válido y empieza en «trabajo» en pausa.
  - Una `guia` dañada se descarta sin perder las series.
  - El validador solo copia campos conocidos e ignora los demás: una copia con `guia` abierta en la versión anterior se restaura sin la fase, porque la integridad se calcula sobre el contenido tal cual llega.
- Señales: pitidos generados en el dispositivo con Web Audio (sin archivos ni red), habilitados por el primer toque del usuario. Hay 3 pitidos de cuenta atrás, uno de fin de serie y otro de vuelta al trabajo. La vibración es opcional y se apaga junto con el sonido. Las señales visuales y el anuncio `aria-live` (solo en las transiciones, no cada segundo) funcionan siempre.
- **Modo cancha:** botones y cifras grandes. Oculta la lista de ejercicios mientras queda trabajo. El sonido y el modo cancha valen para la sesión abierta y no se guardan.
- Inicio avisa de una sesión sin terminar (de esta pestaña, de otra o de una restauración) y lleva a continuarla en Entrenar, donde se decide continuar o descartar.

## Demostraciones de ejercicios (`demostraciones.ts`, `esquemas.ts`, `gestos.ts`)

Cada ficha dice qué tipo de ayuda visual tiene. Ninguna es un vídeo ni una demostración revisada por un entrenador titulado, y la ficha lo dice. Son datos del código (`multimedia.escenaId`, `multimedia.demos`): no se guardan ni viajan en las copias.

| Tipo | Qué es | Cuándo |
|---|---|---|
| Animación táctica (`escenas.ts`) | Cancha entera desde arriba | Jugadas y situaciones de partido |
| Esquema del ejercicio (`esquemas.ts`, `esquemas-ampliacion.ts`) | Zona real a escala desde arriba (pared, cuadrado, conos, portería de 3 m), con una marca de hacia dónde mira cada persona | Organización, recorridos, de frente, de lado o de espaldas |
| Ilustración del gesto (`gestos.ts`) | Figura articulada en vista lateral o frontal | Posturas y gestos del cuerpo (fuerza, saltos, porteros) |

- **Movimiento:** curvas por tramo.
  - `suave`: arranca y frena.
  - `lineal`.
  - `fluida`: Catmull-Rom, para los zigzag sin pararse en cada punto.
  - `sube` / `baja`: un balón en el aire.
  - `acelera`: salida de velocidad, con velocidad final 1,5 veces la media.
- **Orientación:** fija, o `mirando: "avance"` (hacia donde se mueve). Solo se dibuja el recorrido del paso que se está explicando.
- **Validación automática (`tests/unit/calidad-demostraciones.test.ts`, muestreo cada 0,05 s):**
  - Velocidades humanas (personas ≤ 8,5 m/s, balón ≤ 25 m/s).
  - Quien supera 4 m/s mira hacia donde avanza: nadie esprinta de lado ni de espaldas.
  - Sin solapes entre personas; a 0,5 m o más de los conos.
  - Nada atraviesa una pared, y en los ejercicios de pared el balón llega a ella.
  - Un tiro que cruza la línea de gol entra entre los postes, y nadie se mete en la portería.
  - El balón empieza en los pies de alguien.
  - Mismas personas, porteros y material que la ficha.
  - Duración de 10 s como máximo.
- **Gestos (`gestos.ts` motor, `gestos-datos.ts` datos):**
  - Las posturas se escriben por puntos (cadera, tobillos, manos) y la cinemática inversa calcula los ángulos. Un punto fuera del alcance de la extremidad es un error al cargar, no una figura estirada.
  - Vista lateral (lado cercano claro, lejano oscuro) o frontal (caderas y hombros separados que giran con el tronco; la flexión se ve como escorzo).
  - En la vista frontal los ángulos son proyecciones: allí se comprueba que ningún hueso se vea más largo de lo que es, el suelo y los apoyos, pero no los rangos articulares.
  - Quien hace falta y no se dibuja (p. ej. quien lanza al portero desde 6 metros) cuenta en `personasFuera` y lo dicen la descripción y los pasos.
  - Los ángulos de las extremidades se interpolan por el camino corto (un brazo no da la vuelta entera para pasar de 180° a −110°).
  - Huesos de longitud fija.
  - Rangos articulares (rodilla 0–155°, codo 0–150°, cadera −35–140°, tobillo −40–55°).
  - Nada bajo el suelo.
  - Apoyos declarados que tocan el suelo.
  - Contactos con el balón.
  - Un ancla para que un pie apoyado no resbale.
- **Gestos con balón físico (`balonFisico`, lote 37):** amplía el contrato sin cambiar los gestos anteriores (todos los campos nuevos son opcionales; no hay datos persistidos de gestos).
  - Superficies de contacto `pecho` y `muslo:i`: en la piel, por delante del eje del tronco o del muslo, y giran con él.
  - Un tramo con `vuelo` es la parábola con gravedad (9,81 m/s²) que une sus extremos en ese tiempo: la altura del balón es real. `tramosBalon` da la velocidad de salida y de llegada de cada tramo.
  - En modo `balonFisico`, fuera del suelo el balón solo va en vuelo o llevado por el cuerpo (contacto en los dos extremos), no se superpone al cuerpo de nadie (vista lateral) y cada bote devuelve entre el 40 y el 62 % de la velocidad vertical (Regla 2, S1: de 2 m, primer bote de 50 a 65 cm). La vista dibuja líneas de altura a 1 y 2 m.
  - `contacto.amortigua`: el balón sale a menos de la mitad de la velocidad con que llegó. `contactoInicial`: el balón empieza sujeto (p. ej. en las manos de quien lanza).
  - `contactosEn` marca con un anillo y su nombre la superficie que toca el balón, un poco antes y después del toque (no la mano que lanza).
  - `fidelidad` separa en la ficha lo que el dibujo muestra de verdad y lo que queda solo en el texto.
- **Modelo físico del balón: qué es cada parámetro (revisión del lote 50).** Pasar las pruebas demuestra que los datos cumplen el modelo, no que el modelo esté validado con mediciones de un balón real.

  | Parámetro | Valor | Tipo |
  |---|---|---|
  | Gravedad | 9,81 m/s² | Física |
  | Radio del balón | 0,11 m (talla 4: 62–64 cm de circunferencia) | Reglamento (Regla 2, S1), redondeado |
  | Bote: parte de la velocidad vertical que devuelve | 40–62 % | Reglamento: de 2 m, primer bote de 50–65 cm (S1), más margen por el suelo |
  | Bote o toma de tierra: parte de la velocidad horizontal que conserva | 60–100 % | Mecánica de sólido rígido: esfera hueca sin efecto (I = 2/3·m·R²), que como mucho pasa a rodar al 3/5. Supone que el balón no lleva efecto |
  | Cambio de velocidad sin contacto | ≤ 0,5 m/s | Aproximación visual: lo que no se nota al verlo |
  | Frenada al rodar | uniforme hasta pararse (curva «sube») | Aproximación pedagógica; el valor del rozamiento en pista no está medido [H] |
  | Velocidad máxima | 30 m/s | Cota prudente [H] |
  | Amortiguar | sale a ≤ 50 % de la velocidad de llegada | Regla pedagógica de la app [P] |
  | Velocidades y ángulos de cada tiro | p. ej. 14 m/s raso | Elegidos para que las alturas en la portería sean las del ejercicio [H] |

  Las velocidades al principio y al final de un tramo rodado siguen la pendiente de su curva (`tramosBalon`): «sube» arranca al doble de la media y acaba parado. Así se comprueba la continuidad, aunque el movimiento se describa con pocos puntos.
- **Varios balones y huellas (lote 45):** hasta 3 balones por gesto (`MAX_BALONES_GESTO`); `aparece` y `desaparece` dicen cuándo se dibuja cada uno (p. ej. otro balón colocado en el mismo sitio, o un tiro que sale de la imagen hacia la portería), y la validación solo mira posición, suelo, choques y cámara mientras está a la vista. `huella` deja dibujado el recorrido tras el golpeo, con su nombre, para comparar tiros. `contactosEn` devuelve también el balón (`objeto`) y la `zona` golpeada (dirección desde su centro), que la vista marca con un punto en el balón. En la vista lateral el balón va en el plano del lado cercano: el brazo y la pierna del otro lado (p. ej. el pie de apoyo junto al balón) quedan detrás y no cuentan como choque.
- **Cámara que sigue la acción (`camara`, lote 44):** campo opcional; una ventana de `ancho` metros (entre 2,4 m y el ancho de la escena menos 0,5 m) que se desplaza en horizontal por `puntos` `{t, x}` con arranque y frenada suaves (`encuadreEn`). La altura no se recorta: se agranda todo el dibujo (en el control de pecho, 1,77 veces). `validarGesto` exige que la ventana no salga de la escena, que no pase de 5 m/s y que el balón y la superficie que lo toca se vean enteros en todo momento. `VistaGesto` la usa con `seguir`; `ReproductorDemo` la activa por defecto en pantallas de menos de 640 px y el botón «Seguir la acción» (`aria-pressed`) deja elegir. Quien queda fuera del encuadre (sin cabeza ni cadera a la vista) se señala en el borde («◀ Tú», «Lanza ▶»).
- **Revisión independiente deportiva y visual (2026-11-18):** encontró y se corrigieron:
  - Recorridos que entraban en el rondo.
  - Esprints que frenaban antes del cono.
  - Pases que no iban al espacio.
  - Flechas mal orientadas.
  - Rótulos superpuestos.
  - Contrastes por debajo de 3:1.
  - El foco perdido en «Paso siguiente».
  - La cancha táctica, que en móvil se dibujaba reflejada en lugar de girada.
- **Sin demostración, documentados en `PENDIENTES`:** «Salidas a la señal» (dos personas y una carrera, que el modelo todavía no dibuja de forma fiable) y «Caída lateral desde rodillas» (retirada tras la revisión deportiva: de frente la figura parecía de pie y caía en bloque). De la ampliación faltan frenadas y aterrizajes, Copenhague, salto horizontal y arrancada, escalera, técnica de carrera y la rutina técnica en cuadrado (carreras, apoyos de pies o gestos que el modelo aún no dibuja de forma fiable), y «Finalizar con defensor encima» (con 2 personas y sin pared en el material, la ficha no dice quién pasa: hay que corregir la ficha antes de dibujarlo).
- **Lo que un esquema no puede mostrar lo dice el paso con palabras:** el gesto de movilidad en la activación y las pisadas de suela desde arriba. Los ejercicios sin demostración todavía están listados en `PENDIENTES` de la prueba de calidad. Si uno no se puede representar bien, se documenta allí en lugar de inventarlo.

## Mente y Flow (`mente.ts`, `vistas/Mente.tsx`, `components/ReproductorGuion.tsx`)

Sección de preparación mental para fútbol sala en `/mente` (navegación secundaria: barra lateral en escritorio y «Más» en móvil) y una página por práctica en `/mente/[id]`, prerenderizadas y disponibles sin conexión.

- **Contenido original** (`SESIONES_MENTE`): 7 prácticas guiadas, una por tema como mínimo (concentración, visualización, confianza, respiración, manejo de errores y rutinas), y 6 podcasts con guion completo (de 4 a 5 minutos a 130 palabras por minuto). Es práctica de campo: no hay fuentes de psicología en `fuentes.ts`, así que los textos no afirman resultados («a muchos jugadores les ayuda…», «puede ayudarte…»). La prueba unitaria prohíbe promesas («garantiza», «te hará entrar») y lenguaje clínico. Un aviso fijo en la sección y en cada práctica dice que nada garantiza el flow y que no sustituye a un profesional de la salud.
- **Duración real:** se calcula del guion (`duracionEstimadaSeg`: palabras a 130 por minuto más los silencios). Inicio, total y posición salen de un único cálculo de límites (`limitesGuion`), para que el redondeo no salte frases ni impida terminar.
- **Reproductor** (`ReproductorGuion`):
  - **Lectura guiada** (siempre disponible): el texto avanza frase a frase con sus silencios, con pausa, continuar, frase anterior y siguiente, salto a cualquier frase de la transcripción, velocidad (más lenta, normal y más rápida), progreso y tiempo restante. Las frases y los silencios se anuncian al lector de pantalla (se puede desactivar).
  - **Voz del dispositivo** (Web Speech API): solo con una voz en español que el navegador declara instalada (`localService`). Si no hay ninguna, la opción aparece desactivada y explica por qué. Nunca se usa otra voz: si la voz local desaparece se vuelve a la lectura guiada y, si el navegador no la acepta, no se habla. Un vigilante avisa si la voz no empieza en 3 s. Al pausar a media frase, la frase vuelve a empezar; en su silencio, se sigue con la siguiente.
  - Al ocultarse la página (pantalla bloqueada u otra aplicación) se pausa todo.
- **Prepararme para Flow** (`prepararmeParaFlow`): según el momento (antes de entrenar, antes de un partido, descanso, después), la duración (3, 5 o 10 minutos; en el descanso solo 3 o 5) y el objetivo (concentración, calma, confianza o activación; después de jugar solo calma o confianza). Empieza con la respiración 4-6, prioriza los bloques del objetivo sin pasarse del tiempo y cierra con la intención (antes de entrenar o de un partido) o con «una cosa a mantener y una a cambiar» (descanso). Con el objetivo de activarse, los bloques activos van justo antes del cierre; sin ese objetivo no entran. Es determinista y no guarda nada: no cambia el formato de los datos ni de las copias.
- **Audio:** ninguna práctica ni podcast tiene audio grabado. Las tarjetas lo dicen («Solo guion: sin audio grabado»). La voz del dispositivo es sintética y no es un audio. No se generan archivos con las voces de Windows porque su licencia no permite con claridad redistribuirlos. Si una sesión declara `audio`, la prueba unitaria exige que el archivo exista en `public/`.

## Entrenador inteligente (`entrenador.ts`)

`MotorEntrenador.sugerir(contexto)` recibe perfil, plan y registros, y devuelve sugerencias con su motivo. Hoy lo implementa un motor de reglas (cansancio alto, esfuerzo medio alto, semana de descarga, vuelta tras un parón). Un motor con IA puede implementar la misma interfaz en una ruta de servidor:

- recibe solo datos que el usuario ha registrado;
- devuelve sugerencias de carga con el dato que las motiva;
- no diagnostica ni da consejo médico, y sus textos pasan por las mismas etiquetas de evidencia.

## Pregunta al entrenador (`asistente.ts`, `vistas/EntrenadorIA.tsx`, lote 57)

**Auditoría previa (2026-12-07):**
- **Ya existía y funcionaba:**
  - El motor de reglas de carga (`entrenador.ts`), usado en Inicio y Entrenar.
  - El buscador de ejercicios por palabras (`busqueda.ts`).
  - La práctica por competencia, «Por dónde seguir», el recorrido de cada competencia y las rutas.
- **No existía:** ninguna interfaz de conversación, ningún modelo generativo, ninguna dependencia de IA ni ningún proveedor.
- **En el equipo:** no hay Ollama ni ningún servidor de modelos local. No se descargó ningún modelo (sin autorización y con 6 GB de RAM).

**Qué es cada cosa:**
- **A. Reglas explicables:** detecta la intención (seguridad, explicar, comparar, ejercicios, sesión, jugada, ruta, por qué, evaluación, partido o carga) con expresiones fijas.
- **B. Recuperación de contenido:** un índice único de ejercicios, lecciones, conceptos, jugadas, situaciones, competencias y rutas. Puntúa cada palabra según lo rara que es y dónde aparece (el título pesa más), con sinónimos («arquero» → «portero») y expresiones («después de perder» → «tras perder transición»).
- **C. Modelo generativo:** no hay. La pantalla lo dice («No es un modelo de lenguaje»; «Modelo generativo: no configurado»).
- **D. Datos personales:**
  - Lee el perfil (nivel, material, molestias, personas, posición), el historial (fatiga y esfuerzo) y el aprendizaje, solo para filtrar y explicar.
  - Las sesiones las arma `construirSesion` y los ejercicios pasan por `ejerciciosDisponibles`: no se salta ninguna regla.
  - Con fatiga alta, solo trabajo suave.
  - Ante dolor o lesión no propone ejercicios y remite a un profesional sanitario.
- **E. Lo que todavía no existe:**
  - Analizar partidos, porque no se registran.
  - Recordar la conversación: es efímera y no se guarda.
  - Generar jugadas nuevas.

**Garantías comprobadas en las pruebas:**
- Todos los enlaces apuntan a ids que existen.
- Un texto con instrucciones o direcciones ajenas no cambia el comportamiento.
- Nunca se presenta como modelo de lenguaje.

### Nivel B: modelo de lenguaje opcional (`asistente-generativo.ts`, lote 58)

- **Contrato:** el modelo solo REDACTA una respuesta que el motor offline ya verificó. No elige ejercicios, no crea enlaces y no cambia recomendaciones: los enlaces y los datos que se muestran siguen siendo los del motor.
- **Qué se envía:** la pregunta y la respuesta verificada, sin enlaces. Nunca el perfil, el historial ni la conversación (comprobado en unitarias y en e2e).
- **Protecciones:**
  - El contenido va entre `<datos>` como datos no confiables y se quitan las marcas que intenten cerrarlo.
  - Ante dolor o lesión no se llama al modelo.
  - La salida se limpia de direcciones y rutas y se recorta a 1200 caracteres.
  - Si el modelo falla o pasa de 60 s, se informa del error y la respuesta verificada sigue ahí.
- **Proveedores:**
  - Solo uno real: **Ollama local**, gratuito y que se instala aparte. La dirección tiene que ser `localhost`, `127.0.0.1` o `[::1]`.
  - La app no instala nada ni descarga modelos. Se activa a mano en «Modelo de lenguaje local»: probar la conexión, elegir un modelo instalado y aceptar el consentimiento. No se guarda.
  - No hay proveedores externos ni claves en el frontend. Uno externo exigiría una ruta de servidor con la clave del usuario y un consentimiento explícito; está propuesto, no hecho.
- **Estado:**
  - **Probado solo con proveedores simulados:** unitarias con un `fetch` falso y e2e que interceptan `localhost:11434`.
  - **No se ha comprobado con inferencia real:** en el equipo de desarrollo no hay Ollama ni modelos, y no se descargó ninguno.
  - Para usarlo desde una web desplegada, Ollama tiene que permitir ese origen (`OLLAMA_ORIGINS`).

### Entrenador generativo multidispositivo (lote 60)

**Objetivo:** que cualquier móvil (PWA o Android) pregunte en lenguaje libre a un modelo de lenguaje real, sin depender del ordenador de nadie ni obligar a instalar modelos.

```
Móvil (PWA / Android, la misma web) ──POST /api/entrenador──▶ Servidor Next.js
                                                               ├─ validación y límites (entrenador-servicio.ts, puro)
                                                               ├─ recuperación del catálogo (asistente.ts: buscarEnCatalogo)
                                                               ├─ reglas de seguridad (dolor → respuesta fija, sin modelo)
                                                               └─ proveedor (entrenador-proveedores.ts) ──▶ API del modelo
Configuración y claves: src/servidor/entrenador-ia.ts (solo servidor, variables de entorno)
```

- **Separación:**
  - **Cliente** (`vistas/EntrenadorIA.tsx`): conversación efímera y avisos de modo.
  - **Servicio** (`domain/entrenador-servicio.ts`): validación, límites, contexto, mensajes y salida. Puro y probado.
  - **Proveedores** (`domain/entrenador-proveedores.ts`, intercambiables tras la interfaz `ProveedorModelo`).
  - **Configuración** (`servidor/entrenador-ia.ts`, con `server-only`).
  - **Ruta** (`app/api/entrenador/route.ts`).
- **Excepción a AGENTS.md:** AGENTS.md pide funcionar «sin servidor». La API es opcional y aditiva, y la pidió el usuario (2026-12-08). Sin configurar, responde 503 y todo lo demás sigue local y sin conexión. Conviene que el responsable de AGENTS.md lo actualice.
- **Solo POST,** también para consultar el estado (`{"tipo":"estado"}`): el service worker solo guarda GET del mismo origen, así que nunca sirve una respuesta antigua del entrenador. La ruta no se precarga.
- **Recuperación:**
  - Hasta 6 documentos reales (lección o concepto, jugada o situación, ejercicios), buscados con la pregunta actual y la anterior.
  - Van numerados entre `<documentos>` como datos no confiables. El modelo los cita como `[n]` y el servidor convierte cada cita en su enlace.
  - Las citas a documentos inexistentes, las direcciones y las rutas se eliminan.
  - Sin documentos, el modelo puede explicar con su conocimiento general diciendo que la app no tiene ficha.
- **Conversación:**
  - La envía el cliente en cada petición: como mucho 12 turnos, 1000 caracteres por pregunta y 8000 en total.
  - El servidor no la guarda y no hay estado compartido entre usuarios salvo los contadores de uso.
  - Del perfil solo pueden llegar la posición y el nivel, si la persona marca la casilla.
- **Seguridad y consumo:**
  - Cuerpo de 40 KB como máximo. Se rechazan otros orígenes del navegador (403). Sin caché (`no-store`). Tiempo máximo de 45 s.
  - Límites por cliente: 6 por minuto y 60 por día. Topes globales: 500 peticiones y 2 M de tokens al día.
  - La clave de cada cliente es un resumen SHA-256 con sal de su dirección, calculado en el servidor; nunca se acepta un identificador del cliente.
  - Ante dolor o lesión no se llama al modelo.
- **Proveedor implementado:** Claude por la API de Mensajes, con HTTP directo, porque AGENTS.md no permite descargar el SDK sin autorización (si se autoriza, conviene pasar a `@anthropic-ai/sdk`).
  - Modelo por defecto `claude-opus-5-5`, configurable.
  - Esfuerzo `low` (chat), `max_tokens` 4096 y reglas en caché del proveedor (`cache_control`).
  - Recambio del servidor ante una negativa (`fallbacks: "default"` con la beta `server-side-fallback-2026-07-01`).
- **Variables de entorno del servidor:**
  - `FV_IA_PROVEEDOR` (`anthropic` o `simulado`).
  - `ANTHROPIC_API_KEY`.
  - `FV_IA_MODELO`.
  - `FV_IA_POR_MINUTO`, `FV_IA_POR_DIA`, `FV_IA_GLOBAL_POR_DIA`, `FV_IA_TOKENS_POR_DIA`.
  - `FV_IA_SECRETO`.
  - `FV_IA_SALTOS_PROXY` (proxies de confianza delante del servidor; 0 por defecto).

  Ninguna lleva el prefijo `NEXT_PUBLIC_`, así que no llegan al cliente ni al paquete Android.
- **Costes:** precios por millón de tokens según la tabla de la skill de la API de Claude, en caché a 2026-11-03; compruébalos en la página de precios antes de desplegar.

  | Modelo | Entrada | Salida |
  |---|---|---|
  | Claude Opus 5.5 | 4 $ | 20 $ |
  | Claude Sonnet 5.5 | 2 $ | 10 $ |
  | Claude Haiku 5.5 | 0,10 $ | 0,50 $ (hasta 100 K de entrada) |

  Estimación propia, no medida: unos 3000 tokens de entrada y 600 de salida por pregunta salen a unos 0,02–0,03 $ con Opus 5.5 y a menos de 0,001 $ con Haiku 5.5. Elegir un modelo más barato es decisión del responsable: `FV_IA_MODELO`. No se ha comparado con otros proveedores porque no se verificaron sus precios ni sus cuotas en esta sesión; la interfaz permite añadirlos.
- **Pendiente para muchos usuarios:**
  - Los límites viven en la memoria de cada instancia; con varias instancias, hace falta un almacén compartido.
  - Las cabeceras reenviadas (`x-forwarded-for`) las puede inventar cualquier cliente. Solo se usan si se declara con `FV_IA_SALTOS_PROXY=N` cuántos proxies de confianza hay delante; entonces se toma la dirección que añadió el más externo de ellos (la N-ésima desde la derecha). Sin declararlo, todos comparten una sola clave: el límite por cliente actúa como un límite global por minuto. Hallado por la revisión automática de seguridad.
  - El cliente puede inventar turnos del «entrenador» en su propio historial; solo le afecta a él.
- **Despliegue Android/PWA:** desplegar la app Next.js en un servidor Node, con las variables de entorno en el panel del alojamiento. La PWA instalada o una TWA de Android usan el mismo origen, así que no hace falta CORS. Nada de esto está hecho: no se ha desplegado ni se ha hecho ninguna petición real a un modelo.

### Google Gemini como proveedor principal (lote 62)

- **Proveedor:** `proveedorGemini` (`domain/entrenador-proveedores.ts`) usa la API HTTP documentada `POST /v1beta/models/{modelo}:generateContent`, sin SDK.
  - La clave va en la cabecera `x-goog-api-key`.
  - Las reglas van en `system_instruction` y la conversación en `contents`, con los papeles `user` y `model`.
  - `generationConfig`: `maxOutputTokens` 4096 (incluye los tokens de razonamiento) y `thinkingConfig.thinkingLevel: "low"`, admitido por todos los modelos de la lista, para dar menos espera en el chat.
  - No se muestran las partes de razonamiento (`thought`). Los bloqueos (`promptFeedback.blockReason` o un `finishReason` de seguridad) cuentan como negativa y `MAX_TOKENS` como respuesta cortada.
- **Activación:** `FV_IA_PROVEEDOR=gemini` y `GEMINI_API_KEY` en `.env.local` (ignorado por Git) o en las variables privadas del alojamiento. Claude queda como opción desactivada (`anthropic`).
- **Modelo:**
  - Por defecto `gemini-3.8-flash`: estable, con nivel gratuito según la página oficial de precios (consultada el 2026-12-08) y el Flash más reciente.
  - `FV_IA_MODELO` solo admite modelos con nivel gratuito (`MODELOS_GEMINI_GRATUITOS`: `gemini-3.8-flash`, `gemini-3.6-flash`, `gemini-3.5-flash-lite` y `gemini-3.1-flash-lite`). Con cualquier otro, el servicio queda desactivado. Los Pro y `gemini-4-carbon`, `gemini-4-neon` y `gemini-4-argon` no tienen nivel gratuito.
- **Gasto cero:**
  - Ante un 429 (cuota gratuita agotada), un 403, un problema de facturación o de región, o un modelo no encontrado, NO se reintenta ni se pasa a otro modelo ni a Claude. La app responde con el entrenador offline y lo dice.
  - Límites de partida más bajos con Gemini (`LIMITES_GEMINI`): 4 por minuto y 30 al día por cliente; 200 peticiones y 1 M de tokens al día en total.
  - Google no publica las cifras del nivel gratuito: se ven en AI Studio y van por proyecto, no por clave. Hay que ajustar los límites por debajo de ellas.
  - La única garantía real es que el proyecto de Google NO tenga facturación activada: con facturación, incluso estos modelos se cobran. El código no puede comprobarlo.
- **Privacidad:** en el nivel gratuito, Google puede usar el contenido para mejorar sus productos (fila «Used to improve our products»: «Yes»). La API de estado lo indica (`usaLosDatos`) y la pantalla pide no escribir datos personales.
- **Pruebas sin peticiones reales:** `next start` carga `.env.local`. Por eso `playwright.config.ts` fija `FV_IA_PROVEEDOR=ninguno` salvo con `simulado`, y el e2e `entrenador` comprueba que el servidor de pruebas sale «no configurado» aunque `.env.local` tenga Gemini.

### Elegir con quién hablar: Entrenador Futsal Vision o Gemini (lote 89)

- **Antes:** si el servidor tenía Gemini activado, todas las preguntas iban a Gemini; el entrenador propio solo respondía como respaldo.
- **Ahora:** un selector en la pantalla («¿Con quién quieres hablar?», dos opciones de radio) decide.
  - **Entrenador Futsal Vision** (por defecto): el motor de `asistente.ts` en el dispositivo. Reglas explicables y recuperación sobre el contenido de la app; **no es un modelo de lenguaje**. Funciona sin conexión y **no hace ninguna petición** a `/api/entrenador` con preguntas (solo la consulta de estado para mostrar si Gemini está disponible).
  - **Gemini:** el servicio del servidor de siempre (lotes 60–62), sin cambios en la ruta, los límites ni las claves. Si no está activado, no hay conexión o falla, responde el propio y se dice por qué.
- **Lógica pura** en `domain/eleccion-entrenador.ts`: `decidirRuta` (quién responde), `historialParaServicio` (el hilo para Gemini, dentro de `MAX_TEXTO_TOTAL`; de los turnos del propio solo viaja la pregunta, con `RESPUESTA_LOCAL_NO_ENVIADA` en lugar de su respuesta, que puede usar el perfil), `nombreGenerativo` y `disponibilidadGenerativo`.
- **Preferencia del dispositivo** en `lib/eleccion-entrenador.ts`: clave propia `fv-entrenador-proveedor`, como el tema. No forma parte de `DatosApp` ni de las copias (no necesita migración) y se sincroniza entre pestañas con el evento `storage`. Un valor desconocido vuelve al entrenador propio.
- **Cada respuesta dice quién la escribió:** «Entrenador Futsal Vision · reglas y contenido de la app» o «Gemini · modelo».
- **Codex:** `codex/auditoria-entrenador` también cambia `preguntar` en `EntrenadorIA.tsx` (`conversarLocal`, práctica personal siempre local, recorte del historial). Al integrarla: conservar `decidirRuta` como primera decisión, mantener su regla de práctica personal después y sustituir su recorte por `historialParaServicio`.

## Vídeos externos en las fichas (lotes 90–91)

- **Manifiesto** `domain/videos.ts` (datos del código, fuera de las copias): cada vídeo con su autor, licencia, evidencia del permiso, fecha de verificación, modalidad (`insercion`, `enlace`, `local`), restricciones y estado. La ficha solo muestra los `integrado` (`videosDeEjercicio`).
- **Componente** `components/VideoExterno.tsx`: no contacta con YouTube hasta que se pulsa; usa `youtube-nocookie.com` y un solo iframe por ficha. `ReproductorVideo` sigue para `multimedia.video` (archivos propios, hoy ninguno).
- El service worker solo guarda GET del mismo origen, así que los vídeos externos nunca se precargan ni se guardan. Detalle y propuesta de vídeos propios descargables en `docs/VIDEOS.md`.

## Favoritos, vistos y «última vez que lo hiciste» (lote 101)

- **Campo opcional `DatosApp.biblioteca`** (`domain/biblioteca-personal.ts`): `favoritos` y `vistos`, cada uno con `{ ejercicioId, fecha }`. Como `aprendizaje`: sin migración, solo aparece cuando se usa, y los datos y copias anteriores se leen idénticos (probado).
- **Validación:** si el campo no tiene forma de listas, se rechaza como cualquier dato inválido; las marcas dañadas o de ejercicios que ya no existen se ignoran y se quitan repetidas. Límites: 300 favoritos y 20 vistos.
- **Copias:** al combinar se unen favoritos y vistos (`combinarBiblioteca`). Un favorito quitado en un dispositivo vuelve si se combina con una copia que lo tenía: combinar solo añade.
- **Tres cosas distintas:** favorito (lo marca la persona), visto (abrió la ficha) y hecho (sale de `registros[].items` con alguna serie hecha; no se guarda aparte).
- **Sin escrituras inútiles:** `anotarVisto` devuelve el mismo objeto si ese ejercicio ya es el último visto de hoy, y la ficha solo llama a `actualizar` cuando hay cambio. No se tocó `lib/almacen.ts` (lo modifican 8 ramas Codex).

## Camino a servidor

1. Implementar `Repositorio` contra una API (rutas de Next.js) con PostgreSQL. Tablas previstas: `usuarios`, `perfiles`, `planes`, `sesiones_plan`, `registros`, `series_registro`, `evaluaciones`. El contenido (`ejercicios`, `escenas`) puede seguir en código o pasar a tablas.
2. Autenticación con una librería abierta y sesiones en la misma base de datos.
3. Multimedia en almacenamiento de objetos compatible con S3; en local, la carpeta `public/media`.
4. `validarDatos` ya valida todo lo que entra de fuera y sirve igual en el servidor.

## Camino a Android

`src/domain` se mueve a un paquete compartido sin cambios. La app Expo implementa `Repositorio` sobre el almacenamiento del dispositivo y dibuja la cancha con `react-native-svg`, usando las mismas escenas.

## Modo sin conexión (PWA)

**Los datos ya eran locales** (`localStorage`: historial, perfil y borrador de la sesión en curso), así que sin conexión se puede entrenar y guardar con o sin service worker. Lo que faltaba era la interfaz: sin red, recargar fallaba. El service worker solo guarda la interfaz y **nunca toca los datos**.

- **Generación:** `npm run build` ejecuta `next build` y después `scripts/generar-sw.ts`, que escribe `public/sw.js` (ignorado por Git) desde `scripts/sw-plantilla.js` con el id del build, las páginas prerenderizadas y los estáticos con hash. Usar `npx next build` a secas no lo genera.
- **Caché versionada** `fv-<id del build>`: se precarga entera al instalar (todo o nada), con 6 descargas a la vez como máximo: lanzar las ~120 de golpe agotaba los recursos de Chromium con poca memoria (`net::ERR_INSUFFICIENT_RESOURCES`) y la instalación fallaba entera. Si una descarga falla, se borra lo ya guardado de esa versión. Al activar se borran las `fv-*` de otras versiones.
- **Navegación:** red primero (máx. 4 s); sin red, la copia guardada; si la pantalla no se descargó, `public/offline.html`. Un 404 real del servidor se respeta y no se guarda.
- **`/_next/static/*`:** caché primero (nombres con hash). La precarga codifica los segmentos de la URL para que coincidan con las peticiones del navegador, incluso en rutas dinámicas con corchetes. **Peticiones RSC:** solo red; si fallan, Next hace una navegación completa que atiende la regla anterior.
- **Caché llena o inaccesible:** durante el uso, una lectura fallida deja paso a la red y una escritura fallida conserva la respuesta recibida. La instalación sigue exigiendo una precarga completa.
- **Actualizaciones:** la versión nueva se instala en segundo plano y **no se activa sola**. Aparece «Hay una versión nueva» con un botón «Actualizar»; así no se cambia de versión en mitad de un entrenamiento (el borrador no se toca).
- **Indicador** (`EstadoConexion`): «Sin conexión», «Conexión recuperada», «Lista para usar sin conexión». Pide `navigator.storage.persist()` para que el navegador no borre los datos con poco espacio (puede denegarse).
- **Instalable:** `src/app/manifest.ts` e iconos en `public/icons` (`scripts/generar-iconos.mjs`).
- **Protección de registros:** el id del borrador es el del registro; guardar o reconectar no duplica nada. Sin servidor no hay nada que sincronizar al volver la conexión: solo se comprueban versiones nuevas.

Limitaciones reales:
- Solo en producción y con HTTPS o `localhost`; en `next dev` no se registra.
- No se guardan vídeos (no existen). Cuando los haya, habrá que decidir qué descargar y con qué límite de espacio.
- La primera visita debe hacerse con conexión; hasta que el service worker toma el control no hay modo sin conexión.
- Safari/iOS puede borrar `localStorage` y las cachés de un sitio sin usar durante 7 días si no está instalado en la pantalla de inicio. Los datos no tienen copia en un servidor.
- Sin conexión, Next registra en consola un aviso al abandonar una navegación suave; la pantalla se abre igual desde la caché.
- Probado en Chromium, no en Firefox, Safari ni dispositivos Android reales.

## Copias de seguridad y protección de datos

Los datos solo existen en este dispositivo, así que una copia fuera de él es la única protección frente a borrar los datos del navegador, cambiar de móvil o una purga del sistema. Todo ocurre en el dispositivo: sin cuentas, sin servidor, sin telemetría y sin conexión (`src/domain/copia.ts`, `respaldo.ts`, `src/lib/copias.ts`, `cifrado.ts`, vista `CopiasSeguridad.tsx` dentro de Ajustes).

### Claves de `localStorage`

| Clave | Contenido | ¿Va en la copia? |
|---|---|---|
| `futsal-vision:v1` | Perfil, plan, sesiones, evaluaciones y ajustes (`DatosApp`) | Sí |
| `futsal-vision:sesion-en-curso` | Borrador de la sesión que se está haciendo | Sí (`sesionPendiente`) |
| `futsal-vision:copia-previa` | Lo que había justo antes de la última restauración, byte a byte | No |
| `futsal-vision:respaldo` | Última copia hecha y recordatorios (ajustes del dispositivo) | No |
| `futsal-vision:v1:ilegible` | Copia byte a byte de unos datos que no se pudieron leer, para que un guardado posterior no los destruya en silencio (se puede descargar desde «Estado de tus datos») | No |

### Formato `futsal-vision-copia`, versión 1

```json
{ "formato": "futsal-vision-copia", "version": 1, "creada": "2026-11-17T18:00:00.000Z", "app": "0.1.0",
  "datos": { /* DatosApp, versión 1 */ }, "sesionPendiente": null,
  "integridad": { "algoritmo": "SHA-256", "hash": "<64 hex>" } }
```

- El hash cubre `creada`, `version`, `datos` y `sesionPendiente`, serializados con las claves ordenadas. Detecta archivos dañados o editados a mano. **No es una firma**: quien edite el archivo puede recalcularlo. La autenticidad la da el cifrado.
- No contiene secretos, vídeos ni los ajustes del dispositivo. Solo los campos del dominio: lo demás se descarta al crearla.
- **Cifrado opcional** (`futsal-vision-copia-cifrada`): contraseña de 8 o más caracteres, PBKDF2-HMAC-SHA-256 con 600 000 iteraciones y sal de 16 bytes, y AES-256-GCM con IV de 12 bytes, todo con Web Crypto. Una contraseña errónea y un archivo alterado dan el mismo fallo. **Sin la contraseña no hay recuperación.** La cabecera se trata como no fiable (iteraciones entre 100 000 y 2 000 000, tamaños exactos).
- **Compatibilidad:** las copias antiguas (un `DatosApp` suelto con `version: 1`) se siguen aceptando, avisando de que no tienen comprobación de integridad.
- Si el navegador no ofrece Web Crypto (conexión no segura), se descarga una copia antigua sin integridad, avisándolo, en lugar de impedir copiar.

### Lectura estricta (`leerCopia`)

Rechaza, sin cambiar nada: archivos de más de 12 MB descifrados (el archivo cifrado puede ocupar hasta el doble por el base64), JSON ilegible, claves `__proto__`/`constructor`/`prototype`, formato distinto, **versión más nueva**, claves desconocidas en el sobre, integridad incorrecta, datos fuera de rango o con ejercicios que no existen, y sesión pendiente inválida. Los ids repetidos dentro del archivo se reducen al primero y se avisa. Una sesión pendiente que ya está entre las sesiones terminadas no se restaura como pendiente.

### Restauración transaccional (`restaurarCopia`)

1. Vista previa: qué contiene la copia (fecha, integridad, perfil, sesiones, evaluaciones, plan, sesión pendiente) y qué tienes ahora. Hasta confirmar no se escribe nada.
2. **Combinar** (opción por defecto): conserva todo lo actual y añade las sesiones y evaluaciones cuyo id no existe; no duplica, y mantiene tu perfil, plan y ajustes. **Reemplazar**: sustituye los datos por los de la copia.
3. Antes de escribir se guarda `copia-previa` y se comprueba que quedó bien. Si no hay espacio, **no se toca nada**.
4. Se escribe, se relee y se compara con lo esperado (y se vuelve a validar). Si algo no coincide, se **revierte** a los bytes originales y se avisa; si ni la reversión se puede confirmar, el mensaje lo dice y pide descargar una copia.
5. **Sesión pendiente:** la de este dispositivo nunca se pisa (tampoco una ilegible). La de la copia solo se recupera si aquí no hay ninguna.
6. Si los datos actuales están ilegibles, «Combinar» se niega y «Reemplazar» los conserva tal cual en la copia previa.
7. **Deshacer** recupera los datos de antes y guarda los actuales en su lugar, así que se puede volver a deshacer. «Borrar todos mis datos» elimina también la copia previa y los ajustes de copias.

### Avisos y estado

- Aviso discreto en el inicio con el texto «Tus entrenamientos y tu progreso se guardan en este dispositivo. Crea una copia de seguridad para evitar perderlos.» Solo si hay sesiones o un plan, el recordatorio está activo (nunca, 7, 14 o 30 días; por defecto 14) y no se ha aplazado. **Nunca aparece durante un entrenamiento** ni con una sesión pendiente.
- «Estado de tus datos» (Ajustes): conexión, dónde se guardan (solo este dispositivo, sin nube), tamaño con aviso cerca de 4 MB, última copia, protección del navegador (`storage.persisted()`, con botón para pedirla) y espacio estimado. Los fallos de escritura se muestran como alerta.
- La «última copia» indica cuándo se creó el archivo, no que esté a salvo: la app no puede saber dónde lo guardó la persona.

### Límites

- El hash no impide una manipulación deliberada; solo el cifrado la detecta.
- Hay una única copia previa: una segunda restauración sustituye a la primera.
- **Restauraciones simultáneas:** no hay bloqueo entre pestañas (`localStorage` no ofrece transacciones). Lo que sí se hace: cada guardado relee el disco y no sobrescribe lo que otra pestaña cambió; «Entrenar» no empieza una sesión si otra pestaña dejó una pendiente (la ofrece); y la restauración se niega si el último guardado falló (habría cambios sin guardar). Dos restauraciones lanzadas en el mismo instante desde dos pestañas siguen siendo una carrera posible: la segunda guarda como copia previa lo que dejó la primera, así que los datos de antes de la primera quedan solo en la copia que se descargó. Haz una copia antes de restaurar y no restaures desde dos pestañas a la vez.
- Una sesión pendiente que ocupe mucho espacio puede impedir guardar la copia previa; en ese caso no se restaura nada y se avisa.
- La copia con 5000 sesiones, 1000 evaluaciones y notas de 500 caracteres cabe en el límite y se cifra y vuelve a abrir correctamente (prueba unitaria).
- Safari/iOS puede borrar los datos de un sitio sin usar durante 7 días si no está instalado en la pantalla de inicio.

## Estado

Comprobado en esta versión (demostraciones, lote 2b, 2026-11-18, por tandas y con 1 worker de Playwright; los registros están en `registros-validacion/F4d-*.log`, que no se versiona):

- **830 pruebas unitarias pasan** (1 pendiente a propósito: criterio para menores; 831 en total, 15 archivos).
- **218 pruebas en Chromium pasan**, sin ninguna omitida ni fallida (109 por proyecto, móvil y escritorio): demostraciones de ejercicios (esquemas e ilustraciones del gesto; reproducción, paso a paso con movimiento reducido, anuncio del paso, axe a 360 y 1280 px, cancha en vertical sin reflejo), entrenamiento guiado (cuenta atrás, descanso, pausa y recarga con reloj simulado, confirmación al saltar, modo cancha, aviso en Inicio, axe a 360 y 1280 px), páginas de área y temas, sesión por área, modo sin conexión, sesión en curso y recarga, copias de seguridad (exportar, restaurar, cifrado, archivos corruptos, fallos de escritura, conflictos entre pestañas, accesibilidad a 360, 390 y 1280 px), bienvenida, perfil con plan y sesión completa, biblioteca por participantes, cancha animada, movimiento reducido, ajustes y navegación.
- Accesibilidad con axe (WCAG 2.2 AA): sin infracciones en las pantallas probadas, con datos y vacías. No sustituye una prueba con lector de pantalla.
- TypeScript, ESLint y compilación de producción (82 páginas) sin errores; `npm run build` genera `public/sw.js` con la versión de la caché igual al id del build.
- Sin dependencias nuevas desde la Fase B: los resultados de seguridad de abajo son los de esa validación.
- Contraste y daltonismo de las fichas: sin incumplimientos.
- Seguridad:
  - `npm audit --omit=dev`: 0 vulnerabilidades. gitleaks y Semgrep: sin hallazgos en `src`, `tests` y `docs`.
  - **`osv-scanner` NO está limpio:** marca **GHSA-fc5q-39xc-vjpf** (ReDoS en `picomatch`, versiones 2.3.2 y 4.0.7, 2 de gravedad alta, 8,7). Es una dependencia **de desarrollo** (ESLint, Vitest, Vite) que no llega al código que se sirve, y a esta fecha no existe una versión corregida (`0 vulnerabilities can be fixed`). `npm audit` completo también lo muestra. Se documenta y no se silencia; hay que volver a mirarlo cuando salga una versión corregida.
- Estado de las copias de seguridad: implementadas y validadas (exportar, restaurar con reversión, cifrado opcional, datos ilegibles apartados, protección de la sesión pendiente). Limitaciones en la sección anterior.
- Estado de la PWA: modo sin conexión validado en Chromium (ver «Modo sin conexión»); no probado en Firefox, Safari ni dispositivos reales.

Sin hacer:

- Vídeos (no hay ninguno) y vista 3D.
- Demostraciones de los ejercicios listados en `PENDIENTES` (`tests/unit/calidad-demostraciones.test.ts`) y de los ejercicios nuevos de Físico, Habilidad y Tiro al arco.
- Análisis posterior a partidos y objetivos por habilidad.
- Fusión del borrador entre pestañas (hoy se avisa del conflicto y la pestaña antigua deja de guardar).
- Recordar las preferencias de sonido y modo cancha entre sesiones.
- Cuentas, base de datos y sincronización.
- Revisión de los ejercicios por un entrenador titulado.
- Pruebas en Firefox, Safari y dispositivos reales (el modo sin conexión solo está probado en Chromium).

## Herramientas de desarrollo del proyecto

- `.claude/hooks/futsal-guard.mjs`: comprobaciones deportivas automáticas tras cada edición (RÁPIDO) y regresión completa con `--completo`. Detalle en la skill `futsal-regression-check`.
- `.claude/skills/futsal-visual-design`: criterios visuales deportivos y `contraste-fichas.mjs` (contraste y daltonismo de las fichas).
- `docs/REFERENCIAS-TACTICAS.md`: pizarras tácticas de código abierto estudiadas, licencias e ideas para el simulador.

## Recuperación (`recuperacion.ts`, `vistas/Recuperacion.tsx`, ruta `/recuperacion`)

- `rutinaRecuperacion(contexto)` compone una rutina de 5, 10, 15 o 20 minutos con ejercicios de la biblioteca (bajar la intensidad → movilidad por regiones según la posición → estiramientos si da el tiempo → respiración de Mente y Flow, enlazada). Excluye los ejercicios que mueven una zona con molestias y los que piden material que no hay. Dura exactamente lo elegido.
- `BIBLIOTECA_RECUPERACION` asigna cada ejercicio a una región; `SENALES_DE_ALARMA` es el aviso de prudencia (recuperación general, no rehabilitación).
- No guarda nada: lee el perfil (posición, molestias, material) y no escribe en los datos ni en las copias.

## Sesión por fundamento (`sesion.ts`)

- `construirSesion({ …, fundamento })` usa los ejercicios del fundamento por tema principal o secundario (`ejerciciosDeFundamento`), primero los principales (`temaPrincipalEn`), con las mismas reglas que el enfoque por área. Si se pasan área y fundamento, manda el área.
- Entrenar acepta `?fundamento=<id>`; las tarjetas de fundamentos son opciones del mismo grupo «enfoque» que las áreas. El registro de una sesión con área o fundamento no se asocia al plan (igual que antes con el área).

## Microlecciones (`lecciones.ts`, `vistas/Lecciones.tsx`, `vistas/Leccion.tsx`, `/lecciones`)

- Datos puros: nivel, tema, objetivo, explicación, ejemplo, demostración (jugada o demo existente), errores, ejercicios, pregunta y relacionadas. `opcionesEnOrden` rota las respuestas de forma determinista.
- La pregunta no guarda nada: el progreso de lecciones queda pendiente porque exige ampliar la persistencia y las copias.
- Lote 111: `lecciones-practica.ts` añade, por lección, una corrección por error (mismo orden que `errores`) y «En el partido». Son datos del código, no del usuario; los pinta `components/ErroresDeLeccion.tsx`, así `Leccion.tsx` solo cambia en una línea (la rama C toca otra parte del archivo).

## Centro táctico (`escenas*.ts`, `fichas-tacticas.ts`, `decisiones.ts`)

- `FICHAS_TACTICAS` tiene exactamente una ficha por jugada (una prueba lo vigila).
- Una situación «Decide tú» es una escena cortada en el momento de decidir; `escenaDeRama` le añade la consecuencia y ancla a quien se mueve en ese instante. `Reproductor` acepta `inicio`.
- Lote 111: `decisiones-portero.ts` (tres situaciones de portero, enlazadas a sus competencias) y dos jugadas de balón parado en `escenas-ampliacion.ts`. Los conceptos (`conceptos.ts`) admiten `lecciones` y `ejercicios`; la tarjeta (`FichaAprendizaje`) los muestra en «Para aprenderlo» y «Para practicarlo».

## Motivos de la sesión (`motivos.ts`)

- `motivosDeEleccion` explica lo que `construirSesion` ya eligió; no cambia la selección.

## Aprendizaje: lección → pregunta → práctica → progreso (`aprendizaje.ts`)

Une la Academia con el entrenamiento mediante ids estables (lección → `ejercicios[]` → `ejercicioId` de los registros), sin duplicar datos.

- **Qué se guarda:** `DatosApp.aprendizaje?.lecciones[]`, un elemento por lección: `primera`, `ultima`, `intentos`, `aciertos`, `racha`, `ultimaCorrecta`. Es un campo **opcional** de `DatosApp` (versión 1 sin cambios): los datos y las copias anteriores no lo tienen y siguen válidos; las copias nuevas lo llevan dentro de `datos` y, por tanto, del hash de integridad; una app antigua que lea una copia nueva simplemente lo descarta (solo copia campos conocidos).
- **Validación (`almacenamiento.ts`):** fechas ISO, `0 ≤ racha ≤ aciertos ≤ intentos ≤ 9999`, `ultima ≥ primera`. Un valor inválido invalida los datos y el almacén conserva lo guardado en `…:ilegible` (comportamiento de siempre). Una lección que ya no existe, o repetida, se ignora sin invalidar el resto.
- **Qué se calcula:** el estado de cada lección (`nueva`, `repasar`, `por-practicar`, `toca-repaso`, `al-dia`). «Practicada» = alguna sesión desde la primera respuesta con una serie hecha de un ejercicio de la lección. Repaso espaciado a 3, 7, 21 y 60 días según la racha.
- **Qué cuenta como respuesta:** solo la **primera comprobación de cada visita** a la lección (probar las cuatro opciones no da un acierto). Las demás sirven para leer la explicación.
- **Siguiente paso (Inicio):** repasar lo fallado → practicar lo estudiado → repaso por tiempo → siguiente lección nueva del nivel. Una sola propuesta, con su motivo.
- **Sesión (`sesion.ts`):** `leccion` (de `/entrenar?leccion=…`) hace una sesión con los ejercicios de esa lección que se puedan hacer hoy (mandan el área y el fundamento); si ninguno es posible, avisa y usa la sesión habitual. `practicaPendiente` coloca primero **un** ejercicio de una lección empezada y sin practicar, pasando por las mismas reglas (personas, material, nivel, molestias, modo, tiempo, tope de intensidad alta y de tiro). Sin lecciones empezadas, la sesión es idéntica a la de antes (lo vigila una prueba).
- **Copias:** al combinar, el progreso se une (gana la respuesta más reciente; contadores mayores).
- **No hace:** no estima habilidad con modelos ocultos ni evalúa la técnica; solo cuenta respuestas y sesiones reales.

## Personalización de la sesión (`personalizacion.ts`)

Motor determinista que decide el **orden** de los ejercicios posibles de cada foco, nunca cuáles son posibles (eso lo siguen fijando las restricciones de `sesion.ts`: personas, material, nivel, molestias, edad, modo y tiempo). Una prueba vigila que, con cualquier historial, ningún ejercicio excluido entra.

Cada punto que suma o resta es una **señal** con texto y **fuente**, para distinguir lo que sale de los datos de la persona de lo que es criterio general:

| Señal | Fuente | Puntos | Cuándo |
|---|---|---|---|
| Posición principal / otra posición que juega | perfil | +2 / +1 | el ejercicio la lista en `posiciones` |
| Objetivo declarado | perfil | +1 | la categoría coincide con un objetivo |
| Nivel | perfil | +0,5 | mismo nivel que el suyo |
| No lo ha hecho nunca | historial | +1,5 | solo si hay al menos una sesión registrada |
| Lo hizo hace ≤ 3 días | historial | −3 | alguna serie hecha |
| Hace ≥ 8 días que no lo hace | historial | +1 | |
| Prueba física sin mejorar | evaluaciones | +2 | dos últimas medidas; menos es mejor en tiempos, más en saltos y toques |
| Sesión reciente (≤ 2 días) con fatiga ≥ 4 o esfuerzo ≥ 9 | historial | −3 intensa, −0,5 media, +1 suave | Además, regla fija en `sesion.ts`: no entra ningún ejercicio intenso y se avisa |

- **No inventa nada:** sin sesiones no hay señales de historial; con una sola evaluación no se afirma estancamiento; no hay baremos ni «niveles normales» (la app no tiene fuente publicada para ello). Los umbrales (3 y 8 días, fatiga 4, esfuerzo 9) son decisiones de producto prudentes, no valores científicos.
- **Perfil:** `posicionesSecundarias?` es opcional, sin repetidas y sin la principal; los datos anteriores siguen válidos.
- **Explicación:** `explicarEleccion` devuelve cada motivo con su fuente y separa los **avisos** («Lo hiciste hace 2 días») de las razones. En Entrenar, cada ejercicio muestra «Por qué» y «Ojo», y un desplegable «Cómo se ha preparado esta sesión» lista qué datos se han usado y cuáles faltan.
- **Orden de prioridad en la sesión:** práctica pendiente de una lección (un ejercicio, ver «Aprendizaje») → ejercicios por puntuación dentro de cada foco → relleno, también por puntuación.
- **Sin datos de espacio aún:** el espacio de cada ejercicio es texto libre; filtrar por el espacio disponible exigiría clasificarlo (pendiente).

## Casos tácticos de equipos reales (lote 71)

- **Datos:** `domain/casos-tacticos.ts` (`CASOS_TACTICOS`), en TypeScript puro e incluidos en la compilación, así que funcionan sin conexión.
  - Cada frase lleva su tipo: `hecho` (siempre con fuente de `fuentes.ts`), `analisis`, `hipotesis` o `didactico`.
  - Cada caso indica su certeza, lo que no permiten concluir las fuentes y sus enlaces a competencias, lecciones, ejercicios, jugadas y situaciones. Las pruebas comprueban que todos existen.
- **Sin módulo nuevo:**
  - Cancha: sección «Aprende de equipos reales» con un filtro (equipo, fase, errores, buenas decisiones), los casos dentro de la ficha de su jugada y el enlace directo `/cancha?caso=<id>`.
  - Biblioteca: la ficha de cada ejercicio enlaza los casos que lo enseñan.
  - Lecciones: llegan a los casos a través de su jugada («Velo en la pista»). No se ha tocado `vistas/Leccion.tsx`, que modifican siete ramas de Codex sin integrar; queda pendiente añadir allí `casosDeLeccion`.
- **Entrenadores, adaptador para Codex:** la rama `codex/auditoria-entrenador` (sin integrar) cambia `asistente.ts`, `entrenador-servicio.ts` y `EntrenadorIA.tsx`, así que los cambios en esos archivos son aditivos.
  - Nuevo `TipoDoc` `"caso"`, con su entrada en el índice y en las dos tablas de nombres.
  - Una intención `casosReales` tras la de posición: si se nombra un equipo sin casos, lo dice y no inventa.
  - En `recuperarContexto`, los casos del equipo nombrado van primero y nunca llegan casos de otro equipo.
  - Una regla en `SISTEMA_ENTRENADOR`: atribuir a un equipo solo lo que el documento da como hecho.
  - Al integrar la rama de Codex basta con conservar estos enganches; la lógica vive en `casos-tacticos.ts` (`equiposMencionados`, `casosDeEquipo`, `resumenDeCaso`).

## Organizaciones defensivas, transiciones y enganches con Codex (lotes 77–81)

- **`domain/defensas.ts`:** fichas de individual, zonal y mixta (sistemas), presión alta, media y bloque bajo (variantes: la altura a la que se aplica un sistema) y defensa del portero-jugador y de la inferioridad (situaciones). Se ven en Conceptos (`#defensa-<id>`) y la ficha de cada jugada las enlaza.
- **Casos en el aprendizaje:**
  - `recorrido-competencia.ts`: paso «Un equipo real» (reparto global para que todo caso salga en algún recorrido).
  - `rutas-practica.ts`: `casosDeRuta`, que coloca cada caso detrás de la lección que lo explica.
  - `Leccion.tsx` no se toca: la modifican 8 ramas de Codex.
- **Jugadas de transición** (`escenas-sistemas.ts`): 3-1 → 4-0, 4-0 → 3-1, pérdida con portero-jugador y presión superada → repliegue. Los cambios de sistema de las fichas las enlazan (`TransicionSistema.jugada`).
- **Enganches en archivos que también cambia `codex/auditoria-entrenador`** (sin integrar). Al integrar la rama hay que conservarlos:
  - `asistente.ts`:
    - `TipoDoc` incluye `"caso"`, con su entrada en `NOMBRE_TIPO_DOC`.
    - El índice añade los casos (tipo `caso`) y las fichas defensivas (tipo `concepto`, id `defensa-<id>`).
    - La intención `casosReales`, tras la de posición, con `respuestaDeCasos`.
    - `explicar`: bloque «En equipos reales» y explicación de las defensas desde los dos lados.
    - `comparar`: la segunda parte hereda el sustantivo de la primera.
    - La rama `RE.jugada` prefiere un concepto que encaje mucho mejor.
    - Palabras vacías nuevas.
  - `entrenador-servicio.ts`:
    - `NOMBRE_TIPO.caso`.
    - En `recuperarContexto`: anclas de posición, desde cero, fútbol 11, sistema nombrado y equipo nombrado; búsqueda por partes de lo que falta; y nunca casos de otro equipo.
    - Regla de atribución de casos en `SISTEMA_ENTRENADOR`.
  - Lote 92, en `asistente.ts`: la llamada a `respuestaAmpliada` (de `asistente-ampliado.ts`) al principio de `responder`, tras la seguridad; las expresiones de «jugador más», «recuperar el balón» y «perdemos la posesión»; `\bsesion` en `RE.sesion` y en `responder`; la excepción de «recuperar el balón» en `RE.carga`; `RE.despues` con «después de un partido»; «mejoro» en `RE.ejercicios`; y `GENERICAS_LECCION` al elegir la lección de «Antes, entiéndelo».
  - La lógica de los casos vive en `casos-tacticos.ts` (`equiposMencionados`, `casosDeEquipo`, `resumenDeCaso`) y la de las defensas en `defensas.ts`: la integración solo tiene que conservar estas llamadas.


## Videoteca y vídeos en las lecciones (lote 107)

- **Datos:** un solo manifiesto, `domain/videos.ts`. `domain/videoteca.ts` no copia recursos:
  - clasifica cada vídeo por bloque y nivel (`CLASIFICACION`; los vídeos del 11+ se clasifican por regla);
  - deriva sus relaciones: `videosDeLeccion` (jugada y ejercicios de la lección) y `leccionesDeVideo` (la inversa, simétrica);
  - filtra (`filtrarVideos`, con el `coincideTexto` de `busqueda.ts`) y ordena (`ordenarVideos`).
  - `tests/unit/videoteca.test.ts` exige que todo vídeo integrado tenga clasificación y que la relación sea simétrica.
- **UI:**
  - `components/VideoExterno.tsx → TarjetaVideo` es la tarjeta común de la ficha, la lección y la videoteca. Recibe `extra` (relaciones) y `sinConexion` (qué sigue funcionando sin red en cada pantalla).
  - `VideosExternos` tiene la prop `donde` («ficha» o «lección»).
  - `/biblioteca/videos` es una página estática (`vistas/Videoteca.tsx`) que tiene prioridad sobre `biblioteca/[id]`; ningún ejercicio se llama `videos`.
  - Los filtros viven solo en memoria y se pagina de 10 en 10.
- **Enganche en `vistas/Leccion.tsx`** (que cambian las ramas de Codex sin integrar): solo `import { VideosDeLeccion }` y `<VideosDeLeccion leccion={leccion} />` tras «Velo en la pista».
  - Las ramas solo cambian `Pregunta`; la fusión simulada con `git merge-tree` no da conflicto (ver `AUDITORIA-RAMAS.md`).
  - Al integrar, conservar esas dos líneas.
- **Offline:** la página se precarga como las demás. Los vídeos nunca: el service worker solo guarda peticiones GET del mismo origen.
