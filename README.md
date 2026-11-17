# Futsal Vision

Aplicación web de entrenamiento individual de fútbol sala. Arma la sesión según cuántas personas entrenan hoy y cuántas son porteros, propone planes de 4, 8 y 12 semanas y explica las jugadas sobre una cancha animada.

Versión 0.1. Los datos se guardan solo en el navegador: no hay cuenta, servidor ni servicios de pago.

## Ejecutar

Requisitos: Node.js 20.9 o superior y npm.

```
npm install
npm run dev
```

Abre `http://localhost:3000`. La primera compilación descarga la tipografía Archivo de Google Fonts, así que necesita conexión.

## Comprobar

```
npm run typecheck    # TypeScript
npm run lint         # ESLint
npm run test         # 105 pruebas unitarias del dominio (Vitest)
npm run build        # compilación de producción
npm run test:e2e     # 18 pruebas en navegador (Playwright); requiere `npm run build` antes
```

Las pruebas en navegador usan Chromium de Playwright (`npx playwright install chromium` si no lo tienes) y dejan capturas de todas las pantallas en `test-results/pantallas/`.

## Qué incluye

- Perfil deportivo: posición, nivel, objetivos, material, días, molestias y evaluaciones.
- Planes de 4, 8 y 12 semanas, con la cuarta semana de cada bloque en descarga.
- Sesión diaria en modo normal, reducido o recuperación, con registro de series, esfuerzo y cansancio.
- Adaptación a los participantes: `campo = personas − porteros`. Nunca aparece un ejercicio o una jugada imposible para el grupo.
- Biblioteca de 30 ejercicios y 9 jugadas tácticas con vista superior, cámara lenta y paso a paso.
- Calendario, historial y estadísticas calculadas solo con lo registrado.
- Conceptos de fútbol sala con sus fuentes.
- Copia de seguridad: exportar, importar y borrar los datos.

## Límites conocidos

- Los ejercicios son práctica de campo con dosis orientativas. No los ha revisado un entrenador titulado ni están validados científicamente.
- La app no da consejo médico.
- No hay vídeos todavía: el reproductor existe, pero todas las fichas muestran el estado «sin vídeo».
- Una sesión en curso se pierde si se recarga la página antes de guardarla.
- Sin cuentas ni sincronización entre dispositivos.

Arquitectura y decisiones: [docs/ARQUITECTURA.md](docs/ARQUITECTURA.md). Sistema visual: [docs/DISENO.md](docs/DISENO.md).
