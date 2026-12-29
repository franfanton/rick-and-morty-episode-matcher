# CLAUDE.md

Guide for working on this repo with Claude Code.

@AGENTS.md

## Context

A Next.js app that compares the episodes of two Rick and Morty characters.

- Full spec and task list: `docs/SPEC.md` (source of truth).
- Technical decisions and their rationale: `docs/DECISIONS.md`.
- Specs of later features, one folder per ticket: `docs/specs/<ticket>/` with `requirements.md`, `design.md` and `tasks.md`.

Before each task, read the relevant SPEC section and, for a ticket, its spec. If something isn't defined there, ask before deciding.

## Next version

- The project uses Next.js 16.5.1. Before writing code that uses Next APIs (`fetch` caching, `searchParams`, `error.tsx`, `next/image`, configuration), read the relevant guide in `node_modules/next/dist/docs/`, as `AGENTS.md` says.
- If that documentation contradicts something in the SPEC, don't resolve it on your own: report what differs, and the SPEC gets updated before implementing.
- Cache Components is disabled. Don't enable it or use `"use cache"`.
- Don't upgrade Next or other dependencies, even if upgrade notices show up.

## How we work

- One task at a time (e.g. "T2.5"), from the SPEC or from a ticket's `tasks.md`. Don't move on to the next one unless asked.
- Start each task with a short plan: files to create or modify, and tests.
- No commits, pushes or merges. When the task is done, propose the commit message (Conventional Commits); Fran reviews and commits.
- In TDD tasks, the tests task ends with the tests failing. The implementation task doesn't modify those tests; if a test looks wrong, say so instead of changing it.
- When done, run `npm run lint`, `npm run typecheck` and `npm test`, and report the result.

## Commands

```bash
npm run dev            # development server
npm run build          # production build
npm run lint           # ESLint
npm run typecheck      # next typegen && tsc --noEmit
npm run format         # Prettier
npm run format:check   # Prettier (check only)
npm test               # Jest
npm run test:watch
npm run test:coverage
```

## Stack

Next.js (App Router) · React · strict TypeScript · Tailwind CSS · Zod · Jest + React Testing Library · npm.

Don't add dependencies without asking.

## Structure

```
src/
  app/          routes: layout, page, loading, error, api/theme
  features/     one domain per folder (characters, episodes, theme) with api/, components/, schemas/, lib/
  shared/       components and utilities used by two or more features
  lib/          URL state (searchParams.ts, useUrlState.ts)
  config/       constants
```

- Tests next to the file they test: `compareEpisodes.test.ts`.
- Components in PascalCase. Functions, hooks and utilities in camelCase.

## Code rules

- Readable code: self-explanatory names, small functions, one responsibility per component.
- No `any`. Types for external data are inferred from the Zod schemas (`z.infer`).
- No dead code or leftover `console.log`. `console.error` only in the HTTP layer.
- Comments: only for a "why" that isn't clear from reading the code, on a single line. Never comments that restate what the code does.
- `"use client"` only in interactive components. Everything else is a Server Component.
- App state lives in the URL. It is read with `parseSearchParams` and changed with `applyChange` / `useUrlState` / `buildHref`. No `useState` for state that belongs in the URL.
- The only exception is the theme (ADR-019, ADR-020): it lives in a cookie, read with `parseThemePreference` and changed with `useThemePreference`. Never in the URL.
- Requests: only through `fetchJson` and the `features/*/api` functions. Never a direct `fetch` in components. `saveThemePreference` is the only one that doesn't use `fetchJson`: it writes to our own route and reads no JSON.
- Recoverable errors arrive as `ApiResult` and are rendered with `ErrorState`. Don't throw for expected errors.
- Colors: only theme tokens (SPEC, section 14), each defined with its light and dark values. Never loose hex values in components.
- UI copy: in English and verbatim from the SPEC (section 13). Don't invent or change copy.

## Security

- Never `dangerouslySetInnerHTML`.
- URL values are always validated with `parseSearchParams` before use, and the theme cookie with `parseThemePreference`.
- API query params built with `URLSearchParams`. The base URL is the `API_BASE_URL` constant.

## Accessibility

- Interactive elements with semantic HTML: `<button>` for actions, `<a>`/`Link` for navigation.
- Selectable cards: `<button>` with `aria-pressed`.
- Status filter and theme control: `radiogroup`, with `SegmentedRadioGroup`.
- Visible focus on everything interactive.
- Status always shown with text, not just color.
- `id` attributes only when the HTML needs them (`htmlFor`, `aria-labelledby`) and always generated with `useId`, never hand-written.
- Images with `next/image` and a descriptive `alt`; `alt=""` if decorative (the same text is already next to it, as in `CharacterCard`).

## Tests

- Behavior tests, no snapshots.
- Queries in this order: `getByRole` → `getByLabelText` → `getByText`. `data-testid` only as a last resort.
- Interactions with `@testing-library/user-event`.
- Mocks with `jest.fn()` for `fetch` and `next/navigation`.
- Every logic function has its test.
