# Despliegue en Vercel

Primera publicación: 2026-12-25. Commit en producción: `cc5aa6b` (rama `main`).

## Resumen

| Dato | Valor |
| --- | --- |
| URL de producción | **https://futsal-vision.vercel.app** |
| Proyecto de Vercel | `futsalvision` (`prj_dfENxo3OGRxeATzTIcu7GOd2th6V`) |
| Equipo | David Jaramillo (`david-jaramillo`), plan **Hobby** gratuito |
| Repositorio | `davidjaramillotech-sketch/FutsalVision` (GitHub, público) |
| Rama de producción | `main`: cada push a `main` despliega en producción; las demás ramas, en preview |
| Otros alias | `futsalvision-gamma.vercel.app` y `futsalvision-david-jaramillo.vercel.app` (asignados por Vercel) |

`futsalvision.vercel.app` no estaba libre (lo usa otra aplicación, ajena a esta cuenta). Se eligió
`futsal-vision.vercel.app`, que es un subdominio gratuito de Vercel y no un dominio comprado. Se sirve con HTTPS y
HSTS.

## Configuración de compilación

- Framework: **Next.js**. Debe estar seleccionado. Con «Other» la compilación termina, pero todo responde 404 (así quedó el proyecto al crearse y se corrigió el 2026-12-25).
- Instalación: la de Vercel por defecto (`npm install` con `package-lock.json`).
- Compilación: `npm run build` (`next build` y después `scripts/generar-sw.ts`, que genera `public/sw.js`).
- Directorio raíz: el del repositorio. Salida: la de Next.js por defecto.
- Node.js: 26.x (el del proyecto en Vercel).

### Diferencias de la compilación en Vercel

La compilación de Next.js en Vercel no deja las páginas como `.next/server/app/*.html` ni el favicon como
`favicon.ico.body`. Por eso `scripts/generar-sw.ts` toma las rutas de `.next/prerender-manifest.json` (en local da
exactamente las mismas) y acepta `src/app/favicon.ico` como fuente del favicon. Si el service worker deja de
generarse en Vercel, el registro de compilación lo dice en la línea `service worker generado: …` o en el error.

## Variables de entorno (solo nombres)

| Variable | Entornos | Estado | Para qué |
| --- | --- | --- | --- |
| `FV_IA_PROVEEDOR` | producción y preview | configurada (`gemini`) | Elige Gemini como entrenador generativo. |
| `FV_IA_SALTOS_PROXY` | producción y preview | configurada (`1`) | Vercel pone la IP del visitante en `x-forwarded-for`: el límite de uso cuenta por visitante y no compartido. |
| `GEMINI_API_KEY` | producción (y preview si se quiere) | **pendiente: la añade el usuario** | Clave de Google Gemini (nivel gratuito). Es secreta. |
| `FV_IA_MODELO`, `FV_IA_MODELO_RAPIDO`, `FV_IA_MODELOS_RESPALDO` | — | opcionales | Modelos de Gemini; por defecto, los del código (solo gratuitos). |
| `FV_IA_POR_MINUTO`, `FV_IA_POR_DIA`, `FV_IA_GLOBAL_POR_DIA`, `FV_IA_TOKENS_POR_DIA` | — | opcionales | Límites de uso; por defecto, los del código. |
| `FV_IA_SECRETO` | — | opcional | Sal de las claves anónimas de uso; si falta, se genera una por proceso. |

La IA propia no usa ninguna variable. Nunca pongas una clave en una variable `NEXT_PUBLIC_*`.

### Activar Gemini (paso manual)

La clave no se transfirió: pasarla por las herramientas la habría dejado escrita en la conversación.

