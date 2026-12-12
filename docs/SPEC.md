# SPEC · Rick and Morty Episode Matcher

Especificación funcional y técnica del challenge Frontend Engineer (Next.js).
Es la fuente de verdad para implementar: si algo no está acá, se consulta antes de inventarlo.

- API: https://rickandmortyapi.com (REST)
- Decisiones y alternativas descartadas: `docs/DECISIONS.md`
- Reglas de trabajo para el agente: `CLAUDE.md`

---

## 1. Objetivo

Una página que permite elegir un personaje en cada una de dos listas paginadas (Character #1 y Character #2) y compara sus episodios en tres columnas:

| Columna                              | Conjunto | Significado                                |
| ------------------------------------ | -------- | ------------------------------------------ |
| Character #1 - Only Episodes         | A − B    | Episodios donde aparece #1 y no aparece #2 |
| Characters #1 & #2 - Shared Episodes | A ∩ B    | Episodios donde aparecen los dos           |
| Character #2 - Only Episodes         | B − A    | Episodios donde aparece #2 y no aparece #1 |

A y B son los conjuntos de IDs de episodios de cada personaje. Las tres columnas son excluyentes: cada episodio aparece en una sola.

## 2. Alcance

Incluido:

- Dos listas paginadas e independientes, con cards (imagen, nombre, status y especie).
- Selección de un personaje por lista, con bloqueo cruzado (no se puede elegir el mismo en ambos lados).
- Comparación de episodios en tres columnas, con contador en cada una.
- Validación: sin las dos selecciones no se muestran episodios.
- Buscador por nombre con debounce, uno por lista.
- Filtro por estado (All / Alive / Dead / Unknown), uno por lista.
- Todo el estado en la URL.
- Estados de carga, vacío y error, con reintento.
- Responsive y accesible.
- Tests unitarios y de componentes. CI. Deploy en Vercel.

Fuera de alcance (roadmap del README):

- Comparar N personajes (el "+" del wireframe).
- Filtro por especie.
- Toggle de tema claro/oscuro.
- Headers de seguridad (CSP).
- Prefetch de la página siguiente.
- Tests E2E con Playwright. Cubrirían la integración de los Server Components async, que Jest no puede testear. Se estiman entre 1 y 2 horas (setup, tests y CI), lo que excede el tamaño del challenge. Alcance propuesto: el flujo principal (elegir dos personajes y verificar las tres secciones con sus contadores) y la validación con bloqueo cruzado, contra la API real (los fetch son del server y Playwright no puede mockearlos) usando datos estables como Rick (1) y Morty (2), en un job de CI separado.

## 3. Stack

- Next.js 16.5.1 (App Router, Turbopack) + React + TypeScript (`strict` y `noUncheckedIndexedAccess`).
  - Cache Components desactivado: se usa el modelo de caché clásico (`fetch` con `revalidate`).
  - `AGENTS.md` (lo genera `next dev`) se commitea: indica a los agentes que lean la documentación de la versión instalada en `node_modules/next/dist/docs/`. `CLAUDE.md` lo importa.
  - Si esa documentación contradice este SPEC, se actualiza el SPEC antes de implementar.
- Tailwind CSS.
- Zod.
- Jest + React Testing Library + `@testing-library/user-event` + `@testing-library/jest-dom`.
- ESLint + Prettier.
- npm. Node LTS (fijado en `.nvmrc`).
- GitHub Actions. Vercel.

No se agregan otras dependencias sin aprobación.

## 4. Estructura de carpetas

```
src/
  app/
    layout.tsx
    page.tsx
    loading.tsx
    error.tsx
    globals.css
    icon.svg          favicon (portal con los colores del tema)
    SiteHeader.tsx    header con el fondo espacial
    PageStarfield.tsx capa fija de estrellas de toda la página
    ShootingStar.tsx  estrella fugaz del fondo (una sola pasada al cargar)
    shootingStars.ts  posición, ángulo y demora de cada estrella fugaz
    pageContainer.ts  clases del contenedor que comparten el header y el <main>
    panelsGrid.ts     clases de la grilla de paneles que comparten page.tsx y loading.tsx
  features/
    characters/
      api/            getCharacters.ts, getCharactersByIds.ts
      components/     CharacterPanel, CharacterResults, CharacterResultsLoader, CharacterResultsSkeleton, CharacterList, CharacterCard, CharacterAvatar, SelectedCharacterBar, ClearSelectionButton, CharacterSearch, StatusFilter
                      characterGrid.ts, filterBar.ts (clases de layout que comparten los componentes y sus placeholders de carga)
      lib/            selectedCharacter.ts, toCharacterSummary.ts, statusFilterLabels.ts
      schemas/        character.schema.ts
    episodes/
      api/            getEpisodesByIds.ts
      components/     EpisodeComparisonPanel, EpisodeComparisonSkeleton, EpisodeComparison, EpisodeSection, EpisodeRow
      lib/            compareEpisodes.ts, extractEpisodeIds.ts, comparisonMode.ts
      schemas/        episode.schema.ts
  shared/
    components/       Pagination, EmptyState, ErrorState, PortalBackground, Skeleton
                      paginationLayout.ts (alto mínimo que comparten Pagination y el skeleton de la lista)
    lib/              http.ts, toArray.ts, accent.ts
    testing/          setupFetchMock.ts, mockNavigation.ts (helpers de tests; excluidos de la cobertura)
  lib/
    searchParams.ts   schema Zod de la URL, parseo y armado de URLs
    useUrlState.ts    hook cliente para navegar cambiando el estado de la URL
  config/
    constants.ts
```

- Tests al lado de cada archivo: `compareEpisodes.test.ts`, `CharacterCard.test.tsx`.
- Componentes en PascalCase; funciones, hooks y utilidades en camelCase.
- A `shared/` va solo lo que usan dos features o más.

## 5. API externa

Base: `https://rickandmortyapi.com/api`. Todo es GET.

| Uso                        | Endpoint                                                         |
| -------------------------- | ---------------------------------------------------------------- |
| Lista paginada con filtros | `/character?page={n}&name={texto}&status={alive\|dead\|unknown}` |
| Personajes elegidos        | `/character/{id1},{id2}`                                         |
| Episodios necesarios       | `/episode/{id1},{id2},...`                                       |

Comportamiento conocido (verificado):

- La lista devuelve `info` (`count`, `pages`, `next`, `prev`) y `results`, con hasta 20 personajes por página. El tamaño de página no se puede cambiar.
- Con varios IDs devuelve un array; con un solo ID devuelve un objeto. Aplica a `/character` y a `/episode`.
- Cada personaje trae `episode`: un array de URLs de episodios (ej. `https://rickandmortyapi.com/api/episode/1`).
- Una búsqueda sin resultados y una página fuera de rango devuelven 404 con `{"error":"There is nothing here"}`.
- Un ID inexistente pedido solo devuelve 404 con `{"error":"Character not found"}`.
- Al pedir varios IDs donde alguno no existe, devuelve 200 con un array que solo trae los existentes.
- La app decide por el código 404, nunca por el texto del campo `error`.

Reglas de uso:

- Nunca traer todos los episodios ni todos los personajes.
- La URL base es una constante; nunca sale de parámetros del usuario.
- Los IDs de episodios salen de la respuesta de la API, nunca de la URL de la app.
- Los query params se arman siempre con `URLSearchParams`.

## 6. Constantes (`src/config/constants.ts`)

| Nombre               | Valor                             | Uso                                       |
| -------------------- | --------------------------------- | ----------------------------------------- |
| `API_BASE_URL`       | `https://rickandmortyapi.com/api` | Base de todos los requests                |
| `FETCH_TIMEOUT_MS`   | `8000`                            | Timeout de cada request                   |
| `REVALIDATE_SECONDS` | `86400`                           | Caché de los fetch (datos casi estáticos) |
| `SEARCH_DEBOUNCE_MS` | `400`                             | Debounce del buscador                     |
| `MAX_SEARCH_LENGTH`  | `50`                              | Largo máximo de la búsqueda               |
| `MAX_PAGE`           | `100`                             | Tope de página aceptado desde la URL      |
| `MAX_CHARACTER_ID`   | `10000`                           | Tope de ID aceptado desde la URL          |

## 7. Modelo de datos (schemas Zod)

Los tipos de TypeScript se infieren de los schemas (`z.infer`); no se declaran a mano.

`character.schema.ts`:

- `characterStatusSchema`: enum `"Alive" | "Dead" | "unknown"` (valores tal cual llegan de la API).
- `characterSchema`: `id` (entero positivo), `name` (string), `status`, `species` (string), `image` (URL), `episode` (array de URLs).
- `characterPageSchema`: `info` (`count`, `pages`, `next` nullable, `prev` nullable) y `results` (array de `characterSchema`).
- `characterOrCharactersSchema`: acepta un personaje o un array y siempre devuelve un array (usa `toArray`).
- `characterSummarySchema`: `characterSchema.pick` de `id`, `name`, `status`, `species` e `image`. Es lo que se manda al cliente (sin `episode`).

`episode.schema.ts`:

- `episodeSchema`: `id` (entero positivo), `name` (string), `air_date` (string), `episode` (string, código tipo `S01E01`).
- `episodeOrEpisodesSchema`: acepta un episodio o un array y siempre devuelve un array.

Los campos que la app no usa no se declaran (Zod los descarta).

## 8. Estado en la URL (`src/lib/searchParams.ts`)

Parámetros:

| Parámetro            | Tipo                                     | Default (se omite de la URL) |
| -------------------- | ---------------------------------------- | ---------------------------- |
| `page1`, `page2`     | entero 1..`MAX_PAGE`                     | `1`                          |
| `name1`, `name2`     | string recortado, 1..`MAX_SEARCH_LENGTH` | sin filtro                   |
| `status1`, `status2` | `alive` \| `dead` \| `unknown`           | sin filtro (All)             |
| `c1`, `c2`           | entero 1..`MAX_CHARACTER_ID`             | sin selección                |

Tipos:

- `Slot = 1 | 2`
- `StatusFilterValue = "alive" | "dead" | "unknown"` (inferido de `statusFilterSchema`; el nombre evita chocar con el componente `StatusFilter`)
- `ListState = { page: number; name: string | null; status: StatusFilterValue | null; selectedId: number | null }`
- `AppState = Record<Slot, ListState>`

Funciones (puras, testeadas):

- `parseSearchParams(raw: Record<string, string | string[] | undefined>): AppState`
  - Si un parámetro llega como array, se toma el primer valor.
  - Cualquier valor inválido se reemplaza por su default, sin lanzar errores.
  - Si `c1 === c2`, se descarta `c2`.
- `toSearchParams(state: AppState): URLSearchParams`: omite los valores por default.
- `applyChange(state: AppState, slot: Slot, change: ListChange): AppState`, donde `ListChange` es uno de:
  - `{ type: "page"; page: number }`
  - `{ type: "name"; name: string }`: string vacío quita el filtro; vuelve a página 1.
  - `{ type: "status"; status: StatusFilterValue | null }`: `null` es All; vuelve a página 1.
  - `{ type: "clearFilters" }`: quita `name` y `status`; vuelve a página 1.
  - `{ type: "select"; id: number | null }`: `null` deselecciona. Si `id` es el elegido del otro slot, no cambia nada. Si `id` es el ya elegido en ese slot, deselecciona.
  - Los cambios de un slot nunca tocan el otro slot.
- `buildHref(state: AppState): string`: `/` + query string (o `/` si no hay parámetros).

Hook cliente (`src/lib/useUrlState.ts`):

- Lee el estado actual con `useSearchParams` + `parseSearchParams`.
- Expone `update(slot, change, { replace?: boolean })`: aplica `applyChange` y navega con `router.push` (o `router.replace` si `replace`), siempre con `{ scroll: false }`.
- Expone `isPending` (de `useTransition`) para mostrar el estado de carga sin bloquear la UI.

Navegación:

- Buscador: `replace` (cada tecla no agrega entradas al historial).
- Filtro de estado, selección y paginación: `push` (el botón atrás deshace la última acción).

## 9. Capa de API

`src/shared/lib/http.ts`:

- `fetchJson<T>(url: string, schema: ZodType<T>): Promise<ApiResult<T>>`
- `ApiResult<T> = { status: "ok"; data: T } | { status: "not-found" } | { status: "error" }`
- Usa `AbortSignal.timeout(FETCH_TIMEOUT_MS)` y `next: { revalidate: REVALIDATE_SECONDS }`.
- Mapeo:
  - 2xx y el body pasa el schema → `ok`.
  - 404 → `not-found`.
  - Otro status, timeout, error de red o body que no pasa el schema → `error` (con `console.error` del detalle; nunca se muestra al usuario).

Funciones de features:

- `getCharacters({ page, name, status }): Promise<ApiResult<CharacterPage>>`
- `getCharactersByIds(ids: number[]): Promise<ApiResult<Character[]>>`. Con `ids` vacío devuelve `ok` con `[]` sin hacer request.
- `getEpisodesByIds(ids: number[]): Promise<ApiResult<Episode[]>>`. Mismo comportamiento con `ids` vacío.

Cómo se interpreta `not-found` según el contexto:

- Lista con página 1 → "sin resultados para los filtros".
- Lista con página mayor a 1 → "la página no existe".
- Personaje elegido → "personaje no encontrado".

## 10. Lógica de dominio (`src/features/episodes/lib`)

- `extractEpisodeIds(urls: string[]): number[]`: toma el ID del final de cada URL; ignora las URLs que no terminan en un entero positivo; sin duplicados.
- `compareEpisodes(idsA: number[], idsB: number[]): { onlyA: number[]; shared: number[]; onlyB: number[] }`
  - Cada resultado sin duplicados y ordenado de menor a mayor (el orden de ID coincide con el de emisión).
  - Implementada con `Set`.

## 11. Composición de la página

`app/page.tsx` (Server Component, async):

1. `await searchParams` (en las versiones recientes de Next es una Promise) y `parseSearchParams`.
2. Pide los personajes elegidos en un solo request (`getCharactersByIds([c1, c2])`, solo los presentes).
3. Para cada slot resuelve su selección con `resolveSelectedCharacter` (`features/characters/lib/selectedCharacter.ts`; sin selección → `none`):
   - `ok` y el `id` está en el array → ese personaje.
   - `ok` y el `id` no está en el array (con varios IDs la API devuelve 200 solo con los existentes, ver §5) → el slot queda como `Character not found`.
   - `not-found` (caso de un solo ID) → el slot queda como `Character not found`.
   - `error` → ver "Aislamiento de errores": las listas siguen funcionando, la barra de cada slot con selección muestra el error y la comparación muestra su `ErrorState`.
4. Renderiza:
   - Dos `CharacterPanel` (uno por slot).
   - `EpisodeComparisonPanel` dentro de su propio `Suspense`.

El header es `SiteHeader`, renderizado en `app/layout.tsx`, así se ve también durante `loading.tsx` y `error.tsx`.

`CharacterPanel` (Server Component, sincrónico):

- Recibe el slot, el `AppState` completo (para armar links que preserven el resto del estado) y la selección resuelta de su slot (`SelectedCharacter`).
- Renderiza el título, `SelectedCharacterBar`, la barra de filtros (`CharacterSearch` + `StatusFilter`) y un `Suspense` con `fallback` `CharacterResultsSkeleton` alrededor de `CharacterResultsLoader`.
- La `key` del `Suspense` se deriva de `page`, `name` y `status` del slot: vuelve a mostrar el skeleton al cambiar de página o filtros. No incluye `selectedId`: seleccionar no debe remontar la lista (la espera la cubre el `aria-busy` de `CharacterList`).
- El `Suspense` envuelve solo los resultados: el título, la barra y los filtros nunca se remontan (si el buscador se remontara con cada cambio de `name`, perdería el foco y el texto).
- El `<section>` lleva `aria-labelledby` al título, con el id generado por `useId` (funciona en Server Components). El título tiene `tabIndex={-1}` para recibir el foco al quitar la selección (ver `ClearSelectionButton` en §12).

`CharacterResultsLoader` (Server Component, async): pide la página con `getCharacters` y renderiza `CharacterResults`.

`CharacterResults` (Server Component, sincrónico, testeado):

- `ok` → `CharacterList` (con `toCharacterSummary`) y `Pagination`.
- `not-found` en página 1 → `EmptyState` "sin resultados"; el link `Clear filters` solo aparece si hay nombre o estado.
- `not-found` en página mayor a 1 → `EmptyState` "página inexistente" con `Go to page 1`.
- `error` → `ErrorState`.

`EpisodeComparisonPanel` (Server Component, async):

- Si `getCharactersByIds` dio `error`, renderiza `EpisodeComparison` en modo error, con una o con dos selecciones. Tiene prioridad sobre el modo validación.
- Si falta alguna selección (sin elegir o `Character not found`), renderiza `EpisodeComparison` en modo validación, sin requests.
- Con las dos selecciones: junta los IDs de episodios de ambos personajes, pide la unión en un solo request, calcula `compareEpisodes` y renderiza las tres secciones.
- Si `getEpisodesByIds` da `error` o `not-found`, renderiza `EpisodeComparison` en modo error de episodios.
- Las decisiones viven en `comparisonMode.ts` (funciones puras, testeadas): `resolveComparisonPair`, `groupEpisodeIds`, `episodeIdsToFetch` y `buildComparisonMode`. El panel solo las encadena con `getEpisodesByIds`.
- En `page.tsx`, su `Suspense` tiene `fallback` `EpisodeComparisonSkeleton` y una `key` derivada solo de `c1` y `c2`: al cambiar de personaje vuelve a mostrar el skeleton; paginar o filtrar no lo remonta. `loading.tsx` muestra el mismo skeleton debajo de las listas.

`EpisodeComparison` decide qué mostrar según el modo que le pasa el panel:

- Modo error: renderiza `ErrorState` con `Couldn't load the selected characters. Try again.` y `Retry`. Vive en este componente para poder testearlo con Jest; el panel es un Server Component async y no se testea (§16).
- Modo error de episodios: `ErrorState` con `Couldn't load episodes. Try again.` y `Retry`.
- Modo validación: el mensaje para 0 o 1 selecciones.
- Con las dos selecciones: las tres secciones con sus contadores.

Aislamiento de errores:

- Los errores recuperables (API caída, timeout, 5xx) no lanzan excepciones. Llegan como `ApiResult` y cada panel renderiza su propio `ErrorState`. Si falla la lista #2, la lista #1 y la comparación siguen funcionando.
- Si `getCharactersByIds` da `error`:
  - Las dos listas siguen funcionando (búsqueda, filtro, paginación y selección).
  - La `SelectedCharacterBar` de cada slot con selección muestra `Couldn't load the selected character.`, sin botón propio.
  - La zona de comparación muestra su `ErrorState` con `Couldn't load the selected characters. Try again.` y `Retry`, también si hay una sola selección. Como `router.refresh()` vuelve a pedir todo, ese único botón reintenta también los personajes elegidos.
- Solo los errores inesperados (bugs) llegan a `app/error.tsx`.

Reintento:

- `ErrorState` reintenta con `router.refresh()` dentro de `startTransition`.
- `app/error.tsx` usa la prop `retry()` (estable desde Next 16.3), que vuelve a pedir los datos y re-renderiza el segmento. `reset()` no vuelve a pedir los datos, por eso no se usa.

## 12. Componentes

Server o client: solo son client los que tienen interacción (`"use client"`).

| Componente                  | Tipo   | Responsabilidad                                                                 |
| --------------------------- | ------ | ------------------------------------------------------------------------------- |
| `CharacterPanel`            | server | Título, barra de selección, filtros y `Suspense` de los resultados (sincrónico) |
| `CharacterResults`          | server | Lista y paginación, o el estado vacío o de error de la lista                    |
| `CharacterResultsLoader`    | server | Pide la página con `getCharacters` (async) y renderiza `CharacterResults`       |
| `CharacterResultsSkeleton`  | server | Skeleton de la lista y de la paginación, con el layout de `CharacterResults`    |
| `CharacterList`             | client | Grilla de cards dentro de un contenedor con scroll interno                      |
| `CharacterCard`             | client | Botón de selección (toggle) con imagen, nombre, status y especie                |
| `CharacterAvatar`           | client | Imagen 64×64 con placeholder mientras carga y la inicial del nombre si falla    |
| `SelectedCharacterBar`      | server | Muestra el elegido del slot; el botón para quitarlo es `ClearSelectionButton`   |
| `ClearSelectionButton`      | client | Botón "Clear selection" que deselecciona el slot con `useUrlState`              |
| `CharacterSearch`           | client | Input con debounce que actualiza `name`                                         |
| `StatusFilter`              | client | Control segmentado (`radiogroup`) que actualiza `status`                        |
| `Pagination`                | server | Links "Previous" / "Next" y "Page X of Y", armados con `buildHref`              |
| `EpisodeComparisonPanel`    | server | Pide los episodios y calcula la comparación                                     |
| `EpisodeComparisonSkeleton` | server | Skeleton de la comparación mientras cargan los episodios                        |
| `EpisodeComparison`         | server | Estado de error, de validación o las tres secciones                             |
| `EpisodeSection`            | server | Título con contador, subtítulo, lista o vacío                                   |
| `EpisodeRow`                | server | `S01E01 - Pilot - December 2, 2013`                                             |
| `EmptyState`                | server | Mensaje + acción opcional (link armado con `buildHref`), con `PortalBackground` |
| `ErrorState`                | client | Mensaje + botón "Retry"                                                         |
| `PortalBackground`          | server | Portal verde en CSS con animación sutil; respeta `prefers-reduced-motion`       |
| `Skeleton`                  | server | Placeholders de carga de cards y filas                                          |

Detalles de comportamiento:

- `CharacterCard`:
  - Es un `<button type="button">` con `aria-pressed` según esté elegido.
  - Si está elegido en el otro slot: `disabled` y muestra la etiqueta "Selected in #X" como badge superpuesto (posición absoluta en la esquina inferior derecha). No cambia el alto: todas las cards miden lo mismo. La opacidad de bloqueada se aplica a la imagen y al texto, no al badge.
  - El status se muestra con punto de color y con texto (nunca solo color).
  - Imagen con `next/image` y `alt=""` (decorativa: el nombre ya es texto dentro del botón; con `alt` se leería dos veces).
  - El nombre se corta con `…` si no entra; su `<span>` lleva `title` con el nombre completo. Va en el span y no en el botón: en el botón, el `title` se expondría como descripción accesible y el nombre se leería dos veces.
  - Presentacional: recibe `onSelect`; no usa `useUrlState`.
  - La imagen usa `CharacterAvatar`: placeholder del mismo tamaño mientras carga (`animate-pulse` solo con `motion-safe`) y, si falla, la inicial del nombre sobre `bg-surface`, sin ícono roto. Ningún estado cambia el tamaño de la card.
- `CharacterList`:
  - Contenedor de altura fija con `overflow-y: auto`; 1 columna hasta `xl` y 2 desde `xl` (entre `md` y `xl` las dos listas van lado a lado y las cards serían demasiado angostas para 2 columnas).
  - Recibe `CharacterSummary[]`, armados con `toCharacterSummary` (objetos nuevos sin `episode`, para no serializar los episodios al cliente).
  - Usa `useUrlState` y pasa a cada card `isSelected`, `blockedBySlot` y `onSelect`.
  - Mientras `isPending`, ignora los clics y el contenedor lleva `aria-busy`.
  - `<ul role="list">`: con `list-style: none` Safari/VoiceOver deja de anunciarlo como lista.
- `StatusFilter`:
  - `role="radiogroup"` con `aria-label` y 4 `<button type="button" role="radio">` con `aria-checked`. La opción marcada sale de la URL; sin `status`, es "All".
  - Tabindex roving: solo la opción marcada está en el orden de Tab.
  - Izquierda/Arriba y Derecha/Abajo mueven el foco a la opción anterior/siguiente (circular) y la eligen.
  - Navega con `push`; "All" quita el parámetro.
  - No se bloquea mientras hay una navegación pendiente: gana la última elección.
- `CharacterSearch`:
  - `<label>` visualmente oculto conectado al input con un `id` de `useId`.
  - Inicializa con el `name` de la URL.
  - `maxLength` igual a `MAX_SEARCH_LENGTH`.
  - Debounce de `SEARCH_DEBOUNCE_MS` y navegación con `replace`.
  - La navegación del debounce usa el estado más reciente de la URL: no deshace un cambio hecho mientras corría el debounce (por ejemplo, una selección).
  - Si `name` cambia en la URL por otra vía (link `Clear filters`, botón atrás), el input toma ese valor. Cuando la URL cambia por la navegación del propio buscador, no se pisa lo que se está escribiendo.
  - Al vencer el debounce, si el texto normalizado es igual al `name` de la URL, no navega: cambiar `name` vuelve a la página 1, y montar el componente o recibir un `name` desde la URL (botón atrás) no deben perder la página.
- `SelectedCharacterBar`:
  - El nombre se corta con `…` si no entra, así el botón `Clear selection` queda siempre visible.
- `ClearSelectionButton`:
  - Al quitar la selección mueve el foco al título del panel: el botón desaparece al cambiar la URL y, si no, el foco caería al `<body>`.
  - Con una navegación pendiente no hace nada (ni navega ni mueve el foco).
- `CharacterResultsSkeleton`:
  - Reserva el lugar de la paginación con el mismo layout que `CharacterResults` (clases compartidas), así la lista y lo que está debajo no saltan al terminar la carga.
  - Las cards placeholder miden lo mismo que `CharacterCard`: reproducen sus tres líneas (nombre, status y especie) con las mismas alturas de línea, así la grilla no se reacomoda al cargar.
- `Pagination`:
  - `<nav>` con `aria-label`.
  - En la página 1 no se renderiza "Previous"; en la última no se renderiza "Next".
  - Alto mínimo igual al de un link, así `Page 1 of 1` (sin links) mide lo mismo que el placeholder del skeleton.
- `EpisodeSection`:
  - `<section>` con `aria-labelledby` apuntando a su título, con el id generado por `useId`.
  - Desde `lg` (secciones lado a lado), la lista y el estado vacío tienen la misma altura fija (`h-96`) en las tres secciones. Por debajo de `lg`, la lista usa `max-h-96` (scroll solo si es larga) y el estado vacío tiene su altura natural.
  - La lista scrollea por dentro. El contenedor que scrollea (el `<ul role="list">`) lleva `tabIndex={0}` y `aria-labelledby` al título, para poder scrollear con teclado (regla `scrollable-region-focusable` de axe).
  - El subtítulo reserva siempre dos líneas, así las listas de las tres columnas arrancan a la misma altura aunque un nombre sea largo.

## 13. Textos de la UI (inglés, literales)

Generales:

- Título de la pestaña y del header: `Rick and Morty Episode Matcher`
- Subtítulo del header: `Compare the episodes of any two characters.`
- Descripción (metadata): `Pick two Rick and Morty characters and compare their episodes: the ones only each of them appears in, and the ones they share.`
- `<html lang="en">`

Listas:

- Títulos: `Character #1`, `Character #2`
- Barra de selección vacía: `No character selected`
- Barra de selección: `Selected: {name}` + botón `Clear selection` (aria-label `Clear selection in Character #{slot}`)
- Personaje elegido inexistente: `Character not found` + botón `Clear selection`
- Error al cargar el personaje elegido: `Couldn't load the selected character.` (sin botón; el `Retry` está en la comparación)
- Etiqueta en card bloqueada: `Selected in #{otherSlot}`
- Buscador: placeholder `Search by name`; label oculto `Search by name in Character #{slot}` (contiene el texto visible, WCAG 2.5.3)
- Filtro de estado: opciones `All`, `Alive`, `Dead`, `Unknown`; aria-label del grupo `Filter Character #{slot} by status`
- Paginación: `Previous`, `Next`, `Page {page} of {pages}`; aria-label `Character #{slot} pagination`
- Sin resultados (sin punto final; `{Status}` es el texto visible del filtro de estado: `Alive`, `Dead` o `Unknown`):
  - Con búsqueda y estado: `No characters found for "{name}" with status {Status}`
  - Solo con estado: `No characters found with status {Status}`
  - Solo con búsqueda: `No characters found for "{name}"`
  - Sin filtros: `No characters found`
  - Si hay búsqueda o filtro de estado, link `Clear filters`
- Página inexistente: `This page doesn't exist` + link `Go to page 1`
- Error: `Couldn't load characters. Try again.` + botón `Retry`

Comparación:

- Sin ninguna selección: `Pick a character in each list to compare their episodes.`
- Falta una: `Now pick a character in Character #{slotFaltante}.`
- Títulos con contador:
  - `Character #1 - Only Episodes ({n})`
  - `Characters #1 & #2 - Shared Episodes ({n})`
  - `Character #2 - Only Episodes ({n})`
- Subtítulos:
  - `Episodes with {name1} but not {name2}`
  - `Episodes with both {name1} and {name2}`
  - `Episodes with {name2} but not {name1}`
- Vacíos:
  - `{name1} has no episodes without {name2}.`
  - `{name1} and {name2} don't share any episodes.`
  - `{name2} has no episodes without {name1}.`
- Error: `Couldn't load episodes. Try again.` + botón `Retry`
- Error al cargar los personajes elegidos (con una o dos selecciones): `Couldn't load the selected characters. Try again.` + botón `Retry`

Carga (visualmente ocultos, para lectores de pantalla; los skeletons son decorativos):

- Lista: `Loading characters…`
- Comparación: `Loading episodes…`

Página (`app/error.tsx`):

- `Something went wrong.` + botón `Retry`

## 14. Estilos

Tema oscuro único. Los colores se definen una sola vez como tokens de Tailwind (en `@theme` de `globals.css` si es Tailwind v4; en `tailwind.config` si es v3) y nunca se usan hex sueltos en componentes.

| Token            | Hex       | Uso                                                       |
| ---------------- | --------- | --------------------------------------------------------- |
| `background`     | `#0B1020` | Fondo de página                                           |
| `surface`        | `#151B2E` | Cards                                                     |
| `border`         | `#26304A` | Bordes                                                    |
| `header`         | `#043c6e` | Brillo del header y títulos de secciones de episodios     |
| `primary`        | `#88e23b` | Selección, foco, botones; acento de episodios compartidos |
| `accent-rick`    | `#a6cccc` | Acento del personaje #1                                   |
| `accent-morty`   | `#ebe480` | Acento del personaje #2                                   |
| `text`           | `#E6F1F5` | Texto principal                                           |
| `text-muted`     | `#9AA7BD` | Texto secundario                                          |
| `status-alive`   | `#4ADE80` | Status Alive                                              |
| `status-dead`    | `#F87171` | Status Dead                                               |
| `status-unknown` | `#9CA3AF` | Status unknown                                            |

- Contraste mínimo WCAG AA (4.5:1 para texto). Validar en especial el texto sobre `primary`.
- Foco visible en todos los elementos interactivos (`focus-visible` con `primary`).
- Layout responsive:
  - Mobile: listas y secciones apiladas; en la barra de filtros, el buscador a ancho completo y el filtro de estado debajo.
  - Barra de filtros: apilada hasta `xl` (entre `md` y `xl` los paneles van lado a lado y el buscador quedaría demasiado angosto); desde `xl`, en una fila, con el buscador ocupando el espacio que sobra. `loading.tsx` muestra un placeholder con la misma altura y el mismo layout, así la lista no salta al terminar la carga.
  - Desde `md`: las dos listas lado a lado.
  - Desde `lg`: las tres secciones de episodios lado a lado, con altura fija y scroll interno, como las listas de personajes (detalle en §12).
- Color por personaje: los títulos `Character #1` y `Character #2` de los paneles y las barras de título de las secciones de episodios llevan un borde izquierdo con el acento de su personaje (#1 `accent-rick`, #2 `accent-morty`, compartidos `primary`). El texto no cambia de color. El mapeo vive en `shared/lib/accent.ts`.
- Títulos de sección: `Character #1`, `Character #2` y los títulos de las tres secciones de episodios.
  - Fuente `Lilita One` (`next/font/google`, token `font-heading`) con `tracking-wide`, al mismo tamaño que el resto del texto de la sección: `text-xl` en los paneles y `text-lg` en las secciones de episodios.
  - Viene en un solo peso (400): sin `font-semibold`, que haría que el navegador genere un bold falso.
  - Los subtítulos (`Episodes with…`) y el resto del texto siguen en la fuente base.
  - A 1280px el título más largo (`Characters #1 & #2 - Shared Episodes`, con el contador más ancho entre 0 y 51) entra en una línea: ~354px de 364px disponibles. En mobile puede pasar a dos líneas, igual que con la fuente base.
  - El color no cambia (`text`), así que el contraste es el mismo.
- Header:
  - Fuente display `Luckiest Guy` (`next/font/google`, token `font-display`), solo en el título.
  - Subtítulo en `Lilita One` (token `font-heading`, con `tracking-wide`), como los títulos de sección, al mismo tamaño que antes.
  - Título en `accent-rick` con glow (`text-shadow`) en `primary`; subtítulo en `text`.
  - El header y el `<main>` comparten el contenedor (`PAGE_CONTAINER_CLASS`: `max-w-7xl` y `px-4`), así el título queda alineado con los paneles.
- Fondo espacial, solo con CSS y sin imágenes:
  - Toda la página: una capa fija (`position: fixed`, `inset: 0`, detrás del contenido), así el cielo queda quieto al scrollear y no hay corte entre el header y la página. Tiene dos zonas:
    - Detrás de la columna del contenido (`PAGE_CONTAINER_CLASS`): estrellas tenues y estáticas de `text` al 15% como máximo. Contraste con una estrella justo detrás (píxel más claro `text` al 15% sobre `background`): `text-muted` 5.29:1 y `text` 11.19:1, para los textos que van directo sobre el fondo (títulos de los paneles, subtítulos de las secciones de episodios, `Page X of Y`).
    - Fuera de la columna (los costados en pantallas anchas, donde no hay texto): las mismas estrellas que el header, estáticas. Una máscara horizontal las muestra solo afuera, con una transición de 6rem que termina en el borde de la columna; el ancho sale de `--container-7xl`, el mismo de `PAGE_CONTAINER_CLASS`. En mobile la columna ocupa todo el ancho y quedan solo las tenues.
  - Header, sin fondo propio: dos capas de estrellas más brillantes (una estática y otra que titila lento solo con `motion-safe`) que se desvanecen hacia abajo, un halo del color `background` detrás del texto y un brillo de portal (`primary` al 25% en el centro, `header` al 60% alrededor) que termina transparente.
  - El halo es opaco detrás del título y del subtítulo, con bordes difusos: ninguna estrella queda detrás de una letra. El punto más claro detrás del texto es el centro del brillo (`primary` al 25% sobre `background`): título 6.17:1 y subtítulo 9.28:1.
  - Estrellas fugaces: ocho trazos de `text` que se desvanecen en la cola, solo con `motion-safe` (sin la animación no se ven). Cada una pasa una sola vez al cargar la página, sin loop, y dura 1.2s; las demoras van de 0.6s a 3.3s, así la última termina a los 4.5s, antes de los 5 segundos de WCAG 2.2.2 (sin control de pausa). La posición, el ángulo y la demora de cada una están en `app/shootingStars.ts`. Nunca cruzan por detrás de un texto, porque cada una va recortada (`overflow: hidden`) a una zona sin texto:
    - Header (4): la franja de arriba de todo, de 1.5rem de alto, que termina antes del halo (el `py-10` del header menos el `1rem` que el halo sobresale del texto). Son las únicas que se ven en todos los anchos.
    - Costados (2 en cada uno): la franja entre el borde de la pantalla y la columna del contenido (ancho `(100% - --container-7xl) / 2`, nunca negativo). Donde la columna ocupa todo el ancho las franjas miden 0 y estas estrellas no se ven.

## 15. Seguridad

- Nunca `dangerouslySetInnerHTML`.
- Nunca usar valores de la URL en `href` o `src` sin pasar por `parseSearchParams` y `buildHref`.
- `next.config`: `images.remotePatterns` solo con `https://rickandmortyapi.com` y el path `/api/character/avatar/**` (path real del campo `image`, verificado en T1.3).
- Sin variables de entorno ni secretos.

## 16. Plan de testing

Prioridad de queries en componentes: `getByRole` → `getByLabelText` → `getByText`. `data-testid` solo como último recurso. Sin snapshots.

Mocks: `jest.fn()` para `fetch` y para `next/navigation` (`useRouter`, `useSearchParams`). Sin MSW.

Unitarios:

- `compareEpisodes` (TDD): intersección parcial; conjuntos idénticos; sin intersección; A vacío; B vacío; entradas con duplicados; resultados ordenados.
- `parseSearchParams` (TDD): valores válidos; `page` no numérico, 0, negativo, decimal y mayor a `MAX_PAGE` → 1; `name` vacío o con espacios → null; `name` largo → recortado a `MAX_SEARCH_LENGTH`; `status` inválido o en mayúsculas → null; `c` inválido → null; `c1 === c2` → `c2` null; parámetro repetido → primer valor; parámetros desconocidos ignorados.
- `applyChange`, `toSearchParams` y `buildHref`: cambios de nombre, estado y `clearFilters` vuelven a página 1; la selección se mantiene; seleccionar el elegido del otro slot no cambia nada; seleccionar el ya elegido deselecciona; un slot no toca al otro; defaults omitidos.
- `extractEpisodeIds`: URLs válidas; URL mal formada ignorada; duplicados eliminados.
- `toArray`: objeto → `[objeto]`; array → mismo array.
- `toCharacterSummary`: devuelve un objeto nuevo con los 5 campos y sin `episode`.
- `resolveComparisonPair`: error de personajes con una o dos selecciones → `selection-error`; sin selecciones → validación de los dos; falta uno (sin elegir, ausente del array o `not-found`) → validación de ese slot; los dos encontrados → el par, buscado por `id`.
- `groupEpisodeIds`: agrupa los IDs de episodios de los dos personajes con `compareEpisodes`.
- `episodeIdsToFetch`: unión ordenada de los tres grupos.
- `buildComparisonMode`: episodios `error` o `not-found` → `episodes-error`; `ok` → `ready` con los nombres y los episodios de cada grupo en orden de ID; un episodio ausente de la respuesta se omite.
- Schemas: un objeto válido parsea; un status desconocido falla; objeto o array → siempre array.
- `fetchJson`: 200 válido → `ok`; 404 → `not-found`; 500 → `error`; body inválido → `error`; timeout o error de red → `error`.
- `getCharacters`: arma la URL con los parámetros presentes y omite los ausentes.
- `getCharactersByIds` / `getEpisodesByIds`: `ids` vacío → `ok` con `[]` sin llamar a `fetch`; un solo ID (objeto) → array de uno.

Componentes:

- `CharacterCard`: muestra nombre, especie y status en texto; el nombre lleva `title` con el nombre completo; `aria-pressed` según selección; el clic llama a la selección; bloqueada → `disabled` y etiqueta `Selected in #X`.
- `CharacterAvatar`: ante el evento `error` muestra el fallback y no la imagen.
- `CharacterList`: una card por personaje; la elegida del slot está presionada; la elegida del otro slot está bloqueada; el clic navega con el href esperado; con la navegación pendiente, `aria-busy` y el clic no navega.
- `SelectedCharacterBar`: estado vacío; muestra el elegido; `Clear selection` deselecciona y mueve el foco al título del panel (también desde "not found"); estado "not found"; estado de error con `Couldn't load the selected character.` y sin botón; con la navegación pendiente, el clic no navega y el foco queda en el botón.
- `CharacterSearch`: label y placeholder; arranca con el `name` de la URL; con timers falsos, escribir varias letras dispara una sola navegación con `replace` y página 1, preservando el resto del estado; slot 2 usa `name2`; un `&` no inyecta parámetros; borrar el texto quita el parámetro; un cambio de la URL durante el debounce se preserva; un `name` externo reemplaza el texto; la navegación propia no pisa lo que se sigue escribiendo; desmontar cancela el debounce; montar con `page1=2` no navega; un `name` que llega desde la URL al montar (`?name1=rick&page1=2`) no navega; con la URL pasando a `?name1=rick&page1=3` (botón atrás), al vencer el debounce no navega.
- `StatusFilter`: es un `radiogroup` con las 4 opciones en orden y la de la URL marcada (`All` sin `status`); elegir `Dead` navega con `push`, `status=dead` y página 1, preservando el resto del estado; `All` quita el parámetro; slot 2 usa `status2`; solo la opción marcada es tabulable; las flechas mueven el foco y eligen, con vuelta circular; con una navegación pendiente, elegir igual navega.
- `Pagination`: sin "Previous" en la página 1; sin "Next" en la última; hrefs correctos preservando el resto del estado.
- `EpisodeComparison`: mensaje con 0 selecciones; mensaje con 1; con 2, las tres secciones con contadores correctos; mensajes de vacío por sección; error de los personajes elegidos muestra `Couldn't load the selected characters. Try again.` con `Retry`; error de episodios muestra `Couldn't load episodes. Try again.` con `Retry`.
- `ErrorState`: `Retry` llama a `router.refresh`.
- `resolveSelectedCharacter`: sin selección → `none` (aunque el resultado sea `error`); `error`; `not-found`; `ok` con el `id` → `found` con el nombre; `ok` sin el `id` → `not-found`.
- `CharacterResults`: lista y paginación; sin resultados con nombre y estado (texto y `Clear filters`); solo con nombre; solo con estado (`with status`, sin ` for`); sin filtros (sin link); página inexistente con `Go to page 1`; error con `Retry`.
- `app/error.tsx`: muestra el mensaje y `Retry` llama a `retry`.

No se testean con Jest los Server Components async (`page.tsx` y paneles); su lógica vive en funciones y componentes testeados. Los tests E2E quedan fuera de alcance (sección 2).

## 17. Workflow

- Ramas por PR, Conventional Commits, merge sin squash.
- Una tarea = un commit.
- En las tareas TDD hay dos commits: `test:` (tests en rojo) y después `feat:` (implementación).
- CI (en cada push a `main` y en cada PR): `npm ci` → format check → lint → typecheck → tests con cobertura → build.
- `main` protegida: solo se mergea con el CI en verde.

## 18. Tareas

Definición de terminado de cada tarea:

- Criterios de aceptación cumplidos.
- `npm run lint`, `npm run typecheck` y `npm test` en verde.
- Sin `any` ni código muerto; comentarios solo para un "por qué" no obvio, en una línea.
- Textos de la UI iguales a la sección 13.

### PR 0 · directo a `main`

T0.1 · Scaffold

- `npx create-next-app@latest rick-and-morty-episode-matcher` con TypeScript, ESLint, Tailwind, `src/`, App Router y alias `@/*`.
- Commit sin modificar nada: `chore: initial scaffold`.

### PR 1 · `chore/project-setup`

T1.1 · Documentación del proyecto

- Agregar `CLAUDE.md`, `docs/SPEC.md`, `docs/DECISIONS.md` y el `AGENTS.md` que generó `next dev`.
- Commit: `docs: add spec, decisions and agent guidelines`.

T1.2 · Tooling base

- `.nvmrc` con la Node LTS vigente y `engines` en `package.json`.
- `noUncheckedIndexedAccess: true` en `tsconfig.json`.
- Prettier + `eslint-config-prettier`; script `format`.
- Script `typecheck` (`next typegen && tsc --noEmit`).
- Criterio: `npm run lint`, `npm run typecheck` y `npm run build` pasan.

T1.3 · Configuración de la app

- Instalar Zod.
- `next.config`: `images.remotePatterns` restringido a la API (verificar el path de `image` con un personaje real).
- `layout.tsx`: `lang="en"` y metadata con el título de la sección 13.
- Criterio: build OK.

T1.4 · Testing

- Jest + RTL + `user-event` + `jest-dom`, siguiendo la guía oficial de Next (`next/jest`).
- Scripts `test`, `test:watch` y `test:coverage`.
- Criterio: `npm test` corre (con `--passWithNoTests` hasta que existan tests).

T1.5 · CI

- Script `format:check` (`prettier --check .`).
- `.github/workflows/ci.yml` con Node desde `.nvmrc`: `npm ci`, `format:check`, lint, typecheck, `test:coverage`, build.
- Criterio: el workflow pasa en el PR.

Después del merge (manual): branch protection en `main` con el check del CI obligatorio y conexión del repo a Vercel.

### PR 2 · `feat/domain-logic`

T2.1 · Constantes (sección 6).

T2.2 · `toArray` + tests.

T2.3 · Schemas de personaje y episodio (sección 7) + tests.

T2.4 · `extractEpisodeIds` + tests.

T2.5 · Tests de `compareEpisodes` (rojo)

- Todos los casos de la sección 16.
- Crear la función con su firma y una implementación vacía, para que compile: lint y typecheck en verde, solo fallan los tests nuevos.
- Commit `test:` con los tests fallando.

T2.6 · Implementación de `compareEpisodes` (verde → refactor)

- Sin modificar los tests de T2.5. Commit `feat:`.

T2.7 · Tests de `parseSearchParams` (rojo)

- Todos los casos de la sección 16.
- Crear la función con su firma y una implementación vacía, para que compile: lint y typecheck en verde, solo fallan los tests nuevos.
- Commit `test:` con los tests fallando.

T2.8 · Implementación de `parseSearchParams` con Zod

- Sin modificar los tests de T2.7. Commit `feat:`.

T2.9 · `applyChange`, `toSearchParams` y `buildHref` + tests.

### PR 3 · `feat/api-layer`

T3.1 · Verificación de la API (sin código)

- Con curl, confirmar: código y body de una búsqueda sin resultados, de una página fuera de rango, de un ID inexistente solo y de una lista de IDs con uno inexistente.
- Si algo difiere de la sección 5, se actualiza el SPEC antes de seguir.

T3.2 · `fetchJson` y `ApiResult` + tests.

T3.3 · `getCharacters` + tests.

T3.4 · `getCharactersByIds` y `getEpisodesByIds` + tests.

### PR 4 · `feat/character-lists`

T4.1 · Tema y componentes base

- Tokens de la sección 14.
- `EmptyState`, `ErrorState` (+ test), `PortalBackground` y `Skeleton`.

T4.2 · `useUrlState`.

T4.3 · `CharacterCard` + tests.

T4.4 · `SelectedCharacterBar` + tests.

T4.5 · `CharacterList` y `Pagination` + tests de `Pagination`.

T4.6 · Composición

- `CharacterPanel`, `page.tsx` con `Suspense` por panel, `loading.tsx` y `error.tsx`.
- Estados de la lista: sin resultados, página inexistente y error.
- Criterio: navegar páginas, seleccionar, deseleccionar y bloqueo cruzado funcionan, y la URL refleja todo.

### PR 5 · `feat/episode-comparison`

T5.1 · `EpisodeRow` y `EpisodeSection`.

T5.2 · `EpisodeComparison` + tests.

- `EpisodeSection` y `EpisodeRow` no tienen tests propios: los de `EpisodeComparison` cubren, en cada una de las tres secciones, el contador del título (buscando la sección por rol `region` con el título completo, lo que también valida el `aria-labelledby`) y el mensaje de vacío.

T5.3 · `EpisodeComparisonPanel` integrado en `page.tsx`

- Un solo request para la unión de episodios.
- Estado de error con `Retry`.
- El panel no decide nada por su cuenta: la derivación del `ComparisonMode` (con la prioridad de §11: error de personajes, después validación, después error de episodios y después `ready`) y el armado de `onlyA`/`shared`/`onlyB` a partir de los IDs de `compareEpisodes` van en funciones puras con tests, igual que `resolveSelectedCharacter`.
- Criterio: con Rick (1) y Morty (2) las columnas "Only" muestran su mensaje de vacío y "Shared" lista todos sus episodios.

### PR 6 · `feat/filters`

T6.1 · `CharacterSearch` + tests.

T6.2 · `StatusFilter` + tests.

T6.3 · Integración en `CharacterPanel`

- Barra de filtros responsive.
- `Clear filters` en el estado sin resultados.
- Criterio: buscar y filtrar vuelve a la página 1 y mantiene la selección.

### PR 7 · `docs/readme-and-polish`

T7.1 · Pasada de accesibilidad y responsive

- Navegación completa con teclado.
- Foco visible.
- Contraste validado con una herramienta.
- Revisión en 375px, 768px y 1280px.
- `prefers-reduced-motion` respetado.
- Foco al título del panel después de `Clear selection` (§12).
- Placeholder de la paginación en `CharacterResultsSkeleton` (§12). Criterio: el `top` del panel 2 (mobile) y de la comparación (`md` y `xl`) es el mismo durante la carga y después.

T7.2 · README en castellano, con esta estructura:

1. Título, una línea con qué hace, link al deploy y badge del CI.
2. Captura o GIF (desktop y mobile).
3. Cómo correrlo: requisitos y comandos (`npm install`, `npm run dev`, `npm test`, `npm run lint`, `npm run typecheck`, `npm run build`).
4. Funcionalidades: checklist de la consigna punto por punto, más los extras.
5. Interpretación de la consigna: A − B, A ∩ B, B − A, y la decisión sobre el "+".
6. Decisiones técnicas: tabla corta (decisión · por qué · alternativa descartada), con link a `docs/DECISIONS.md`.
7. Estructura del proyecto: árbol resumido.
8. Testing: qué se testea, por qué y cómo ver la cobertura.
9. Proceso: SDD con IA, `docs/SPEC.md`, `CLAUDE.md`, revisión por tarea, TDD, ramas, PRs y CI.
10. Roadmap: los puntos de "Fuera de alcance" de la sección 2.
11. Autor.

T7.3 · Revisión final

- Textos contra la sección 13.
- Sin código muerto ni comentarios innecesarios.
- CI en verde y deploy funcionando.
