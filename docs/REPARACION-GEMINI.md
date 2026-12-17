# Reparación de Gemini

Fecha: 2026-12-17. Rama `main`; parte de `33188d8`.

**No hubo push ni despliegue.** No se tocaron `AGENTS.md`, `.agents/`, `.gitignore`, Mente y Flow, la IA propia (`asistente.ts`, `asistente-ampliado.ts`, `conversacion-local.ts`) ni el selector (`eleccion-entrenador.ts`). La clave no aparece en ningún archivo, registro ni documento.

## 1. Causa raíz

Una pregunta real a Gemini desde la interfaz, con la configuración de `.env.local`, falló así:

1. El selector mostraba Gemini como «Disponible con conexión».
2. La pregunta llegaba a `/api/entrenador/flujo` y de ahí a Google.
3. **Google respondía `503 UNAVAILABLE`:** «This model is currently experiencing high demand».
4. El servidor reintentaba una vez **el mismo modelo**, volvía a recibir 503 y devolvía `no-disponible`. El registro lo muestra: `{"error":"no-disponible","msTotal":4144}`.
5. **La interfaz sustituía en silencio el fallo por una respuesta del Entrenador Futsal Vision**, con un aviso pequeño. Parecía que Gemini no respondía.

**Las causas, por separado:**

| Causa | Prueba |
|---|---|
| El modelo por defecto, `gemini-3.8-flash`, está **saturado de forma sostenida** para este proyecto, y la app no probaba ningún otro modelo | 6 de 6 llamadas directas a `gemini-3.8-flash` dieron 503 (y 2 de 2 a `gemini-3.6-flash` y `gemini-3.5-flash-lite`). `gemini-3.1-flash-lite`, también gratuito, respondió en 1,9 s |
| Una petición puede quedarse **colgada sin cabeceras** | Una prueba directa a `gemini-3.5-flash` esperó 300 s sin respuesta. La app tenía un plazo total de 45 s, pero un solo intento colgado se lo comía entero |
| La interfaz **convertía el error de Gemini en una respuesta de la IA propia** | `EntrenadorIA.tsx`: tras un fallo, `anadir({ respuesta: offline(…) })`. También desviaba en silencio si el estado aún se estaba «comprobando» |

**Descartado:**
- **Clave:** la API autentica con HTTP 200 al listar modelos. Tiene el formato nuevo de Google (`XX.…`), no el clásico `AIza…`.
- **Variables:** `GEMINI_API_KEY` y `FV_IA_PROVEEDOR=gemini` se leen bien.
- **Ruta:** la interfaz llama a `/api/entrenador/flujo`, que es la correcta.
- **Modelo:** `gemini-3.8-flash` existe en la lista de modelos.
- **Otras causas:** CORS (es la misma web), cambios de la API, interpretación del JSON y del flujo SSE.

**Durante las pruebas también hubo un fallo de DNS de este equipo** (`ENOTFOUND generativelanguage.googleapis.com`). Era de la red local, no de la app.

## 2. Archivos modificados

| Archivo | Cambio |
|---|---|
| `src/domain/entrenador-flujo.ts` | Proveedor Gemini con streaming: respaldo entre modelos gratuitos, plazo por intento y memoria de modelos saturados |
| `src/servidor/entrenador-flujo.ts` | Respaldo por defecto, `FV_IA_MODELOS_RESPALDO` y memoria compartida por el proceso |
| `src/vistas/EntrenadorIA.tsx` | Fallo de Gemini visible (`FalloGemini`), espera a la comprobación y formato del texto de Gemini |
| `src/domain/texto-gemini.ts` (nuevo) | Convierte el Markdown de Gemini en bloques, sin HTML |
| `tests/unit/gemini-reparacion.test.ts` (nuevo) | 6 casos del respaldo y la memoria, con `fetch` **simulado** |
| `tests/unit/texto-gemini.test.ts` (nuevo) | 3 casos del formato |
| `tests/e2e/entrenador.spec.ts`, `tests/e2e/entrenador-generativo.spec.ts` | Adaptadas al nuevo comportamiento ante fallos |

## 3. Correcciones