1. Vercel → proyecto **futsalvision** → Settings → Environment Variables → Add.
2. Nombre `GEMINI_API_KEY`, valor: la clave de Google AI Studio (la misma de `.env.local`). Márcala como **Sensitive** y elige **Production** (y Preview si quieres probarla allí).
3. Deployments → el último de producción → «Redeploy». Las variables nuevas solo se aplican en un despliegue nuevo.
4. Comprueba: en `/entrenador`, la opción Gemini deja de decir «no está activado en este servidor». También `POST /api/entrenador` con `{"tipo":"estado"}` debe devolver `"disponible":true`.

Sin la clave, el entrenador Gemini se muestra como no activado, lo dice al preguntarle y ofrece que responda el
Entrenador Futsal Vision. La IA propia funciona igual.

## Desplegar una versión nueva

1. Valida en local: `npm run verificar` (TypeScript, ESLint, Vitest y build) y los E2E afectados con un solo worker.
2. Commit y `git push origin main` (sin `--force`). Vercel compila y publica en producción automáticamente.
3. Sigue el despliegue en Vercel → futsalvision → Deployments, o con el MCP de Vercel (`list_deployments`, `get_deployment`, `list_deployment_events`).
4. Verifica la versión publicada (siguiente apartado).

Volver a una versión anterior: Deployments → el despliegue bueno → «Promote to Production» (instant rollback). No
hace falta tocar Git.

## Comprobar la versión publicada

```bash
# Pruebas E2E contra producción (sin servidor local, un solo worker)
npx playwright test -c playwright.produccion.config.ts tests/e2e/entrenador-propio.spec.ts --project=movil
npx playwright test -c playwright.produccion.config.ts tests/e2e/entrenador.spec.ts tests/e2e/offline.spec.ts tests/e2e/responsive.spec.ts --project=escritorio
```

- Las pruebas de Gemini simulado (`entrenador-generativo`, `entrenador-flujo`, `entrenador-accesible`) solo se ejecutan con un servidor local en modo simulado. No se lanzan contra producción y nunca gastan llamadas reales.
- Dos pruebas de `offline.spec.ts` comparan con el `.next/BUILD_ID` local y se saltan contra producción. Su equivalente publicado: `sw.js` contiene `fv-<id>`, `caches.keys()` incluye esa caché y `sw.js` se sirve con `Cache-Control: no-cache`.

### PWA y sin conexión, a mano

1. Abre la URL en Chrome; en DevTools → Application, Manifest sin errores y Service Workers «activated and running».
2. Cache Storage: una caché `fv-<id>` con las páginas y estáticos (331 entradas en la primera publicación).
3. Recarga y navega con «Offline» activado: las páginas cargan, el indicador de conexión cambia y el entrenador propio responde.
4. Al volver la red, una versión nueva se instala en segundo plano y solo se activa al pulsar «Actualizar».

## Errores en producción

- Compilación: Vercel → Deployments → despliegue → Build Logs (o `list_deployment_events`).
- Ejecución: Vercel → Logs (o `get_runtime_logs`). En Hobby se conservan **1 hora**.
- La API del entrenador es la única parte con servidor (`/api/entrenador` y `/api/entrenador/flujo`). El resto son páginas estáticas.

## Límites del plan Hobby

- Uso personal y no comercial.
- Compilaciones de una en una: si hay dos proyectos conectados al mismo repositorio, se ponen en cola.
- Registros de ejecución de 1 hora.
- Funciones con cuota mensual gratuita. Esta app solo usa funciones para el entrenador Gemini; todo lo demás es estático y de caché.
- El coste de Gemini lo pone Google: con el nivel gratuito no hay cargos, pero hay límites de uso, y la app tiene además los suyos (`FV_IA_*`).
- No se ha contratado nada ni comprado ningún dominio.

## Pendiente

- Añadir `GEMINI_API_KEY` (paso manual de arriba).
- Existe un segundo proyecto, **`futsalvision-ohqh`**, conectado al mismo repositorio. Se creó por duplicado, tiene el framework «Other» y responde 404. Compila con cada push y retrasa las compilaciones del bueno. Conviene borrarlo (Settings → Delete Project) o desconectarle Git. No se ha tocado sin tu confirmación.
