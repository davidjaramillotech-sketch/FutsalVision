# IA propia de Futsal Vision («Entrenador Futsal Vision»)

Expansión iniciada el 2026-12-17 y continuada del 2026-12-21 al 2026-12-23. La IA propia es gratuita, determinista y
funciona entera en el dispositivo, sin conexión y sin Gemini. No es un modelo de lenguaje: entiende la pregunta,
elige el conocimiento revisado que le corresponde y lo compone según lo que se pide y el contexto de la conversación.
Y lo dice en cada respuesta.

## Piezas

| Archivo | Qué hace |
| --- | --- |
| `src/domain/saber-tipos.ts` | Áreas (12), niveles y forma de una ficha de conocimiento. |
| `src/domain/saber.ts` | Las fichas (las 50 de la guía táctica más las nuevas), el buscador y la composición de respuestas. |
| `src/domain/saber-tecnica.ts`, `saber-fisico.ts`, `saber-reglas-analisis.ts`, `saber-mente-historia.ts`, `saber-ampliacion.ts` | Conocimiento redactado por áreas. |
| `src/domain/preguntas-propia.ts` | Biblioteca de preguntas predeterminadas, búsqueda, subcategorías, relacionadas, recomendadas y al azar. |
| `src/domain/conversacion-propia.ts` | La conversación: contexto, repreguntas, aspectos, seguridad, cortesía y sugerencias. Envuelve al motor de siempre (`asistente.ts`) sin cambiarlo. |
| `src/components/ExploradorPreguntas.tsx` | La biblioteca en pantalla (buscar, categoría, subcategoría, recomendadas y al azar). |
| `src/vistas/EntrenadorIA.tsx` | Usa `responderPropio` cuando el elegido es el Entrenador Futsal Vision. El camino de Gemini no cambia. |

Todo el dominio es TypeScript puro, sin React ni APIs del navegador.

## Cifras reales (2026-12-23)

- **Fichas de conocimiento: 129** en 12 áreas y **59 subcategorías**: táctica (34), técnica (14), posiciones (7), porteros (8), preparación física (10), entrenamiento (8), balón parado (7), reglamento (9), análisis (8), mentalidad (9), formación de entrenadores (9) e historia (6).
- **Biblioteca: 457 preguntas predeterminadas**, sin repetir. 232 están escritas a mano y 225 salen de plantillas por intención (como mucho dos por ficha y en rotación: cómo funciona, errores, cuándo conviene, cómo entrenarlo, un ejemplo, riesgos). Las plantillas solo se generan si la ficha tiene ese contenido, así que ninguna pregunta lleva a una respuesta vacía.
- Por área: táctica 116, técnica 51, física 39, entrenamiento 34, psicología 31, porteros 31, entrenadores 31, reglamento 30, análisis 28, posiciones 27, balón parado 24 e historia 15.

## Cómo entiende preguntas nuevas

1. **Diccionario coloquial** (`COLOQUIAL` en `saber.ts`): abreviaturas de chat («q», «xq»), erratas frecuentes («acer», «hase») y expresiones del fútbol sala dichas a la manera de cada uno: «nos aprietan arriba» (presión alta), «bajo palos» (portero), «se encierran atrás» (defensa replegada), «me sacan la roja» (expulsión), «solo sé jugar con la derecha» (pierna menos hábil)…
2. **Sinónimos técnicos**: arquero, guardameta o golero son portero; pivote es pívot; power play o 5 contra 4 es portero-jugador; 1-2-1 es 3-1…
3. **Frases clave comparadas por raíz** («miro antes» casa con «mirar antes»), con un lematizador ligero que deja los participios enteros («partido», «salida»). Cada frase pesa según lo específica que es: «basculación» decide sola y «portero» no.
4. **Índice BM25 con IDF** sobre todo el texto de cada ficha (título, claves, respuesta, explicación, pasos, errores…). Las palabras raras pesan más que las corrientes.
5. **Tolerancia a erratas**: clave fonética del español (c, z y s; v y b; h muda; ll e y) y distancia de edición contra el vocabulario del conocimiento.
6. **Refuerzos de contexto** para preguntas parecidas: defender un sistema frente a jugarlo, defender o superar el 1 contra 1, reglamento solo con pistas de reglas, colocación del portero…
7. **Confianza**: responde con una ficha si hay frase clave, si la puntuación es alta o si destaca con claridad sobre la siguiente. Si dos temas empatan, pregunta cuál. Si nada encaja, lo dice y propone preguntas que sí sabe responder. Lo ajeno al fútbol sala no se fuerza.

