# Rick and Morty Episode Matcher

Elegí un personaje de Rick and Morty en cada lista y compará sus episodios: los que tiene solo cada uno y los que comparten.

**Deploy:** https://rick-and-morty-episode-matcher.vercel.app

[![CI](https://github.com/franfanton/rick-and-morty-episode-matcher/actions/workflows/ci.yml/badge.svg)](https://github.com/franfanton/rick-and-morty-episode-matcher/actions/workflows/ci.yml)

## Capturas

Desktop (1280px), con Morty Smith y Summer Smith elegidos:

![Las dos listas de personajes lado a lado, con Morty Smith elegido en la primera y Summer Smith en la segunda, y debajo las tres columnas de episodios: 9 solo de Morty, 42 compartidos y 0 solo de Summer](docs/images/desktop.png)

Mobile (375px):

<img src="docs/images/mobile.png" width="375" alt="Vista mobile: el header y la lista Character #1 con Morty Smith elegido, el buscador y el filtro de estado arriba de las cards">

## Cómo correrlo

Requisitos: Node 26 (versión fijada en `.nvmrc`) y npm.

```bash
npm ci              # instala exactamente lo de package-lock.json, igual que el CI
npm run dev         # http://localhost:3000
npm test            # tests con Jest
npm run lint        # ESLint
npm run typecheck   # next typegen + tsc --noEmit
npm run build       # build de producción
```

No hace falta configurar variables de entorno: la app solo usa la API pública de [rickandmortyapi.com](https://rickandmortyapi.com).

## Funcionalidades

Pedido:

- [x] Código en un repositorio público de GitHub.
- [x] Dos listas paginadas de personajes, Character #1 y Character #2, para elegir uno en cada una.
- [x] Cada personaje es una card con su status y su especie, además de la imagen y el nombre, como en el wireframe.
- [x] Debajo de las listas, la comparación en tres secciones: `Character #1 - Only Episodes`, `Characters #1 & #2 - Shared Episodes` y `Character #2 - Only Episodes`.
- [x] Validación: hasta que estén elegidos los dos personajes no se muestran episodios, y la app indica cuál falta elegir.
- [x] Código dividido en componentes y organizado por feature (ver [Estructura del proyecto](#estructura-del-proyecto)).

Deseable (nice to have):

- [x] Deploy en un servicio gratuito: [Vercel](https://rick-and-morty-episode-matcher.vercel.app).
- [x] Tests unitarios y de componentes (ver [Testing](#testing)).

Extras:

- [x] Uso mínimo de la API: como máximo cuatro requests por render, todos cacheados.
- [x] Responsive: de 375px a desktop, con las listas y las secciones de episodios lado a lado cuando hay lugar.
- [x] Búsqueda por nombre con debounce, una por lista.
- [x] Filtro por estado (All / Alive / Dead / Unknown), uno por lista.
- [x] Bloqueo cruzado: el personaje elegido en una lista aparece deshabilitado en la otra, con la etiqueta `Selected in #X`.
- [x] Contador de episodios en cada sección.
- [x] Todo el estado en la URL: el link se puede compartir, sobrevive al refresh y el botón atrás deshace la última acción.
- [x] Estados de carga, vacío y error, con `Retry`. Cada panel maneja los suyos: si falla una lista, la otra y la comparación siguen funcionando.
- [x] Accesibilidad: navegación completa con teclado, foco visible, contraste WCAG AA validado con axe y animaciones que respetan `prefers-reduced-motion`.
- [x] CI con GitHub Actions: formato, lint, typecheck, tests con cobertura y build en cada PR.

## Interpretación de la consigna

Las tres secciones son conjuntos excluyentes, como un diagrama de Venn. Con A y B como los episodios de cada personaje:

| Sección                                | Conjunto | Episodios                  |
| -------------------------------------- | -------- | -------------------------- |
| `Character #1 - Only Episodes`         | A − B    | Aparece #1 y no aparece #2 |
| `Characters #1 & #2 - Shared Episodes` | A ∩ B    | Aparecen los dos           |
| `Character #2 - Only Episodes`         | B − A    | Aparece #2 y no aparece #1 |

Cada episodio aparece en una sola columna. Si "Only #1" listara todos los episodios de #1, los compartidos se repetirían y la palabra "only" perdería sentido. Por ejemplo, Rick y Morty comparten todos sus episodios, así que sus columnas "Only" quedan vacías y muestran un mensaje propio.

El "+" que aparece en el wireframe entre las dos listas no se implementa: la consigna define tres secciones para dos personajes, y con N personajes la comparación pasa a tener 2^N − 1 grupos. Queda en el roadmap.

Detalle en [ADR-001](docs/DECISIONS.md#adr-001--interpretación-de-la-consigna) y [ADR-002](docs/DECISIONS.md#adr-002--el--del-wireframe).

## Decisiones técnicas

| Decisión                                                       | Por qué                                                                                               | Alternativa descartada                            |
| -------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| Server Components que leen `searchParams` y hacen los requests | Datos de solo lectura y casi estáticos: la primera carga llega con datos y hay menos JS en el cliente | React Query en el cliente                         |
| Todo el estado en la URL                                       | Link compartible, refresh y botón atrás sin código extra                                              | Estado local o global en el cliente               |
| Pedir solo lo necesario, varios IDs por request                | Como máximo cuatro requests por render, todos cacheados                                               | Traer todos los episodios y filtrar en el cliente |
| Zod para la URL y para las respuestas de la API                | Valida en runtime las dos fronteras de confianza; los tipos salen de los schemas                      | Validación manual con regex y type guards         |
| Errores como resultado tipado (`ok`, `not-found`, `error`)     | Cada panel muestra su propio error y el resto de la página sigue funcionando                          | Lanzar excepciones y depender de `error.tsx`      |
| Caché clásico de `fetch` con `revalidate` de un día            | Alcanza para datos casi estáticos y una sola página                                                   | Cache Components (`"use cache"`)                  |
| Carpetas por feature (`characters`, `episodes`) y `shared/`    | Alta cohesión: un dominio nuevo es una carpeta nueva                                                  | Carpetas por tipo de archivo                      |
| Tailwind con los colores como tokens del tema                  | Responsive inline y consistencia visual                                                               | CSS Modules                                       |
| Jest + React Testing Library, tests de comportamiento          | Setup oficial de Next; buscar por rol valida la accesibilidad de paso                                 | Vitest y tests con snapshots                      |

El registro completo, con contexto y consecuencias de cada decisión, está en [`docs/DECISIONS.md`](docs/DECISIONS.md).

## Estructura del proyecto

```
src/
  app/              layout, page, loading y error
  features/
    characters/     api/, components/, lib/, schemas/
    episodes/       api/, components/, lib/, schemas/
  shared/           componentes y utilidades que usan las dos features
  lib/              estado de la URL: parseo, armado de links y hook
  config/           constantes
docs/
  SPEC.md           especificación y lista de tareas
  DECISIONS.md      decisiones técnicas (ADR)
```

Los tests viven al lado de cada archivo (`compareEpisodes.test.ts`).

## Testing

Qué se testea:

- La lógica pura: la comparación de episodios, el parseo y armado de la URL, la extracción de IDs y la resolución de cada modo de la comparación. `compareEpisodes` y `parseSearchParams` se hicieron con TDD.
- La capa HTTP y las funciones de la API, con `fetch` mockeado: cada respuesta (200, 404, 5xx, timeout, body inválido) termina en el estado esperado.
- Los componentes, con React Testing Library: lo que ve el usuario y lo que pasa cuando interactúa, buscando por rol y label.

Por qué así: los tests describen comportamiento, no implementación. Sin snapshots y con queries por rol, no se rompen con refactors internos y validan la accesibilidad de paso.

Qué no se testea con Jest: los Server Components async (`page.tsx` y los paneles). Por eso no deciden nada: solo piden datos y delegan en funciones y componentes que sí tienen tests. Los tests E2E quedan en el roadmap.

Cobertura:

```bash
npm run test:coverage   # reporte en coverage/lcov-report/index.html
```

El CI corre los tests con cobertura en cada PR y en cada push a `main`.

## Proceso

El proyecto se hizo con Spec-Driven Development, con Claude Code como asistente:

- Antes de escribir código se definió todo en [`docs/SPEC.md`](docs/SPEC.md): requisitos, textos de la UI, contratos, plan de tests y una lista de tareas. Es la fuente de verdad: si algo no estaba definido, se decidía y se agregaba al SPEC antes de implementarlo.
- [`CLAUDE.md`](CLAUDE.md) fija las reglas para el agente e importa el [`AGENTS.md`](AGENTS.md) que genera Next 16, que obliga a leer la documentación de la versión instalada antes de usar sus APIs.
- Cada tarea se hizo por separado: primero un plan revisado, después la implementación y una revisión antes del commit. Los commits los hizo el autor.
- En la lógica crítica, los tests se escribieron antes que la implementación. Se ve en el historial: [`7275972`](https://github.com/franfanton/rick-and-morty-episode-matcher/commit/7275972) (tests de `compareEpisodes` en rojo) → [`1f89a6a`](https://github.com/franfanton/rick-and-morty-episode-matcher/commit/1f89a6a) (implementación), y [`d1af6fa`](https://github.com/franfanton/rick-and-morty-episode-matcher/commit/d1af6fa) → [`2c23402`](https://github.com/franfanton/rick-and-morty-episode-matcher/commit/2c23402) para `parseSearchParams`.
- Una rama y un PR por bloque de trabajo, con Conventional Commits y merge sin squash, para conservar esos commits.
- `main` está protegida: solo se mergea con el CI en verde (formato, lint, typecheck, tests con cobertura y build). Vercel despliega desde `main` y genera previews por PR.

## Roadmap

- Comparar N personajes (el "+" del wireframe).
- Filtro por especie: la API no expone el listado de especies, así que un selector exigiría traer todos los personajes.
- Toggle de tema claro/oscuro.
- Headers de seguridad (CSP).
- Prefetch de la página siguiente de cada lista.
- Tests E2E con Playwright para el flujo principal y el bloqueo cruzado. Como los fetch se hacen en el server, Playwright no puede mockearlos: irían contra la API real, con datos estables, en un job de CI separado.

### Limitaciones conocidas

- La API pública tiene rate limit y, si se hacen muchos requests seguidos, responde 429. La app lo muestra como estado de error con `Retry` en el panel afectado, y los avatares que no cargan muestran la inicial del nombre.

## Autor

Francisco Fanton · [GitHub](https://github.com/franfanton) · [LinkedIn](https://www.linkedin.com/in/franciscofanton)
