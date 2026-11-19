# Auditoría visual y tres propuestas de rediseño deportivo

> 2026-11-19. Pendiente de elección. **No se ha implementado nada en la app.** Las maquetas son HTML estático
> en esta carpeta; ábrelas con `index.html`. Capturas en `capturas/` (móvil 390 px a 2×, escritorio 1280 px).

## 1. Auditoría del estado actual

Capturas: `capturas/actual-*.png` (build de producción, con perfil de ejemplo y sin él).

| # | Hallazgo | Dónde | Gravedad |
|---|---|---|---|
| 1 | **La identidad de fútbol sala desaparece tras la bienvenida.** La cancha solo aparece en la portada sin perfil; Inicio, Entrenar y Biblioteca son tarjetas blancas y listas de texto, que podrían ser de cualquier app de tareas. | Inicio, Entrenar, Biblioteca | Alta (es el objetivo del rediseño) |
| 2 | **Dos acciones amarillas en Inicio** («Hacer una sesión libre» y «Crear plan de 4 semanas»), contra la regla del propio sistema: «peto: la acción principal de cada pantalla, y solo esa». | Inicio sin plan | Media |
| 3 | **Los fundamentos están al final de Entrenar.** En móvil, antes van el formulario de personas y porteros, las fichas de área y el modo; «Ejercicios por área» queda al final, sin iconos. | Entrenar | Alta |
| 4 | **Habilidad es un cajón de 18 temas.** La página mide unos 5.900 px en escritorio y repite ejercicios: «Dominio de balón» aparece 3 veces y «Rondo 3 contra 1», 3. | `/entrenar/habilidad` | Alta |
| 5 | **Biblioteca en móvil:** los filtros (4 desplegables y 2 contadores) ocupan la primera pantalla y los 63 resultados son una lista de texto de casi 9.800 px, sin agrupar, sin icono y sin indicar con quién se hace cada ejercicio. | Biblioteca | Alta |
| 6 | **No se puede filtrar por con quién entrenas** (solo, en pareja, en grupo, con portero). Solo existe «Mostrar solo los que podemos hacer hoy». | Biblioteca | Media (aprobado en la decisión 3) |
| 7 | En escritorio el contenido ocupa unos 820 px y deja vacía la mitad derecha a 1280 px. | Todas | Baja |
| 8 | Se conserva y se aprovecha: Archivo estrecha como dorsal, cifras tabulares, foco visible, contraste AA y axe sin infracciones en las 11 pantallas. | — | Fortaleza |

Nota: en las capturas de página completa, la barra inferior fija sale en mitad de la página. Es un efecto de la captura, no un fallo de la app.

## 2. Lo que comparten las tres propuestas (la organización aprobada)

- Nueve fundamentos en tres grupos: **Con balón** (Control y dominio, Pase, Regate y conducción, Tiro), **Sin balón y en equipo** (Defensa, Táctica, Juego real) y **Específico** (Portero, Físico). **Mente y Flow** queda aparte, en el menú.
- Cada fundamento muestra **cuántos ejercicios son posibles hoy** con las personas y el material elegidos, y el total. Defensa avisa de que tiene pocos ejercicios.
- **Pase** muestra sus 10 apartados con el número real de ejercicios. Largo, exterior y suela aparecen como «falta», sin inventar contenido.
- **Biblioteca:** filtro por fundamento, apartado, **Solo / En pareja / En grupo** y **«Solo los que necesitan portero»**, con los recuentos reales (45 / 11 / 7 / 9).
- Una sola acción principal por pantalla. Las rutas no cambian: `/entrenar/habilidad` seguirá existiendo como portada de la técnica individual.

## 3. Las tres propuestas

| | Performance Pro | Futsal Arena | Athlete Studio |
|---|---|---|---|
| Idea | Cuaderno del preparador: datos y carga | Noche de partido: la cancha es la navegación | Ficha de jugador: piezas grandes por grupo |
| Tipografía | Archivo (la actual) | Big Shoulders Display + Archivo | Bricolage Grotesque |
| Fondo | Claro (`#eef2f6`) | Oscuro, azul de pista (`#0b1f38` / `#13457a`) | Blanco |
| Pieza memorable | Franja de la sesión minuto a minuto | Fundamentos colocados en las zonas de la cancha; fichas de la pizarra | Bloque de color de la sesión y mosaico con pictogramas |
| Identidad de fútbol sala | Media | **Alta** | Media |
| Uso en la pista | Bien | Muy bien en interior; peor al sol | **Muy bien** |
| Coste de implantación | **Bajo** | Medio | Medio |
| axe WCAG 2.2 AA (3 pantallas × 2 tamaños por propuesta; 18 en total) | 0 | 0 | 0 |

Corregido durante la revisión: contraste del azul medio en la franja (4,29 → más de 4,5:1), nombre accesible de las zonas de la cancha (WCAG 2.5.3), días de la semana que solo se distinguían por color (ahora ✓ y ○), desbordamiento horizontal por las fichas de filtro y la incoherencia entre la cifra de la ficha en Inicio y en Entrenar.

## 4. Recomendación

**Futsal Arena**, porque es la única que cumple sin matices el objetivo de una identidad *claramente* de fútbol sala. Reutiliza lo que la app ya hace bien (la cancha, las fichas, el portero naranja) y convierte la organización por fundamentos en algo que se entiende de un vistazo. Antes de implantarla hay que resolver dos riesgos:
1. **Lectura al sol:** añadir más adelante una variante clara con los mismos tokens, o comprobar el contraste a pleno sol en un móvil real.
2. **Fundamentos sin zona** (Táctica, Juego real y Físico): van en una franja bajo la cancha, «todo el campo y la banda». Conviene probar con dos o tres jugadores que se encuentran.

Si prefieres el menor riesgo y coste, **Performance Pro** es la evolución natural del sistema actual.

## 5. Qué no se ha tocado

- Ninguna funcionalidad, dato, historial ni copia de seguridad. Las maquetas no importan código de la app.
- Única modificación en la app: la clasificación de `tiro-segundo-palo` (decisión 2). Pierde `hab-paredes`, porque no hay pase y devolución, y gana `tiro-movimiento`. Conserva su id, su categoría `finalizacion` y su demostración. Hay una prueba unitaria que lo comprueba.
