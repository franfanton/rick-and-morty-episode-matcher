# Decisiones técnicas

Registro de decisiones de arquitectura (ADR) del proyecto. Cada una tiene su contexto, la decisión, las alternativas descartadas y sus consecuencias.

## Índice

1. [Interpretación de la consigna](#adr-001--interpretación-de-la-consigna)
2. [El "+" del wireframe](#adr-002--el--del-wireframe)
3. [App Router](#adr-003--app-router)
4. [Data fetching en el server con el estado en la URL](#adr-004--data-fetching-en-el-server-con-el-estado-en-la-url)
5. [Uso mínimo de la API](#adr-005--uso-mínimo-de-la-api)
6. [Estado en la URL](#adr-006--estado-en-la-url)
7. [Validación con Zod y seguridad](#adr-007--validación-con-zod-y-seguridad)
8. [Manejo de errores](#adr-008--manejo-de-errores)
9. [Estructura por feature](#adr-009--estructura-por-feature)
10. [Tailwind CSS](#adr-010--tailwind-css)
11. [Selección y paginación](#adr-011--selección-y-paginación)
12. [Filtros: estado sí, especie no](#adr-012--filtros-estado-sí-especie-no)
13. [Testing: Jest, comportamiento y TDD](#adr-013--testing-jest-comportamiento-y-tdd)
14. [Accesibilidad](#adr-014--accesibilidad)
15. [Tema visual](#adr-015--tema-visual)
16. [Idioma](#adr-016--idioma)
17. [Workflow: Git, CI y deploy](#adr-017--workflow-git-ci-y-deploy)
18. [Proceso: Spec-Driven Development con IA](#adr-018--proceso-spec-driven-development-con-ia)

---

## ADR-001 · Interpretación de la consigna

**Contexto.** La consigna pide tres secciones: "Character #1 - Only Episodes", "Shared Episodes" y "Character #2 - Only Episodes", y aclara que en las primeras deben listarse únicamente los episodios donde aparece solo el personaje de esa sección.

**Decisión.** Las tres secciones son conjuntos excluyentes, como un diagrama de Venn. Con A y B como los episodios de cada personaje: Only #1 = A − B, Shared = A ∩ B, Only #2 = B − A.

**Alternativas descartadas.** Que "Only #1" liste todos los episodios de #1: los compartidos se repetirían en las tres columnas y las palabras "only" y "solo" no tendrían sentido.

**Consecuencias.**

- La lógica vive en una función pura (`compareEpisodes`) desarrollada con TDD: los tests documentan la interpretación y cambiar el criterio sería un cambio de una línea.
- La UI deja clara la interpretación con subtítulos del tipo "Episodes with Rick but not Morty".
- Un caso que aparece: Rick y Morty comparten todos sus episodios, así que sus columnas "Only" quedan vacías y muestran un mensaje propio.

## ADR-002 · El "+" del wireframe

**Contexto.** El wireframe muestra un botón "+" entre las dos listas que la consigna no menciona.

**Decisión.** No se implementa. Queda en el roadmap como "comparar N personajes".

**Alternativas descartadas.**

- Implementarlo: la consigna define tres secciones para dos personajes. Con N personajes la comparación pasa a tener 2^N − 1 grupos y no entra en tres columnas.
- Un botón deshabilitado con "próximamente": se percibe como algo sin terminar.

**Consecuencias.** Para la versión con N personajes, el diseño sería calcular, para cada episodio, qué subconjunto de los personajes elegidos aparece, agrupar por esa clave y presentar el resultado como matriz o con filtros ("con A y C, sin B").

## ADR-003 · App Router

**Contexto.** Next.js ofrece App Router y Pages Router.

**Decisión.** App Router.

**Alternativas descartadas.** Pages Router: sigue soportado, pero es el modelo anterior.

**Consecuencias.**

- Server Components: la primera carga llega con datos, sin spinner inicial.
- `loading.tsx`, `error.tsx` y `Suspense` resuelven los estados de carga y error.
- Hay que separar con criterio server y client: `"use client"` solo en componentes con interacción.

## ADR-004 · Data fetching en el server con el estado en la URL

**Contexto.** Los datos de la API son de solo lectura y casi estáticos, y el estado de la app (páginas, filtros y selección) vive en la URL (ADR-006).

**Decisión.** Los Server Components leen `searchParams` y hacen los requests. Los fetch se cachean con `revalidate` de un día.

**Alternativas descartadas.** React Query en el cliente: sus fortalezas (mutaciones, invalidación, refetch en segundo plano) no se usan acá. Además obligaría a sincronizar la URL con las query keys y, para tener la primera carga con datos, a hacer prefetch en el server e hidratar.

**Consecuencias.**

- Una sola fuente de verdad (la URL), menos JavaScript en el cliente y una dependencia menos.
- Cada interacción es un viaje al server. Se mitiga con el caché de los fetch, `Suspense` por panel y `useTransition` para el estado pendiente.
- Los Server Components async no se testean con Jest, así que la lógica se mantiene en funciones puras y componentes testeables.
- Si la app tuviera mutaciones, datos muy cambiantes o mucha interacción en el cliente, React Query sería la opción.
- Cache Components (Next 16) queda desactivado. Ese modelo pide `"use cache"` y `Suspense` alrededor de todo dato dinámico; para datos casi estáticos y una sola página, el caché clásico de `fetch` con `revalidate` alcanza y es más simple de explicar.

## ADR-005 · Uso mínimo de la API

**Contexto.** La consigna pide respetar los requests, y la API permite pedir varios recursos por ID en una sola llamada.

**Decisión.** Como máximo cuatro requests por render, todos cacheados:

1. Página de la lista #1.
2. Página de la lista #2.
3. Los dos personajes elegidos juntos (`/character/1,2`), porque pueden no estar en la página visible.
4. Solo los episodios necesarios, en una sola llamada (`/episode/1,5,8`).

**Alternativas descartadas.** Traer todos los episodios y filtrar en el cliente.

**Consecuencias.**

- Los conjuntos se calculan con los IDs que vienen en cada personaje; los episodios solo se piden para mostrarlos.
- La API devuelve un objeto cuando se pide un solo ID y un array cuando se piden varios. Se normaliza con `toArray` dentro del schema, y está cubierto por tests.

## ADR-006 · Estado en la URL

**Contexto.** Página, búsqueda, filtro de estado y selección de cada lista.

**Decisión.** Todo vive en la URL: `page1/2`, `name1/2`, `status1/2`, `c1/2`.

**Alternativas descartadas.** Estado local o global en el cliente: se pierde al refrescar y no se puede compartir.

**Consecuencias.**

- El link se puede compartir, el estado sobrevive al refresh y el botón atrás funciona.
- La búsqueda navega con `replace` (cada tecla no agrega historial). Paginar, filtrar y seleccionar navegan con `push` (atrás deshace la última acción).
- Los valores inválidos se corrigen en silencio y nunca rompen la app (ADR-007).

## ADR-007 · Validación con Zod y seguridad

**Contexto.** La URL y la API son fronteras de confianza: TypeScript valida en compilación, pero no en runtime.

**Decisión.** Zod para los `searchParams` y para las respuestas de la API. Los tipos se infieren de los schemas.

**Alternativas descartadas.** Validación manual con regex y type guards: no suma dependencias, pero es más código propio para mantener y testear.

**Consecuencias.**

- XSS: React escapa el texto. Nunca se usa `dangerouslySetInnerHTML`.
- IDs y páginas solo se aceptan como enteros positivos con tope, y el status solo como enum. Esto evita manipular las URLs que la app arma hacia la API.
- La URL base es una constante y los query params se arman con `URLSearchParams` (evita SSRF y concatenaciones inseguras).
- La búsqueda tiene un largo máximo.
- `next/image` solo acepta imágenes del dominio de la API, para que el optimizador no funcione como proxy abierto.
- Headers de seguridad (CSP) quedan en el roadmap.

## ADR-008 · Manejo de errores

**Contexto.** No todo lo que "sale mal" es un error, y una falla parcial no debería tirar abajo toda la pantalla.

**Decisión.**

- La capa HTTP devuelve un resultado tipado: `ok`, `not-found` o `error`. Los componentes ven estados, no códigos HTTP.
- `not-found` se interpreta según el contexto: sin resultados para los filtros (página 1), página inexistente (página mayor a 1) o personaje no encontrado.
- Los errores recuperables (API caída, timeout, 5xx o respuesta inválida) no lanzan excepciones: cada panel renderiza su propio estado de error con "Retry". Así, si falla una lista, la otra y la comparación siguen funcionando.
- Solo los errores inesperados llegan a `app/error.tsx`.
- Timeout de 8 segundos por request.

**Alternativas descartadas.**

- Lanzar excepciones y depender de `error.tsx`: es por segmento de ruta, no por sección, y una falla tiraría toda la página.
- Reintento automático: con el botón manual alcanza.

**Consecuencias.** `ErrorState` reintenta con `router.refresh()` dentro de `startTransition`. `app/error.tsx` usa la prop `retry()` de Next 16.3+, que vuelve a pedir los datos; `reset()` no lo hace.

## ADR-009 · Estructura por feature

**Contexto.** Organizar el código para que sea legible y escale.

**Decisión.** Carpetas por dominio (`features/characters`, `features/episodes`), cada una con su `api/`, `components/`, `schemas/` y `lib/`. Lo compartido por dos features o más va a `shared/`.

**Alternativas descartadas.** Por tipo de archivo (`components/`, `hooks/`, `utils/`): mezcla dominios y escala peor.

**Consecuencias.** Alta cohesión, y sumar un dominio nuevo (por ejemplo, ubicaciones) es una carpeta nueva. Los tests viven al lado de cada archivo.

## ADR-010 · Tailwind CSS

**Decisión.** Tailwind, con los colores definidos una sola vez como tokens del tema.

**Alternativas descartadas.** CSS Modules: cero dependencias y CSS puro, pero más lento de escribir y con media queries manuales.

**Consecuencias.** Responsive inline, consistencia visual y sin CSS muerto. El JSX queda con más clases, y eso se compensa con componentes chicos.

## ADR-011 · Selección y paginación

**Decisión.**

- La selección es independiente de la página y de los filtros: se mantiene al navegar.
- Una barra arriba de cada lista muestra al elegido aunque no esté en la página visible, y permite quitarlo.
- Se deselecciona con un segundo clic en la card o desde la barra.
- Bloqueo cruzado: el personaje elegido en un lado aparece deshabilitado en el otro, con la etiqueta "Selected in #X".
- La API devuelve 20 personajes por página y no permite cambiarlo. Se muestran en un contenedor de altura fija con scroll interno, para que las secciones de episodios queden a la vista.
- La paginación usa links (`<Link>`), no botones: es navegación, funciona sin JavaScript y permite abrir en otra pestaña.

**Alternativas descartadas.** Partir cada página de 20 en páginas más chicas del lado del cliente: obliga a mapear páginas propias contra las de la API, y es complejidad sin beneficio real.

## ADR-012 · Filtros: estado sí, especie no

**Decisión.**

- Filtro por estado (All / Alive / Dead / Unknown) en cada lista. La API lo resuelve con el parámetro `status` en el mismo request. Es un control segmentado accesible como `radiogroup`, no un switch, porque un switch es para dos estados.
- Sin filtro por especie.

**Alternativas descartadas.** Filtro por especie: la API lo acepta como texto libre, pero no expone el listado de especies. Un selector exigiría traer todos los personajes, un campo libre es mala UX y una lista hardcodeada queda desactualizada. Queda en el roadmap.

## ADR-013 · Testing: Jest, comportamiento y TDD

**Decisión.**

- Jest + React Testing Library, con el setup oficial de Next.
- Tests de comportamiento y sin snapshots.
- Queries por rol, label y texto; `data-testid` solo como último recurso.
- TDD en la lógica crítica: `compareEpisodes` y `parseSearchParams`. Primero los tests en rojo y después la implementación; el historial de commits lo refleja.
- Mocks con `jest.fn()` para `fetch` y la navegación.

**Alternativas descartadas.**

- Vitest: más rápido y con TS/ESM nativo, pero la mejora es marginal en este proyecto.
- MSW: con la capa HTTP devolviendo estados tipados no hace falta.
- Un porcentaje mínimo de cobertura como meta: empuja a escribir tests vacíos. La cobertura se reporta en el CI.

**Consecuencias.**

- Buscar por rol valida la accesibilidad de paso y los tests no se rompen con refactors internos.
- Los Server Components async no se testean con Jest: su lógica vive en funciones puras y componentes testeados.
- Tests E2E con Playwright: quedan como mejora. Cubrirían la integración completa, pero llevan entre 1 y 2 horas (setup, tests y CI) y exceden el tamaño esperado del challenge. Además, como los fetch se hacen en el server, Playwright no puede mockearlos: los tests irían contra la API real, con datos estables y en un job de CI separado.

## ADR-014 · Accesibilidad

**Decisión.**

- HTML semántico: botones para acciones y links para navegación.
- Cards como `<button>` con `aria-pressed`.
- Secciones con `aria-labelledby`.
- `id` solo cuando el HTML los necesita y siempre generados con `useId`: hay dos listas con los mismos componentes, y un `id` fijo quedaría duplicado.
- Foco visible.
- El status siempre con texto además del color.
- Contraste WCAG AA.
- Animaciones que respetan `prefers-reduced-motion`.

## ADR-015 · Tema visual

**Decisión.** Tema oscuro único con la estética de la serie: base "espacio", verde portal como color primario, y celeste y amarillo como acentos (referencia: paleta "rick and morty" de colorswall). Los colores de status van separados de los de marca, para que "Alive" no se confunda con el verde primario. Los estados vacíos usan un portal hecho en CSS. El header toma la estética de la serie con una fuente display de Google Fonts (Luckiest Guy) y un glow en el verde primario, sin el logo oficial, su tipografía ni assets con copyright. Los títulos de sección y el subtítulo del header usan otra fuente display de Google Fonts (Lilita One): se lee bien en títulos largos con contador, como "Characters #1 & #2 - Shared Episodes (39)", y se diferencia del título del header.

**Alternativas descartadas.**

- Usar el logo de la serie: es una marca registrada.
- Luckiest Guy también en los títulos de sección: no suma descarga (Lilita One agrega ~10 KB), pero todas sus letras son mayúsculas y se ve más grande al mismo tamaño. Además, con `tracking-wide` el título de los episodios compartidos pasa a dos líneas a 1280px, y sin tracking entra con solo 6px de margen.
- Toggle claro/oscuro: queda en el roadmap.

## ADR-016 · Idioma

**Decisión.**

- UI, código y commits en inglés: coincide con el wireframe y con los datos de la API, y evita mezclar idiomas en pantalla.
- README y documentación en castellano.

## ADR-017 · Workflow: Git, CI y deploy

**Decisión.**

- npm: no requiere herramientas extra para correr el proyecto.
- Node LTS fijado en `.nvmrc`.
- TypeScript `strict` con `noUncheckedIndexedAccess`.
- ESLint + Prettier.
- Una rama por bloque de trabajo, con PR, Conventional Commits y merge sin squash (para preservar los commits de TDD).
- `main` protegida: solo se mergea con el CI en verde.
- CI con GitHub Actions: formato, lint, typecheck, tests con cobertura y build.
- Deploy en Vercel: automático desde `main` y con previews por PR.

**Alternativas descartadas.**

- pnpm: más rápido, pero exige instalarlo.
- Husky: el CI ya cubre ese control.

## ADR-018 · Proceso: Spec-Driven Development con IA

**Contexto.** El proyecto se desarrolló con asistencia de IA (Claude Code).

**Decisión.**

- Primero se definió y documentó todo: este registro y `docs/SPEC.md`, con requisitos, textos de la UI, contratos, plan de tests y tareas.
- `CLAUDE.md` fija las reglas para el agente. Importa el `AGENTS.md` que genera Next 16, que obliga a consultar la documentación de la versión instalada antes de escribir código; cualquier diferencia con el SPEC se resuelve actualizando el SPEC, no improvisando.
- Cada tarea se ejecutó por separado, a partir de un plan revisado, y cada resultado se revisó antes del commit.
- En la lógica crítica, los tests se escribieron antes que la implementación, así que el agente trabajó contra casos definidos de antemano.

**Consecuencias.** Las decisiones son explícitas y trazables, el historial es incremental y cada cambio fue revisado.
