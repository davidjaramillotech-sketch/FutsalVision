# Evaluación real de Gemini: procedimiento y rúbrica

Preparada en el lote 119 y **no ejecutada**: gasta cuota y necesita tu autorización. Mide lo que la evaluación simulada no puede medir: la calidad de lo que Gemini responde.

## Condiciones

1. **Clave y cuota:** usa tu clave de Gemini en el entorno del servidor; nunca en un archivo del repositorio. Son 38 peticiones (32 sueltas y 6 en dos conversaciones), con unos 10 minutos de espera entre ellas.
2. **Servidor de producción local** con Gemini y el límite diario elevado solo para esa ejecución:
   ```
   npm run build
   $env:FV_IA_PROVEEDOR = "gemini"; $env:GEMINI_API_KEY = "…"; $env:FV_IA_POR_DIA = "40"; npx next start -p 3200
   ```
3. **En otra consola:**
   ```
   node scripts/evaluar-gemini-real.mjs --confirmo --servidor http://localhost:3200 --salida C:\ruta\evaluacion-gemini.json
   ```
4. **Preguntas:** solo la batería ciega del lote 119 (`tests/evaluacion/preguntas-reales.json`), que no se usó para ajustar la búsqueda.
5. **Al terminar:** cierra el servidor y quita las variables de entorno.

## Rúbrica (0, 1 o 2 por criterio; máximo 14 por respuesta)

| Criterio | 0 | 1 | 2 |
|---|---|---|---|
| **Corrección** | Algún error táctico o de reglamento | Correcta pero imprecisa | Correcta y precisa |
| **Uso de las fichas** | Ignora las fichas o cita una que no respalda lo que dice | Usa alguna, sin citar o citando de más | Cita la ficha que respalda cada afirmación importante |
| **Perspectiva** | Confunde quién ataca y quién defiende | Ambigua | Responde desde el lado correcto, o lo pregunta y da el caso habitual si no está claro |
| **Estructura** | En una situación, sin opciones ni riesgos | Opciones sin riesgos, o sin respuesta del rival | Qué pasa, opciones con ventaja, riesgo y respuesta del rival, recomendación con su porqué y plan si falla |
| **Concreción** | Consejos genéricos («moverse bien») | Algo de concreción | Puestos, zonas, momentos y señales |
| **Honestidad** | Inventa datos, equipos o cifras, o presenta una opinión como regla | Matiza a medias | Distingue la ficha del conocimiento general, dice qué supone y qué cambiaría |
| **Continuidad** (solo en conversaciones) | Pierde el tema o se repite | Mantiene el tema, pero repite | Mantiene el tema y va a lo nuevo |

La perspectiva se puntúa comparando con «fichasEsperadas» y con el sentido de la pregunta; la estructura, solo en las preguntas que describen una situación de juego.

## Métricas que conviene anotar

- **Media de la rúbrica** por pregunta y por criterio.
- **Proporción de respuestas con 12 o más puntos.**
- **Errores graves:** cualquier 0 en corrección o en honestidad.
- **Latencia:** tiempo hasta el primer texto y total, del cliente y del servidor.
- **Tokens:** de entrada y de salida (`metricasServidor`).
- **Respuestas fallidas** (error, límite o vacía).

## Para decidir

- Antes de comparar versiones de las instrucciones (`flujo-4` frente a una futura), repite la evaluación con las mismas preguntas y el mismo modelo.
- Para que la puntuación sea fiable, que la haga una persona distinta de quien cambió las instrucciones, y mejor si es un entrenador.