### Medición honesta (`tests/unit/preguntas-libres.test.ts`)

Tres conjuntos de control con preguntas que **no están en la biblioteca**, escritas como las escribe la gente (sin acentos, coloquiales, con erratas):

| Conjunto | Preguntas | Primera medición | Ahora |
| --- | --- | --- | --- |
| 1.º (escrito antes de cambiar el buscador) | 67 | 40 % | 100 % |
| 2.º (escrito a ciegas tras ajustar el 1.º) | 40 | 53 % | 98 % |
| 3.º (escrito a ciegas tras ampliar el conocimiento) | 40 | 65 % | 93 % |

La primera medición de cada conjunto ciego es la cifra fiable para preguntas nunca vistas. Tras usar cada conjunto
para corregir el buscador, deja de ser ciego y pasa a vigilar que las mejoras no se pierdan. Los fallos llevaron a
arreglos generales (frases por raíz, peso por especificidad, palabras compuestas enteras, claves vacías, participios)
y a fichas nuevas cuando faltaba conocimiento (defender el 1 contra 1, la mano). Nunca se copió una pregunta de
control al catálogo. Quedan tres preguntas ambiguas sin resolver a propósito.

## Conversación (`conversacion-propia.ts`)

- **Memoria**: sale de las respuestas ya dadas (temas recientes, tipo de la última respuesta, temas comparados). No se guarda aparte ni sale del dispositivo. Conversaciones de hasta 200 turnos: el contexto usa solo los seis temas más recientes, así que no se encarece (150 turnos en menos de 5 s en la prueba unitaria).
- **Repreguntas sobre el tema anterior**: «¿y los errores?», «dame un ejemplo», «¿y cómo lo entreno?» (ejercicios reales de la biblioteca), «más fácil», «a fondo», «cuéntame más», «resúmelo» (tres claves), «¿por qué?» (por qué importa).
- **Aspectos**: «¿y en ataque?», «¿y en defensa?», «¿y en el 3-1?», «¿y para el portero?» responden solo con lo que la ficha dice de ese aspecto. Si no dice nada, lo avisa o busca una ficha cercana que sí lo diga.
- **Cambios de tema**: una pregunta completa nueva cambia de tema. «¿y con uno menos?» busca junto con el tema anterior. «volvamos a lo de antes» vuelve al tema previo.
- **Tras comparar** («¿qué diferencia hay entre un ala y un pívot?»), «¿y cuál me pega más si soy rápido?» elige con el perfil de cada posición y lo presenta como orientación, no como evaluación.
- **Seguridad primero**: ante dolor o lesión no propone entrenar. Justo después, «¿y cuándo vuelvo a entrenar?» sigue siendo sobre ese dolor (pautas prudentes y un profesional sanitario), nunca un plan.
- **Con tus datos**: sesiones, carga, ruta y evaluación siguen saliendo del motor de siempre. «¿qué me recomiendas para mañana?» usa tu ruta.
- **Cortesía**: «gracias» y «adiós» tienen respuesta.
- **Sugerencias**: dos seguimientos del mismo tema que la respuesta todavía no ha dado y, después, temas cercanos (uno por ficha).
- **Nivel**: con perfil, la explicación se ajusta a tu nivel y lo dice. No usa tu nombre.

### Problemas del motor antiguo corregidos en la capa propia

- `RE.partido = /partido/` respondía «partido» con un consejo genérico de preparación a **cualquier** pregunta que contuviera esa palabra («¿cómo analizo un partido?», «nervios antes del partido»). Si hay una ficha clara, ahora responde la ficha.
- `carga` capturaba «¿cómo reparto la carga de la semana?». Si hay una frase clave clara y la persona no habla de su propio cansancio, responde la ficha. «Estoy muy cansado» sigue usando tus registros.
- El refuerzo de reglamento sumaba puntos a fichas sin ninguna coincidencia.

## Integración con la app

Cada respuesta enlaza solo a contenido que existe (lo comprueba `tests/unit/saber.test.ts`): ejercicios de la
biblioteca, lecciones, conceptos, fichas de la guía táctica (`/conceptos#guia-…`), Mente y Flow, recuperación,
estadísticas, evaluación y perfil. Las jugadas siguen llevando a la cancha táctica real mediante el motor de siempre.

## Gemini

No se ha modificado: ni la integración, ni los modelos y el respaldo entre ellos, ni la API, ni el selector. La IA
propia no hace ninguna petición de red. Lo comprueban la prueba unitaria (sin `fetch`) y el E2E (ninguna petición a
`/api/entrenador`). Con Gemini elegido, a Gemini solo viajan las preguntas de los turnos del entrenador propio,
nunca sus respuestas. Este reparto ya existía.

