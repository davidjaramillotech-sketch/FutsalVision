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
tests/unit/      258 pruebas del dominio (reglas deportivas y service worker incluidos)
tests/e2e/       49 pruebas por proyecto (móvil y escritorio), con accesibilidad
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

## Sesión en curso y recarga (`borrador.ts`, `cronometro.ts`, `lib/almacen.ts`)

Mientras se entrena, la sesión se guarda como **borrador** en `localStorage` bajo su propia clave (`futsal-vision:sesion-en-curso`, versión 1), separada del historial (`futsal-vision:v1`). No forma parte de la exportación ni de la importación.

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

## Entrenador inteligente (`entrenador.ts`)

`MotorEntrenador.sugerir(contexto)` recibe perfil, plan y registros, y devuelve sugerencias con su motivo. Hoy lo implementa un motor de reglas (cansancio alto, esfuerzo medio alto, semana de descarga, vuelta tras un parón). Un motor con IA puede implementar la misma interfaz en una ruta de servidor:

- recibe solo datos que el usuario ha registrado;
- devuelve sugerencias de carga con el dato que las motiva;
- no diagnostica ni da consejo médico, y sus textos pasan por las mismas etiquetas de evidencia.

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
- **Caché versionada** `fv-<id del build>`: se precarga entera al instalar (todo o nada). Al activar se borran las `fv-*` de otras versiones.
- **Navegación:** red primero (máx. 4 s); sin red, la copia guardada; si la pantalla no se descargó, `public/offline.html`. Un 404 real del servidor se respeta y no se guarda.
- **`/_next/static/*`:** caché primero (nombres con hash). **Peticiones RSC:** solo red; si fallan, Next hace una navegación completa que atiende la regla anterior.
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

## Estado

Comprobado en esta versión:

- 258 pruebas unitarias del dominio (1 pendiente a propósito: criterio para menores).
- 98 pruebas en Chromium, en móvil y en escritorio, sin ninguna omitida: modo sin conexión, sesión en curso y recarga, bienvenida, perfil con plan y sesión completa, biblioteca por participantes, cancha animada, movimiento reducido, ajustes y navegación.
- Accesibilidad con axe (WCAG 2.2 AA): sin infracciones en las 11 pantallas, con datos y vacías. No sustituye una prueba con lector de pantalla.
- TypeScript, ESLint y compilación de producción sin errores.
- Seguridad: osv-scanner y `npm audit` sin vulnerabilidades; gitleaks sin secretos en el código (solo marca claves que Next.js genera en `.next/`, que no se versiona).

Sin hacer:

- Vídeos (no hay ninguno) y vista 3D.
- Análisis posterior a partidos y objetivos por habilidad.
- Temporizadores por serie o descanso (solo hay un cronómetro de sesión) y fusión del borrador entre pestañas (hoy se avisa del conflicto).
- Cuentas, base de datos y sincronización.
- Revisión de los ejercicios por un entrenador titulado.
- Pruebas en Firefox, Safari y dispositivos reales (el modo sin conexión solo está probado en Chromium).

## Herramientas de desarrollo del proyecto

- `.claude/hooks/futsal-guard.mjs`: comprobaciones deportivas automáticas tras cada edición (RÁPIDO) y regresión completa con `--completo`. Detalle en la skill `futsal-regression-check`.
- `.claude/skills/futsal-visual-design`: criterios visuales deportivos y `contraste-fichas.mjs` (contraste y daltonismo de las fichas).
- `docs/REFERENCIAS-TACTICAS.md`: pizarras tácticas de código abierto estudiadas, licencias e ideas para el simulador.
