# Ampliación de contenido y funciones (2026-11)

> Objetivo: convertir Futsal Vision en una academia integral de fútbol sala sin perder sencillez, rapidez, accesibilidad ni el funcionamiento sin conexión. Se trabaja **por lotes verificables**: revisión técnica y deportiva → implementación → demostraciones → integración con biblioteca y sesiones → pruebas → pendientes → commit local.
>
> La paleta definitiva sigue **pospuesta**: se conservan los cinco temas de comparación (commit `7f51331`) y Arena como tema por defecto.

## Etapa 0: auditoría real (estado de partida, commit `7f51331`)

| Qué | Estado | Observaciones |
|---|---|---|
| Ejercicios | 63 | 30 originales (`ejercicios.ts`) + 33 de la ampliación de Fase 2 (`ejercicios-ampliacion.ts`). Todos práctica de campo [P]. |
| Con demostración | 53 | 9 con escena de cancha entera (`escenas.ts`) y 44 con esquema o ilustración del gesto (`esquemas*.ts`, `gestos-datos.ts`). |
| Sin demostración | 10 | `vel-reaccion`, `por-caidas`, `fis-prevencion-aterrizajes`, `fis-prevencion-aductores`, `fis-potencia-saltos-horizontales`, `fis-coordinacion-escalera`, `fis-coordinacion-carrera`, `hab-control-aereo-pared`, `hab-tecnica-cuadrado`, `tiro-espacio-reducido`. Documentados con su motivo en `tests/unit/calidad-demostraciones.test.ts`. |
| Conceptos | 15 | 7 de reglas y posiciones, 5 de táctica, 1 técnico y 2 físicos. Sin niveles, sin pregunta de aprendizaje, sin ejercicio práctico enlazado (salvo vía fundamento). |
| Jugadas tácticas | 9 escenas | Cancha 40 × 20 m. Faltan 2v1, 3v2, 3v3, 4v3, 4v4, presión, basculaciones, balón parado y portero-jugador. |
| Fundamentos | 9 en 3 grupos | Capa de presentación sobre temas (`fundamentos.ts`). **Defensa tenía 1 solo ejercicio** (`tac-cobertura`); **Pase** no tenía pase largo, exterior ni suela. |
| Sesiones | `sesion.ts` | Enfoque por **área** (Físico, Habilidad, Tiro, Portero, Táctica); faltaba la sesión por **fundamento** (decisión 1 aprobada). |
| Posiciones | `posiciones` en cada ficha | Se usa como «especialmente útil para», no como filtro. La sesión no prioriza todavía por posición (solo el portero con portero disponible). |
| Participantes | `participantes.ts` | Reparto campo/porteros correcto y probado (`encaja`, `repartoSeguro`). |
| Motores visuales reutilizables | 3 | Escenas de cancha entera (2D, SVG), esquemas desde arriba con orientación de cada persona, y figura articulada lateral/frontal con validación anatómica. Todos con pruebas de física (velocidades, colisiones, paredes, porterías). |

**Duplicados o mala clasificación:** no se encontraron duplicados. `tiro-segundo-palo` ya se reclasificó en la Fase 0. Los ejercicios de pase existentes no tenían los apartados del pase (corto, interior, precisión…), solo el tema genérico `hab-pase`.

**Limitaciones de los motores (no se inventan demostraciones):** la figura articulada tiene el tronco rígido y solo vistas planas: no puede dibujar la flexión de la columna, los giros del tronco, ni rotaciones de cadera o tobillo. No hay vídeos reales ni animación 3D; ninguna ilustración se etiqueta como vídeo.

## Lote 1: Pase, Defensa y Recuperación (este commit)

### Ejercicios: de 63 a 77 (+14)

| Fundamento | Nuevos | Ids |
|---|---|---|
| Pase | 4 | `pas-largo-cambio-orientacion`, `pas-exterior-pared`, `pas-suela-companero`, `pas-rombo-primera` |
| Defensa | 5 | `def-perfil-desplazamientos` (solo), `def-temporizar-banda`, `def-interceptar-lineas`, `def-1v1-porteria`, `def-inferioridad-1v2` |
| Físico · recuperación | 5 | `rec-movilidad-columna`, `rec-cadera-90-90`, `rec-tobillo-pie`, `rec-hombros-espalda-alta`, `rec-activa-balon` |

