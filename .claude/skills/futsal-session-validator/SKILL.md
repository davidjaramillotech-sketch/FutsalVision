---
name: futsal-session-validator
description: Valida que las sesiones y los planes que genera Futsal Vision son coherentes y seguros según las reglas del dominio. Úsala cuando se cambie src/domain/sesion.ts, plan.ts, ejercicios.ts o los tiempos, o se pida comprobar duración real, calentamiento, descansos, series, intensidad, sesiones de 15 a 60 minutos, descargas de 4, 8 y 12 semanas, modo recuperación o adaptaciones para menores. No sirve para decidir si una dosis es científicamente correcta ni para dar criterios médicos.
---

# Validación de sesiones y planes

La comprobación ya existe como prueba ejecutable: `tests/unit/validacion-sesiones.test.ts`. Esta skill dice cuándo ejecutarla, cómo leer el resultado y qué no puede afirmar.

## Ejecutar

```
npx vitest run tests/unit/validacion-sesiones.test.ts
```

Recorre 5 duraciones (15, 20, 30, 45, 60 min) × 3 modos × 3 niveles × 7 grupos (1/0, 1/1, 2/0, 2/1, 4/0, 4/1, 4/2) × 5 combinaciones de focos, y verifica:

1. Cada sesión empieza con `mov-activacion` y acaba con `mov-vuelta-calma`, sin ejercicios repetidos.
2. Ningún ejercicio pide más jugadores de campo o porteros de los que hay, ni más series de las definidas.
3. Recuperación solo contiene intensidad baja; reducido nunca supera al normal.
4. `sesion.minutos` coincide con la suma de sus ejercicios.
5. Con 15, 20, 30, 45 y 60 minutos la sesión nunca supera el tiempo del modo (normal 100 %, reducido 70 %, recuperación 50 %). Sin margen.
6. Planes de 4, 8 y 12 semanas: semanas completas, descarga en las múltiplas de 4 sin velocidad, resistencia ni fuerza, fechas ordenadas y sin repetir.
7. Menores: nunca fuerza de intensidad alta y siempre el aviso de supervisión.

## La sesión en curso y las copias de seguridad

La sesión pendiente (`futsal-vision:sesion-en-curso`) viaja dentro de la copia como `sesionPendiente` y se valida con `validarBorrador`. Invariantes que vigilan `tests/unit/copia-seguridad.test.ts` y `tests/e2e/copias.spec.ts`: restaurar nunca pisa la sesión pendiente de este dispositivo; si no hay ninguna, se recupera la de la copia; una pendiente cuyo id ya es una sesión terminada no se restaura; y «deshacer» quita la que trajo la restauración si nadie la ha tocado.

## Estado conocido (medido el 2026-11-17)

- **Corregido el 2026-11-17:** con 15 minutos la sesión normal llegaba a 22. Causa: activación y vuelta a la calma fijas (12 min) y el primer ejercicio principal entraba siempre. Ahora la preparación y la vuelta a la calma son proporcionales (`minutosCalentamiento`), las series se reducen antes de omitir un ejercicio, los descansos NO se recortan (subiría la intensidad) y hay un tope de ejercicios de intensidad alta por modo. La prueba ya no es `it.fails`.
- **Decisión pendiente:** para menores solo se excluye la fuerza de alta intensidad. Sprints, juegos reducidos y resistencia de intensidad alta siguen apareciendo. Está como `it.todo`: necesita a un entrenador o profesional titulado. No inventar criterios.
- Con 60 minutos las sesiones salen de hasta ~48 min: el tope de 5 ejercicios principales las limita; no se rellenan hasta el tiempo del perfil.

## Cómo validar un cambio

1. Ejecuta la prueba antes del cambio y guarda el resultado.
2. Cambia el dominio.
3. Ejecuta otra vez. Si un `it.fails` pasa a fallar, es que el defecto se ha corregido: quita el `.fails`.
4. Si añades una regla nueva, añade su invariante a la prueba; no la describas solo en prosa.
5. Ejecuta después la regresión completa (skill `futsal-regression-check`).

## Límites

- Valida estructura, coherencia y reglas ya decididas. **No** valida que las series, repeticiones, descansos o intensidades sean los adecuados para una persona.
- No sustituye la revisión de un entrenador titulado ni da consejo médico.
- No modifica archivos: solo ejecuta pruebas.