1. **Respaldo entre modelos del nivel gratuito.**
   - Si el modelo principal da 503 o 500 (tras su reintento), 429 o no devuelve cabeceras en 8 s, se prueba el siguiente gratuito, una vez cada uno: `gemini-3.1-flash-lite`, después `gemini-3.6-flash` y después `gemini-3.5-flash-lite`.
   - **Nunca un modelo de pago:** la lista se filtra con `MODELOS_GEMINI_GRATUITOS`.
   - Un 400, 401, 403 o 404 (configuración) no cambia de modelo. Si la persona cancela, no se prueba otro.
2. **Plazo por intento:** 8 s hasta las cabeceras. Una petición colgada ya no consume todo el tiempo.
3. **Memoria de modelos saturados.** El modelo que falla pasa al final de la cola durante 5 minutos, compartido por el proceso del servidor y sin guardar nada en disco. La siguiente pregunta empieza por el que responde; al caducar la marca, se vuelve a probar el principal.
4. **El error de Gemini es de Gemini.**
   - **Qué se ve:** «Gemini no ha podido responder» y el motivo concreto (saturado, cuota, tardó demasiado, no activado, sin conexión o límite de preguntas), anunciado a los lectores de pantalla.
   - **Dos botones:** «Volver a preguntar a Gemini» y «Que responda el Entrenador Futsal Vision». La IA propia solo responde si se pide, y se dice que es ella.
5. **Sin desvíos durante la comprobación:** si el estado de Gemini aún se está comprobando, se espera a saberlo en lugar de desviar la pregunta.
6. **Formato del texto:** el Markdown de Gemini (negritas, listas con viñetas y numeradas, títulos) se muestra con formato, sin asteriscos. Se construye con elementos de React, nunca con HTML del modelo.

**Ya existían y se mantienen:**
- plazo total de 45 s en el servidor y 50 s en el navegador;
- botón «Detener»;
- botón «Preguntar» desactivado mientras se espera, contra envíos duplicados;
- límites de uso por minuto y por día;
- historial compacto;
- caché de preguntas sueltas;
- respuesta progresiva (streaming SSE).

## 4. Configuración

En `.env.local` o en el panel del alojamiento. **Nunca** con prefijo `NEXT_PUBLIC_`:

| Variable | Obligatoria | Uso |
|---|---|---|
| `GEMINI_API_KEY` | Sí | Clave de Google AI Studio |
| `FV_IA_PROVEEDOR=gemini` | Sí | Activa Gemini |
| `FV_IA_MODELO` | No | Modelo principal; por defecto `gemini-3.8-flash` |
| `FV_IA_MODELOS_RESPALDO` | No (nueva) | Modelos de respaldo separados por comas, o `ninguno`; por defecto `gemini-3.1-flash-lite,gemini-3.6-flash,gemini-3.5-flash-lite` |

Si falta la clave o el proveedor, la app dice «Gemini no está activado en este servidor».

**Recomendación:** mientras `gemini-3.8-flash` siga saturado, poner `FV_IA_MODELO=gemini-3.1-flash-lite` ahorra la primera espera de cada arranque del servidor (unos 8-12 s). No se ha cambiado `.env.local` porque es tu archivo y contiene la clave.

## 5. Modelo utilizado

- **Configurado:** `gemini-3.8-flash`, saturado (503) en todas las pruebas.
- **El que respondió en todas las pruebas reales:** `gemini-3.1-flash-lite`, del nivel gratuito, a través del respaldo.

## 6. Prueba real

Con la clave real, contra Google y **sin simulaciones**, desde la interfaz compilada (`next start`):

