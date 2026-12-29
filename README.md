# Rick and Morty Episode Matcher

Pick a Rick and Morty character from each list and compare their episodes: the ones only each of them appears in, and the ones they share.

**Live demo:** https://rick-and-morty-episode-matcher.vercel.app

[![CI](https://github.com/franfanton/rick-and-morty-episode-matcher/actions/workflows/ci.yml/badge.svg)](https://github.com/franfanton/rick-and-morty-episode-matcher/actions/workflows/ci.yml)

## Screenshots

Desktop (1280px), with Morty Smith and Summer Smith selected:

![The two character lists side by side, with Morty Smith selected in the first one and Summer Smith in the second, and below them the three episode columns: 9 only with Morty, 42 shared and 0 only with Summer](docs/images/desktop.png)

Mobile (375px):

<img src="docs/images/mobile.png" width="375" alt="Mobile view: the header and the Character #1 list with Morty Smith selected, with the search box and the status filter above the cards">

## Getting started

Requirements: Node 26 (version pinned in `.nvmrc`) and npm.

```bash
npm ci              # installs exactly what package-lock.json lists, same as CI
npm run dev         # http://localhost:3000
npm test            # Jest tests
npm run lint        # ESLint
npm run typecheck   # next typegen + tsc --noEmit
npm run build       # production build
```

No environment variables needed: the app only uses the public [rickandmortyapi.com](https://rickandmortyapi.com) API.

## Features

Core:

- [x] Two paginated character lists, Character #1 and Character #2, to pick one character from each.
- [x] Each character is a card with its image, name, status and species.
- [x] Below the lists, the comparison in three sections: `Character #1 - Only Episodes`, `Characters #1 & #2 - Shared Episodes` and `Character #2 - Only Episodes`.
- [x] Validation: no episodes are shown until both characters are selected, and the app tells you which one is missing.
- [x] Component-based code organized by feature (see [Project structure](#project-structure)).
- [x] Deployed on [Vercel](https://rick-and-morty-episode-matcher.vercel.app).
- [x] Unit and component tests (see [Testing](#testing)).

Extras:

- [x] Minimal API usage: at most four requests per render, all cached.
- [x] Responsive: from 375px to desktop, with the lists and the episode sections side by side when there is room.
- [x] Debounced search by name, one per list.
- [x] Status filter (All / Alive / Dead / Unknown), one per list.
- [x] Cross-locking: the character selected in one list appears disabled in the other, labeled `Selected in #X`.
- [x] Episode count in each section.
- [x] All state in the URL: the link can be shared, survives a refresh and the back button undoes the last action. The theme is the only exception.
- [x] Light and dark themes, or the system's by default. The choice is remembered in each browser, and the page loads with the right theme from the start.
- [x] Loading, empty and error states, with `Retry`. Each panel handles its own: if one list fails, the other one and the comparison keep working.
- [x] Accessibility: full keyboard navigation, visible focus, WCAG AA contrast checked with axe and animations that respect `prefers-reduced-motion`.
- [x] CI with GitHub Actions: formatting, lint, typecheck, tests with coverage and build on every PR.

## How the comparison works

The three sections are mutually exclusive sets, like a Venn diagram. With A and B as each character's episodes:

| Section                                | Set   | Episodes                  |
| -------------------------------------- | ----- | ------------------------- |
| `Character #1 - Only Episodes`         | A − B | #1 appears and #2 doesn't |
| `Characters #1 & #2 - Shared Episodes` | A ∩ B | Both appear               |
| `Character #2 - Only Episodes`         | B − A | #2 appears and #1 doesn't |

Each episode appears in exactly one column. If "Only #1" listed every episode of #1, shared episodes would be repeated and the word "only" would lose its meaning. For example, Rick and Morty share all of their episodes, so their "Only" columns are empty and show a dedicated message.

The comparison is limited to two characters on purpose: with N characters it has 2^N − 1 groups and no longer fits in three columns. Comparing N characters is on the roadmap.

Details in [ADR-001](docs/DECISIONS.md#adr-001--comparison-semantics) and [ADR-002](docs/DECISIONS.md#adr-002--comparing-more-than-two-characters).

## Technical decisions

| Decision                                                          | Why                                                                                                                                  | Discarded alternative                          |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------- |
| Server Components that read `searchParams` and make the requests  | Read-only, almost static data: the first load arrives with data and there's less JS on the client                                    | React Query on the client                      |
| All state in the URL, except the theme                            | Shareable links, refresh and back button with no extra code. The theme is a personal preference: a link must not impose it           | Local or global client state                   |
| Theme in a cookie, read by the server                             | The HTML arrives with the right theme: no flash and no inline script                                                                 | `localStorage` with an inline script           |
| Fetch only what's needed, several IDs per request                 | At most four requests per render, all cached                                                                                         | Fetch every episode and filter on the client   |
| Zod for the URL, the theme cookie and the API responses           | Runtime validation at every trust boundary; types come from the schemas                                                              | Manual validation with regexes and type guards |
| Errors as a typed result (`ok`, `not-found`, `error`)             | Each panel shows its own error and the rest of the page keeps working                                                                | Throwing and relying on `error.tsx`            |
| Classic `fetch` cache with a one-day `revalidate`                 | Enough for almost static data and a single page                                                                                      | Cache Components (`"use cache"`)               |
| Feature folders (`characters`, `episodes`, `theme`) and `shared/` | High cohesion: a new domain is a new folder                                                                                          | Folders by file type                           |
| Tailwind with colors as theme tokens                              | Inline responsive styles and visual consistency. Each token has its light and dark values, so components don't need `dark:` variants | CSS Modules                                    |
| Jest + React Testing Library, behavior tests                      | Official Next setup; querying by role validates accessibility along the way                                                          | Vitest and snapshot tests                      |

The full record, with the context and consequences of each decision, is in [`docs/DECISIONS.md`](docs/DECISIONS.md).

## Project structure

```
src/
  app/              layout, page, loading, error and api/theme
  features/
    characters/     api/, components/, lib/, schemas/
    episodes/       api/, components/, lib/, schemas/
    theme/          api/, components/, lib/
  shared/           components and utilities used by two or more features
  lib/              URL state: parsing, link building and hook
  config/           constants
docs/
  SPEC.md           specification and task list
  DECISIONS.md      technical decisions (ADRs)
  specs/            specs of later features, one folder per ticket
```

Tests live next to the file they test (`compareEpisodes.test.ts`).

## Testing

What is tested:

- The pure logic: the episode comparison, URL parsing and building, ID extraction and resolving each comparison mode. `compareEpisodes` and `parseSearchParams` were built with TDD.
- The HTTP layer and the API functions, with a mocked `fetch`: every response (200, 404, 5xx, timeout, invalid body) ends up in the expected state.
- The components, with React Testing Library: what the user sees and what happens when they interact, querying by role and label.

Why this way: the tests describe behavior, not implementation. With no snapshots and role-based queries, they don't break with internal refactors and they validate accessibility along the way.

What Jest doesn't test: the async Server Components (`page.tsx` and the panels). That's why they don't make decisions: they only fetch data and delegate to functions and components that are tested. E2E tests are on the roadmap.

Coverage:

```bash
npm run test:coverage   # report at coverage/lcov-report/index.html
```

CI runs the tests with coverage on every PR and every push to `main`.

## Process

The project was built with Spec-Driven Development, using Claude Code as an assistant:

- Before writing any code, everything was defined in [`docs/SPEC.md`](docs/SPEC.md): requirements, UI copy, contracts, a test plan and a task list. It is the source of truth: anything not defined there was decided and added to the SPEC before being implemented.
- [`CLAUDE.md`](CLAUDE.md) sets the rules for the agent and imports the [`AGENTS.md`](AGENTS.md) generated by Next 16, which requires reading the installed version's documentation before using its APIs.
- Each task was done separately: first a reviewed plan, then the implementation and a review before committing. The author made every commit.
- For the critical logic, tests were written before the implementation. You can see it in the history: [`7275972`](https://github.com/franfanton/rick-and-morty-episode-matcher/commit/7275972) (failing `compareEpisodes` tests) → [`1f89a6a`](https://github.com/franfanton/rick-and-morty-episode-matcher/commit/1f89a6a) (implementation), and [`d1af6fa`](https://github.com/franfanton/rick-and-morty-episode-matcher/commit/d1af6fa) → [`2c23402`](https://github.com/franfanton/rick-and-morty-episode-matcher/commit/2c23402) for `parseSearchParams`.
- One branch and one PR per block of work, with Conventional Commits and non-squash merges, to keep those commits.
- `main` is protected: merges only with green CI (formatting, lint, typecheck, tests with coverage and build). Vercel deploys from `main` and creates previews per PR.

## Roadmap

- Compare N characters.
- Species filter: the API doesn't expose the list of species, so a dropdown would require fetching every character.
- Security headers (CSP).
- Prefetch the next page of each list.
- E2E tests with Playwright for the main flow and cross-locking. Since the fetches run on the server, Playwright can't mock them: they would hit the real API, with stable data, in a separate CI job.

### Known limitations

- The public API is rate limited and responds with 429 after many requests in a row. The app shows it as an error state with `Retry` in the affected panel, and avatars that fail to load show the name's initial.

## Author

Francisco Fanton · [GitHub](https://github.com/franfanton) · [LinkedIn](https://www.linkedin.com/in/franciscofanton)
