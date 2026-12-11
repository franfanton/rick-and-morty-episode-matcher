# CLAUDE.md

Guía para trabajar en este repo con Claude Code.

@AGENTS.md

## Contexto

App en Next.js que compara los episodios de dos personajes de Rick and Morty.

- Spec completo y lista de tareas: `docs/SPEC.md` (fuente de verdad).
- Decisiones técnicas y su porqué: `docs/DECISIONS.md`.

Antes de cada tarea, leé la sección del SPEC que corresponde. Si algo no está definido ahí, preguntá antes de decidir.

## Versión de Next

- El proyecto usa Next.js 16.5.1. Antes de escribir código que use APIs de Next (caché de `fetch`, `searchParams`, `error.tsx`, `next/image`, configuración), leé la guía correspondiente en `node_modules/next/dist/docs/`, como indica `AGENTS.md`.
- Si esa documentación contradice algo del SPEC, no lo resuelvas por tu cuenta: avisá qué difiere y se actualiza el SPEC antes de implementar.
- Cache Components está desactivado. No lo actives ni uses `"use cache"`.
- No actualices Next ni otras dependencias durante el challenge, aunque aparezcan avisos de upgrade.

## Forma de trabajo

- Se trabaja una tarea del SPEC por vez (ej. "T2.5"). No avances a la siguiente sin que te lo pidan.
- Arrancá cada tarea con un plan corto: archivos a crear o modificar, y tests.
- No hagas commits, push ni merges. Al terminar la tarea, proponé el mensaje de commit (Conventional Commits) y Fran revisa y commitea.
- En las tareas TDD, la tarea de tests termina con los tests en rojo. En la de implementación no se modifican esos tests; si un test parece incorrecto, avisá en vez de cambiarlo.
- Al terminar, corré `npm run lint`, `npm run typecheck` y `npm test`, y reportá el resultado.

## Comandos

```bash
npm run dev            # servidor de desarrollo
npm run build          # build de producción
npm run lint           # ESLint
npm run typecheck      # next typegen && tsc --noEmit
npm run format         # Prettier
npm run format:check   # Prettier (solo verifica)
npm test               # Jest
npm run test:watch
npm run test:coverage
```

## Stack

Next.js (App Router) · React · TypeScript strict · Tailwind CSS · Zod · Jest + React Testing Library · npm.

No agregues dependencias sin preguntar.

## Estructura

```
src/
  app/          rutas: layout, page, loading, error
  features/     un dominio por carpeta (characters, episodes) con api/, components/, schemas/, lib/
  shared/       componentes y utilidades usados por dos features o más
  lib/          estado de la URL (searchParams.ts, useUrlState.ts)
  config/       constantes
```

- Tests al lado del archivo que prueban: `compareEpisodes.test.ts`.
- Componentes en PascalCase. Funciones, hooks y utilidades en camelCase.

## Reglas de código

- Código legible: nombres que se explican solos, funciones chicas, una responsabilidad por componente.
- Prohibido `any`. Los tipos de datos externos se infieren de los schemas de Zod (`z.infer`).
- Sin código muerto ni `console.log` olvidados. `console.error` solo en la capa HTTP.
- Comentarios: solo para un "por qué" que no se entiende leyendo el código, en una sola línea. Nunca comentarios que repitan lo que hace el código.
- `"use client"` solo en componentes con interacción. Todo lo demás es Server Component.
- Estado de la app: vive en la URL. Se lee con `parseSearchParams` y se cambia con `applyChange` / `useUrlState` / `buildHref`. Nada de `useState` para estado que deba estar en la URL.
- Requests: solo a través de `fetchJson` y las funciones de `features/*/api`. Nunca `fetch` directo en componentes.
- Errores recuperables: llegan como `ApiResult` y se renderizan con `ErrorState`. No lanzar excepciones para errores esperados.
- Colores: solo tokens del tema (SPEC, sección 14). Nunca hex sueltos en componentes.
- Textos de la UI: en inglés y literales del SPEC (sección 13). No inventar ni cambiar textos.

## Seguridad

- Nunca `dangerouslySetInnerHTML`.
- Valores de la URL siempre validados con `parseSearchParams` antes de usarlos.
- Query params de la API armados con `URLSearchParams`. La URL base es la constante `API_BASE_URL`.

## Accesibilidad

- Elementos interactivos con HTML semántico: `<button>` para acciones, `<a>`/`Link` para navegación.
- Cards seleccionables: `<button>` con `aria-pressed`.
- Filtro de estado: `radiogroup`.
- Foco visible en todo lo interactivo.
- El status siempre con texto, no solo con color.
- Atributos `id` solo cuando el HTML los necesita (`htmlFor`, `aria-labelledby`) y siempre generados con `useId`, nunca escritos a mano.
- Imágenes con `next/image` y `alt` descriptivo; `alt=""` si es decorativa (el mismo texto ya está al lado, como en `CharacterCard`).

## Tests

- Tests de comportamiento, sin snapshots.
- Queries en este orden: `getByRole` → `getByLabelText` → `getByText`. `data-testid` solo como último recurso.
- Interacciones con `@testing-library/user-event`.
- Mocks con `jest.fn()` para `fetch` y `next/navigation`.
- Toda función de lógica lleva su test.