| Prueba | Resultado |
|---|---|
| Listar modelos (sin tokens) | HTTP 200: la clave autentica; 52 modelos con `generateContent` |
| Generación directa con `gemini-3.1-flash-lite` | HTTP 200 en 1,9 s, con una respuesta correcta sobre el cierre |
| **Conversación de 3 preguntas seguidas a 1280 px** | Las tres de Gemini real, relacionadas con cada pregunta. Envío con el botón y con Intro. **El historial funciona:** la segunda respuesta enlaza con el 4-0 de la primera |
| Conversación de 2 preguntas a 390 px | Las dos de Gemini real. La segunda («¿Y cuál de los dos me conviene si no tengo un pívot fuerte?») depende de la primera |
| Pregunta a 390 px, compilación final | Gemini real; botón «Preguntar» desactivado mientras espera; sin desbordamiento horizontal |
| Pregunta a 1280 px con formato | Gemini real; 0 asteriscos visibles, 10 negritas y 2 listas |
| IA propia a 390 px | Responde el Entrenador Futsal Vision, con **0 llamadas** a `/api/entrenador/flujo` |

**Solicitudes reales a Google en total:** 1 listado de modelos, unas 9 llamadas directas de diagnóstico y 9 preguntas desde la interfaz. Cada pregunta hizo hasta 3 peticiones, por los 503 del principal.

## 7. Latencia observada

Métricas del registro del servidor (tiempos y tokens; nunca texto ni clave):

| Situación | Primer texto | Respuesta completa |
|---|---|---|
| Primera pregunta tras arrancar el servidor (el principal da 503 o se cuelga y luego responde el respaldo) | 8,2-15,6 s | 9,7-17 s |
| Siguientes preguntas, con la memoria activa (empieza por el modelo que responde) | **4,0 s** | **5,4 s** |
| Generación directa de `gemini-3.1-flash-lite`, sin streaming ni contexto | — | 1,9 s |

**Contexto enviado:** unos 10.000-13.600 caracteres (unos 2.500-3.400 tokens de entrada), con 7 documentos de la app y el historial compacto. No se ha recortado para ganar velocidad: lo que más tiempo quitaba eran los 503, no el tamaño.

## 8. Pruebas técnicas

| Prueba | Resultado |
|---|---|
| Unitarias | **3399 pasan** + 1 pendiente (104 archivos). Gemini SIMULADO: `gemini-reparacion` (6) y `entrenador-flujo` |
| `tsc` | Limpio |
| ESLint, en los archivos tocados | Limpio |
| Build | Correcto |

**E2E** (Playwright, 1 worker). El servidor de pruebas **nunca usa Gemini real**: el entorno fuerza `FV_IA_PROVEEDOR=ninguno` o `simulado`.

| Archivo | Proyecto | Qué cubre | Resultado |
|---|---|---|---|
| `entrenador` (sin proveedor) | móvil y escritorio | Gemini no activado: se ve el fallo y la IA propia responde solo si se pide | 8 + 8 pasan |
| `entrenador-generativo` (**simulado**) | móvil y escritorio | Límite: fallo visible y alerta. Reintento: responde. Sin red: fallo y botón de la IA propia. Sin conexión: fallo | 4 + 4 pasan |
| `entrenador-flujo` (**simulado**) | móvil y escritorio | | 4 + 4 pasan |
| `entrenador-accesible` (**simulado**) | móvil y escritorio | | 1 + 1 pasa |
| `responsive` | móvil y escritorio | 360, 390 y 1280 px | 7 + 7 pasan |

## 9. Móvil y escritorio

Gemini real comprobado a 390 px y a 1280 px:
- selector y estado «Disponible con conexión»;
- «Esperando a Gemini…» y «Gemini está escribiendo…»;
- botón desactivado mientras espera;
- respuesta formateada;
- sin desbordamiento horizontal.

## 10. IA propia

**Sin cambios** en `asistente.ts`, `asistente-ampliado.ts`, `conversacion-local.ts` ni `eleccion-entrenador.ts` (sin diferencias en Git). Sigue respondiendo sola, sin llamar a Gemini.

## 11. Pendiente

- **`gemini-3.8-flash` saturado:** si sigue así, conviene usar `FV_IA_MODELO=gemini-3.1-flash-lite` (apartado 4). No es un fallo de la app: es la demanda en Google.
- **La ruta clásica `/api/entrenador`** (sin streaming), que la interfaz solo usa si la de flujo no existe, no tiene el respaldo entre modelos. No se ha tocado para no ampliar el cambio.
- **La primera pregunta tras arrancar el servidor** sigue tardando más, porque descubre qué modelo está saturado.
