# Technical decisions

Architecture decision records (ADRs) for the project. Each one covers the context, the decision, the discarded alternatives and the consequences. An ADR without a status is accepted. Accepted ADRs don't change: a new one supersedes them, and only their status is updated.

## Index

1. [Comparison semantics](#adr-001--comparison-semantics)
2. [Comparing more than two characters](#adr-002--comparing-more-than-two-characters)
3. [App Router](#adr-003--app-router)
4. [Server-side data fetching with state in the URL](#adr-004--server-side-data-fetching-with-state-in-the-url)
5. [Minimal API usage](#adr-005--minimal-api-usage)
6. [State in the URL](#adr-006--state-in-the-url)
7. [Validation with Zod and security](#adr-007--validation-with-zod-and-security)
8. [Error handling](#adr-008--error-handling)
9. [Feature-based structure](#adr-009--feature-based-structure)
10. [Tailwind CSS](#adr-010--tailwind-css)
11. [Selection and pagination](#adr-011--selection-and-pagination)
12. [Filters: status yes, species no](#adr-012--filters-status-yes-species-no)
13. [Testing: Jest, behavior and TDD](#adr-013--testing-jest-behavior-and-tdd)
14. [Accessibility](#adr-014--accessibility)
15. [Visual theme](#adr-015--visual-theme)
16. [Language](#adr-016--language)
17. [Workflow: Git, CI and deploy](#adr-017--workflow-git-ci-and-deploy)
18. [Process: Spec-Driven Development with AI](#adr-018--process-spec-driven-development-with-ai)
19. [Light and dark theme, system by default](#adr-019--light-and-dark-theme-system-by-default)
20. [Theme preference in a cookie, written by the browser and by the server](#adr-020--theme-preference-in-a-cookie-written-by-the-browser-and-by-the-server)

---

## ADR-001 · Comparison semantics

**Context.** The page shows three sections: "Character #1 - Only Episodes", "Shared Episodes" and "Character #2 - Only Episodes". The "Only" sections must list just the episodes where that section's character appears without the other one.

**Decision.** The three sections are mutually exclusive sets, like a Venn diagram. With A and B as each character's episodes: Only #1 = A − B, Shared = A ∩ B, Only #2 = B − A.

**Discarded alternatives.** Having "Only #1" list every episode of #1: shared episodes would be repeated across the three columns and the word "only" would lose its meaning.

**Consequences.**

- The logic lives in a pure function (`compareEpisodes`) built with TDD: the tests document the semantics, and changing the criterion would be a one-line change.
- The UI makes the semantics explicit with subtitles like "Episodes with Rick but not Morty".
- An edge case that shows up: Rick and Morty share all of their episodes, so their "Only" columns are empty and show a dedicated message.

## ADR-002 · Comparing more than two characters

**Context.** A "+" button between the two lists, to add more characters to the comparison, was considered.

**Decision.** Not implemented. It stays on the roadmap as "compare N characters".

**Discarded alternatives.**

- Implementing it: the three sections are designed for two characters. With N characters the comparison has 2^N − 1 groups and no longer fits in three columns.
- A disabled button labeled "coming soon": it reads as something unfinished.

**Consequences.** For the N-character version, the design would be to compute, for each episode, which subset of the selected characters appears in it, group by that key and present the result as a matrix or with filters ("with A and C, without B").

## ADR-003 · App Router

**Context.** Next.js offers the App Router and the Pages Router.

**Decision.** App Router.

**Discarded alternatives.** Pages Router: still supported, but it is the previous model.

**Consequences.**

- Server Components: the first load arrives with data, with no initial spinner.
- `loading.tsx`, `error.tsx` and `Suspense` handle the loading and error states.
- Server and client code must be split deliberately: `"use client"` only in interactive components.

## ADR-004 · Server-side data fetching with state in the URL

**Context.** The API data is read-only and almost static, and the app state (pages, filters and selection) lives in the URL (ADR-006).

**Decision.** Server Components read `searchParams` and make the requests. Fetches are cached with a one-day `revalidate`.

**Discarded alternatives.** React Query on the client: its strengths (mutations, invalidation, background refetching) aren't used here. It would also require syncing the URL with the query keys and, to get a first load with data, prefetching on the server and hydrating.

**Consequences.**

- A single source of truth (the URL), less JavaScript on the client and one dependency fewer.
- Every interaction is a round trip to the server. This is mitigated by the fetch cache, a `Suspense` boundary per panel and `useTransition` for the pending state.
- Async Server Components can't be tested with Jest, so the logic stays in pure functions and testable components.
- If the app had mutations, fast-changing data or heavy client-side interaction, React Query would be the choice.
- Cache Components (Next 16) stays disabled. That model requires `"use cache"` and `Suspense` around all dynamic data; for almost static data and a single page, the classic `fetch` cache with `revalidate` is enough and simpler to explain.

## ADR-005 · Minimal API usage

**Context.** The app should keep requests to a minimum, and the API can return several resources by ID in a single call.

**Decision.** At most four requests per render, all cached:

1. The page of list #1.
2. The page of list #2.
3. Both selected characters together (`/character/1,2`), because they may not be on the visible page.
4. Only the episodes needed, in a single call (`/episode/1,5,8`).

**Discarded alternatives.** Fetching every episode and filtering on the client.

**Consequences.**

- The sets are computed from the episode IDs included in each character; episodes are only fetched to display them.
- The API returns an object when a single ID is requested and an array when several are. This is normalized with `toArray` inside the schema and covered by tests.

## ADR-006 · State in the URL

**Status.** Accepted, with an exception for the theme: see [ADR-019](#adr-019--light-and-dark-theme-system-by-default).

**Context.** Page, search, status filter and selection for each list.

**Decision.** Everything lives in the URL: `page1/2`, `name1/2`, `status1/2`, `c1/2`.

**Discarded alternatives.** Local or global client state: it is lost on refresh and can't be shared.

**Consequences.**

- The link can be shared, the state survives a refresh and the back button works.
- Search navigates with `replace` (keystrokes don't add history entries). Paginating, filtering and selecting navigate with `push` (back undoes the last action).
- Invalid values are silently corrected and never break the app (ADR-007).

## ADR-007 · Validation with Zod and security

**Context.** The URL and the API are trust boundaries: TypeScript checks types at compile time, but not at runtime.

**Decision.** Zod for the `searchParams` and for the API responses. Types are inferred from the schemas.

**Discarded alternatives.** Manual validation with regexes and type guards: no extra dependency, but more in-house code to maintain and test.

**Consequences.**

- XSS: React escapes text. `dangerouslySetInnerHTML` is never used.
- IDs and pages are only accepted as capped positive integers, and status only as an enum. This prevents tampering with the URLs the app builds for the API.
- The base URL is a constant and query params are built with `URLSearchParams` (prevents SSRF and unsafe concatenation).
- Search has a maximum length.
- `next/image` only accepts images from the API's domain, so the optimizer can't be used as an open proxy.
- Security headers (CSP) are on the roadmap.

## ADR-008 · Error handling

**Context.** Not everything that "goes wrong" is an error, and a partial failure shouldn't take down the whole screen.

**Decision.**

- The HTTP layer returns a typed result: `ok`, `not-found` or `error`. Components see states, not HTTP codes.
- `not-found` is interpreted by context: no results for the filters (page 1), nonexistent page (page above 1) or character not found.
- Recoverable errors (API down, timeout, 5xx or invalid response) don't throw: each panel renders its own error state with "Retry". If one list fails, the other one and the comparison keep working.
- Only unexpected errors reach `app/error.tsx`.
- 8-second timeout per request.

**Discarded alternatives.**

- Throwing and relying on `error.tsx`: it works per route segment, not per section, so one failure would take down the whole page.
- Automatic retries: the manual button is enough.

**Consequences.** `ErrorState` retries with `router.refresh()` inside `startTransition`. `app/error.tsx` uses the `retry()` prop from Next 16.3+, which refetches the data; `reset()` doesn't.

## ADR-009 · Feature-based structure

**Context.** Organizing the code so it is readable and scales.

**Decision.** One folder per domain (`features/characters`, `features/episodes`), each with its own `api/`, `components/`, `schemas/` and `lib/`. Anything used by two or more features goes in `shared/`.

**Discarded alternatives.** By file type (`components/`, `hooks/`, `utils/`): it mixes domains and scales worse.

**Consequences.** High cohesion, and adding a new domain (for example, locations) means adding a folder. Tests live next to the file they test.

## ADR-010 · Tailwind CSS

**Decision.** Tailwind, with colors defined once as theme tokens.

**Discarded alternatives.** CSS Modules: zero dependencies and plain CSS, but slower to write and with manual media queries.

**Consequences.** Inline responsive styles, visual consistency and no dead CSS. The JSX carries more classes, which is offset by keeping components small.

## ADR-011 · Selection and pagination

**Decision.**

- Selection is independent of the page and the filters: it persists while navigating.
- A bar above each list shows the selected character even when it isn't on the visible page, and lets you clear it.
- Clicking the card again or using the bar deselects it.
- Cross-locking: the character selected on one side appears disabled on the other, labeled "Selected in #X".
- The API returns 20 characters per page and doesn't allow changing that. They are shown in a fixed-height container with internal scroll, so the episode sections stay in view.
- Pagination uses links (`<Link>`), not buttons: it is navigation, it works without JavaScript and pages can be opened in a new tab.

**Discarded alternatives.** Splitting each page of 20 into smaller client-side pages: it requires mapping custom pages onto the API's, which is complexity without real benefit.

## ADR-012 · Filters: status yes, species no

**Decision.**

- A status filter (All / Alive / Dead / Unknown) on each list. The API handles it with the `status` parameter in the same request. It is a segmented control exposed as a `radiogroup`, not a switch, because a switch is for two states.
- No species filter.

**Discarded alternatives.** A species filter: the API accepts it as free text but doesn't expose the list of species. A dropdown would require fetching every character, a free-text field is poor UX and a hardcoded list goes stale. It stays on the roadmap.

## ADR-013 · Testing: Jest, behavior and TDD

**Decision.**

- Jest + React Testing Library, with the official Next setup.
- Behavior tests, no snapshots.
- Queries by role, label and text; `data-testid` only as a last resort.
- TDD for the critical logic: `compareEpisodes` and `parseSearchParams`. Failing tests first, then the implementation; the commit history shows it.
- Mocks with `jest.fn()` for `fetch` and navigation.

**Discarded alternatives.**

- Vitest: faster and with native TS/ESM, but the gain is marginal for this project.
- MSW: not needed, since the HTTP layer returns typed states.
- A minimum coverage percentage as a target: it encourages writing empty tests. Coverage is reported in CI.

**Consequences.**

- Querying by role validates accessibility along the way, and tests don't break with internal refactors.
- Async Server Components can't be tested with Jest: their logic lives in tested pure functions and components.
- E2E tests with Playwright: left as an improvement. They would cover the full integration, but take 1 to 2 hours (setup, tests and CI), which exceeds the project's scope. Also, since the fetches run on the server, Playwright can't mock them: the tests would hit the real API, with stable data and in a separate CI job.

## ADR-014 · Accessibility

**Decision.**

- Semantic HTML: buttons for actions and links for navigation.
- Cards as `<button>` with `aria-pressed`.
- Sections with `aria-labelledby`.
- `id` attributes only when the HTML needs them, always generated with `useId`: there are two lists built from the same components, and a fixed `id` would be duplicated.
- Visible focus.
- Status always shown as text, not just color.
- WCAG AA contrast.
- Animations that respect `prefers-reduced-motion`.

## ADR-015 · Visual theme

**Status.** Partially superseded by [ADR-019](#adr-019--light-and-dark-theme-system-by-default).

**Decision.** A single dark theme with the show's look: a "space" base, portal green as the primary color, and light blue and yellow as accents (reference: colorswall's "rick and morty" palette). Status colors are kept separate from brand colors, so "Alive" isn't confused with the primary green. Empty states use a CSS-only portal. The header takes on the show's look with a Google Fonts display font (Luckiest Guy) and a glow in the primary green, without the official logo, its typeface or copyrighted assets. Section titles and the header subtitle use another Google Fonts display font (Lilita One): it reads well in long titles with a counter, such as "Characters #1 & #2 - Shared Episodes (39)", and stands apart from the header title.

**Discarded alternatives.**

- Using the show's logo: it is a registered trademark.
- Luckiest Guy for the section titles too: it adds no download (Lilita One adds ~10 KB), but it is all caps and looks bigger at the same size. Also, with `tracking-wide` the shared-episodes title wraps to two lines at 1280px, and without tracking it fits with only 6px to spare.
- Light/dark toggle: on the roadmap.

## ADR-016 · Language

**Decision.**

Everything in English: UI, code, commits and documentation (README, SPEC, this record and `CLAUDE.md`). It matches the API data and avoids mixing languages.

## ADR-017 · Workflow: Git, CI and deploy

**Decision.**

- npm: no extra tooling needed to run the project.
- Node LTS pinned in `.nvmrc`.
- TypeScript `strict` with `noUncheckedIndexedAccess`.
- ESLint + Prettier.
- One branch per block of work, with a PR, Conventional Commits and non-squash merges (to keep the TDD commits).
- Protected `main`: merges only with green CI.
- CI with GitHub Actions: formatting, lint, typecheck, tests with coverage and build.
- Deploy on Vercel: automatic from `main`, with previews per PR.

**Discarded alternatives.**

- pnpm: faster, but requires installing it.
- Husky: CI already covers that check.

## ADR-018 · Process: Spec-Driven Development with AI

**Context.** The project was developed with AI assistance (Claude Code).

**Decision.**

- Everything was defined and documented first: this record and `docs/SPEC.md`, with requirements, UI copy, contracts, a test plan and tasks.
- `CLAUDE.md` sets the rules for the agent. It imports the `AGENTS.md` generated by Next 16, which requires reading the installed version's documentation before writing code; any mismatch with the SPEC is resolved by updating the SPEC, not by improvising.
- Each task was carried out separately, starting from a reviewed plan, and each result was reviewed before committing.
- For the critical logic, tests were written before the implementation, so the agent worked against cases defined in advance.

**Consequences.** Decisions are explicit and traceable, the history is incremental and every change was reviewed.

## ADR-019 · Light and dark theme, system by default

**Status.** Accepted. Partially supersedes [ADR-015](#adr-015--visual-theme): the single dark theme and the discarded toggle. The rest of ADR-015 (the show's look, fonts, no logo) still applies.

**Context.** The app only had a dark theme. People who set their system to light, or who read better on a light background, couldn't change it. Full spec: [RM-001](specs/RM-001-light-dark-theme/requirements.md).

**Decision.**

- Two themes, and three options in the header: `Light`, `Dark` and `System`. Without a choice, the app follows the system.
- Each color token is defined once, with both values, using CSS `light-dark()`. A `data-theme` attribute on `<html>` sets `color-scheme`; without it, the browser follows the system.
- The light theme keeps the show's look, with the accents darkened (teal, ocher and dark green) to reach WCAG AA on a light background. The dark theme keeps its colors.
- The theme doesn't live in the URL. It is an exception to [ADR-006](#adr-006--state-in-the-url): it is a personal preference, not something to share, and a link must not impose it on whoever opens it.

**Discarded alternatives.**

- Only light and dark, without `System`: after choosing, there would be no way to follow the system again.
- Always starting in dark: it ignores a preference the user has already expressed in their system.
- Tailwind `dark:` variants: they touch every component.
- A separate block of tokens per theme: the dark values would be duplicated for the media query and the attribute.
- Detecting the system theme with JavaScript: CSS already does it, also live and without JavaScript.

**Consequences.**

- Components keep their color classes. The exceptions are control borders and the decorative glow, which get their own tokens because one value can't work for both uses in light.
- Every new color needs a value for each theme, and its contrast checked in both.
- Browsers without `light-dark()` depend on the build compiling it to variables and a media query.

## ADR-020 · Theme preference in a cookie, written by the browser and by the server

**Status.** Accepted.

**Context.** The choice has to survive closing the browser, and the wrong theme must never be visible while the page loads. The server renders the HTML, so it has to know the theme, or something has to correct it before the first paint.

**Decision.**

- A `theme` cookie with `light` or `dark`; without it, the preference is `System`. The root layout reads it and renders `<html>` and the control already correct.
- Each choice is written twice: `document.cookie` immediately, so a reload is always correct, and `PUT /api/theme` in the background, which sets the same cookie from the server for a year.
- The second write exists because of Safari: WebKit caps cookies created with `document.cookie` at 7 days, and [only those](https://webkit.org/blog/8613/intelligent-tracking-prevention-2-1/).
- Requests are sent one at a time and the latest choice wins. A failed one is ignored.
- The cookie is external input, like the URL (ADR-007): it is validated with Zod, and an invalid value counts as `System`.

**Discarded alternatives.**

- `localStorage` with an inline script, the approach in Next's guide: it needs `dangerouslySetInnerHTML`, which ADR-007 rules out, and `suppressHydrationWarning`.
- `localStorage` with an external blocking script: an extra request that delays the first paint, and the same hydration problems.
- `localStorage` read in an effect: the wrong theme flashes on every load.
- Only `document.cookie`: in Safari the choice is lost after 7 days without a visit.
- Only the Route Handler: a reload before the request ends shows the previous theme.
- A Server Action: it can return the updated UI after setting the cookie, a re-render this doesn't need.

**Consequences.**

- No flash, no inline script and no hydration mismatch. A saved choice works even without JavaScript.
- Reading a cookie in the root layout makes every route dynamic. The page already was, because it reads `searchParams`; only the 404 changes.
- The cookie can't be `HttpOnly`, because the browser writes it too. It holds nothing sensitive.
- Cookies don't notify other tabs, so they are synced with a `BroadcastChannel`.
- WebKit doesn't say whether a cookie set in a `fetch()` response counts as set by the server. It is checked in Safari as part of RM-001; if it doesn't, the choice lasts 7 days there and this decision has to be revisited.