## Límites reales

- No es un modelo de lenguaje: no redacta texto nuevo. Si una pregunta cae fuera de las 129 fichas, lo dice.
- La comprensión es léxica (diccionario, raíces, BM25 y erratas), no semántica: una pregunta muy indirecta o con un vocabulario que no está en el conocimiento puede quedarse sin respuesta o pedir aclaración. En el último conjunto ciego, un 35 % de las preguntas nuevas no acertó a la primera.
- No ha visto tus partidos. Analiza con lo que le describes y con tus datos registrados.
- Reglamento según las Reglas de Juego de Futsal de la FIFA 2026-27. Las competiciones pueden adaptarlas.
- Historia sin biografías y marcada como actualizable.

## Interfaz (`EntrenadorIA.tsx`, `ExploradorPreguntas.tsx`)

- Respuestas por apartados (`data-seccion`) y, en la última respuesta, sugerencias como botones que preguntan con el contexto de la conversación (`data-sugerencias`).
- Biblioteca de preguntas plegable: búsqueda sin acentos, categoría con su recuento, subcategorías como botones con `aria-pressed`, recomendadas por la posición del perfil, «Pregunta al azar» y paginación de 10 en 10 para que siga siendo ligera en el móvil.
- Campo de pregunta que crece con el texto, con contador y la ayuda «Intro envía; Mayús + Intro, nueva línea».
- Revisión visual en móvil (2026-12-22): las filas de la biblioteca salían como óvalos (la clase `rounded-full` de las píldoras ganaba a la del control) y recortaban el texto; ahora usan las esquinas del control. El objetivo de cada pregunta cabe en una línea y la frase de los aspectos ya no repite el tema.
- El modelo local opcional (Ollama, desarrollo) recibe también los apartados como parte de la respuesta verificada.

## Pruebas

- Unitarias: `saber.test.ts` (integridad y referencias), `preguntas-propia.test.ts` (biblioteca: cada pregunta lleva a su ficha), `preguntas-libres.test.ts` (tres conjuntos de control), `conversacion-propia.test.ts` (conversación y charla larga de 20 turnos).
- E2E: `entrenador-propio.spec.ts` (biblioteca, seguimientos con contexto, conversación larga de 14 turnos sin peticiones a Gemini, móvil sin desbordamiento y botones de 44 px, sin conexión) y los del entrenador de siempre (`entrenador*.spec.ts`).
- `offline.spec.ts`: nueva prueba de la IA propia tras recargar sin red (service worker controlando la página y caché HTTP vaciada): biblioteca, «¿y los errores?» y «resúmelo», sin ninguna pregunta a la red.

### Resultados (2026-12-23, compilación de producción, Playwright con un solo worker)

| Prueba | Resultado |
| --- | --- |
| Vitest completo | 108 archivos, 3456 pruebas en verde (1 pendiente marcada `todo`, previa) |
| TypeScript (`tsc --noEmit`) y ESLint | sin errores |
| `npm run build` | correcto; service worker con 277 páginas y archivos |
| `entrenador-propio.spec.ts` | 5/5 en móvil y 5/5 en escritorio |
| `entrenador.spec.ts` | 8/8 en móvil y en escritorio |
| `offline.spec.ts` | 14/14 en móvil y en escritorio |
| `responsive.spec.ts` | 7/7 en móvil y en escritorio |
| Gemini simulado: `entrenador-generativo`, `entrenador-flujo`, `entrenador-accesible` | 4/4, 4/4 y 1/1 en ambos (un fallo intermitente de «Detener» en escritorio pasó al repetirlo aislado: coincide con el límite de 6 preguntas por minuto del modo simulado al encadenar archivos) |

Pruebas antiguas que se han actualizado, con su motivo:

- `entrenador.spec.ts`, modelo local: comprobaba que no se enviara «pared» como indicador del material del perfil, pero la respuesta verificada ahora nombra ejercicios del catálogo («Control en el suelo contra la pared»). Ahora comprueba que no viajen el nombre ni los campos del perfil.
- `offline.spec.ts`, lote 95: esperaba el texto del motor anterior («Cómo atacarla»), que ahora responde la ficha de conocimiento. Además, la parte de Gemini sin red fallaba **desde la reparación de Gemini (`1467df8`)**, que dejó de sustituir a Gemini por la IA propia y muestra el fallo con «Que responda el Entrenador Futsal Vision». La prueba se alinea con ese comportamiento sin cambiar nada de Gemini.