- Cada ficha trae objetivo, nivel, posiciones, participantes, material, espacio, instrucciones numeradas, dosis, progresión, regresión, errores frecuentes con su corrección, adaptación a la fatiga, riesgos con precaución, alternativa individual, variante grupal y etiquetas. Todas son **práctica de campo [P]**; S3 (manual FIFA) se cita como contexto de los principios, no como validación de la dosis.
- **Temas nuevos** (aprobados en `PROPUESTA-FUNDAMENTOS.md`): Pase corto, largo, interior, exterior, suela, de primera y precisión (área Habilidad); Defensa: posición y distancia, temporizar y orientar, robo e interceptación, 1 contra 1 defensivo y defensa en inferioridad (área Táctica). Los ejercicios existentes de pase reciben los apartados que ya trabajaban como temas **secundarios**: no cambia ningún id, ninguna `Categoria` ni el tema principal.
- **Defensa** pasa de 1 a 6 ejercicios; **Pase**, de 6 a 10, con los siete apartados cubiertos.

### Demostraciones: 12 nuevas, 2 pendientes justificadas

- 9 esquemas desde arriba de Pase y Defensa y 1 de recuperación activa (`esquemas-pase-defensa.ts`), con las mismas pruebas de física que el resto: velocidades humanas y de balón, nadie corre rápido de espaldas, sin solapes, paredes y porterías respetadas, y misma cantidad de personas, porteros y material que la ficha.
- 2 ilustraciones del gesto (`gestos-recuperacion.ts`): elevaciones lentas de talón (lateral) y elevaciones de brazos (frontal), validadas anatómicamente.
- **Sin demostración, a propósito:** `rec-movilidad-columna` y `rec-cadera-90-90`. El modelo de figura no puede representar la columna ni las rotaciones de cadera; se documenta en lugar de dibujar algo engañoso.
- Cobertura total: 65 de 77 ejercicios con demostración (12 pendientes documentados).

### Recuperación deportiva

- Página nueva **`/recuperacion`** (Academia → Recuperación, también en «Más»): rutinas de **5, 10, 15 y 20 minutos** según el momento (al terminar de entrenar, al terminar un partido, el día después), la **fatiga** (1–5), las **molestias** y la **posición** del perfil.
- Motor en `src/domain/recuperacion.ts`: bajar la intensidad (caminar, o recuperación activa con balón el día después con poca fatiga) → movilidad por regiones (el portero empieza por hombros; los de campo, por tobillo y cadera) → estiramientos suaves si da el tiempo (no tras un partido con fatiga muy alta) → **respiración de Mente y Flow** (se enlaza, no se duplica). Dura exactamente lo elegido.
- **Recuperación general, no rehabilitación**: aviso permanente con señales de alarma (dolor agudo, hinchazón, inestabilidad, golpe en la cabeza, dolor en el pecho → atención urgente). Con molestias, la rutina deja fuera lo que mueve esa zona y lo dice sin diagnosticar. No se prescriben tratamientos.
- Biblioteca de recuperación por zonas: vuelta a la calma y recuperación activa, tobillo y pie, cadera, columna, hombros y estiramientos.
- Los ejercicios nuevos son de intensidad baja y tema principal «Recuperación física», así que también entran en el modo «Recuperación» de Entrenar.

### Sesión por fundamento (decisión 1 aprobada)

- `construirSesion` acepta `fundamento`: usa los ejercicios con ese fundamento como tema **principal o secundario**, primero los principales, sin duplicados y con todas las reglas de siempre (personas y porteros, material, nivel, molestias, menores, modo, descarga, tope de tiros). Si no hay ejercicios posibles, avisa y propone la sesión habitual. Con área y fundamento a la vez, manda el área.
- En **Entrenar**, las tarjetas de fundamentos (con los ejercicios posibles hoy) se pueden elegir como enfoque de la sesión. Desde la página de cada fundamento, «Preparar una sesión de Pase» abre Entrenar con ese fundamento (`/entrenar?fundamento=pase`). `/entrenar?area=…` y `/entrenar/habilidad` siguen igual.

## Pendientes y limitaciones (siguientes lotes)

**Lote 2 propuesto: Juego real y táctica en situaciones.** Superioridad 2 contra 1 y 3 contra 2, juego reducido 3 contra 3 con porteros, salida de balón contra presión, presión tras pérdida, saque de banda y córner (variantes básicas). Nuevas escenas de cancha entera para 2v1, 3v2, 3v3, 4v3 y 4v4.

**Lote 3: Academia de conceptos por niveles.** Ampliar `Concepto` con nivel (principiante → experto), explicación sencilla y avanzada, ejemplo, errores, relación y ejercicio práctico, pregunta o decisión; lecciones cortas. Empezar por las experiencias conectadas pedidas: pase con suela, control orientado, desmarque de apoyo, cobertura defensiva y temporización (concepto → demostración → ejercicio → situación → evaluación → progreso).

**Lote 4: Cancha y táctica.** Sistemas 3-1, 4-0 y 2-2 animados, presión alta/media/baja, basculaciones, segundo palo, portero-jugador (como variante de alto riesgo), balón parado.

**Lote 5: Portero, preparación física y control.** Ejercicios por posición y la personalización de la selección (posición principal y secundarias, historial, carga reciente).

**Demostraciones pendientes:** 12 ejercicios (10 anteriores + `rec-movilidad-columna` y `rec-cadera-90-90`). Para la columna y la cadera haría falta una figura con columna articulada o vídeo real con derechos; no se fabricarán.

**Revisión profesional:** ningún contenido ha sido revisado por un entrenador titulado ni por un fisioterapeuta; se presenta como práctica de campo [P].

## Revisión posterior del lote 1 (antes de su commit)

Una revisión de solo lectura contrastó cada ficha con su demostración y encontró errores que se han corregido:

- **Demostraciones:** quien llegaba al pase con la suela y el pase con el exterior se paraban en el contacto; en «Temporizar» y en el «1 contra 1 defensivo» el defensor frenaba a 2–3 m (la ficha pide 1–1,5 m) y el «ángulo malo» no lo era; el ocho de la recuperación activa quedaba a medias; cuatro zonas no tenían las medidas de su ficha; en «Interceptar» el defensor no salía del pasillo.
- **Recuperación:** con molestias se seguían proponiendo ejercicios que mueven la zona (calentamientos y estiramientos con `zonasCarga` vacío): ahora hay un mapa de zonas movidas. Ya no hay estiramientos mantenidos tras un partido ni con fatiga 4–5. La respiración no pasa de 5 minutos y la rutina se declara más corta cuando no hay ejercicios posibles. Dosis de tres fichas ajustadas a lo que de verdad tardan.
- **Fichas:** explicación del rombo de pases y reparto de palos entre defensor y portero.
- **Entrenar:** el número de «posibles» de cada fundamento usa el mismo filtro que la sesión (`candidatosPrincipales`).

## Lote 2: Juego real (77 → 88)

Once situaciones nuevas, todas práctica de campo [P] con demostración 2D, sin repetir las existentes: `jue-2v1-fijar`, `jue-pivot-apoyo`, `jue-2v2-porteros`, `jue-3v2-finalizar`, `jue-3v3-porteros`, `jue-4v3-superioridad`, `jue-4v4-condicionado`, `jue-salida-presion`, `jue-transicion-oleadas`, `jue-presion-tras-perdida` y `jue-finalizar-perseguido`.

Las demostraciones muestran **una** forma de resolver cada situación y pasan las mismas pruebas de física que el resto (velocidades, solapes, porterías, personas y material iguales a la ficha).

## Lotes 3 a 7

Ver el detalle y el estado de validación en `docs/AVANCE.md`. Resumen: Defensa colectiva (+7), microlecciones (23), centro táctico (18 jugadas con ficha y 4 situaciones con decisión), balón parado y portero-jugador (+3, 98 ejercicios en total), 89 ejercicios con demostración, y en Recuperación y Entrenar las señales de alarma que detienen la rutina y el motivo de cada ejercicio.

**Reglamento:** las lecciones nuevas citan las Reglas de Juego de Futsal 2026-27 (S24, en vigor desde el 22 de octubre de 2026; copia alojada por la AFC, consultada por apartados). Las fichas y conceptos anteriores siguen citando S1 (2025-26): conviene revisarlos contra la edición nueva.
