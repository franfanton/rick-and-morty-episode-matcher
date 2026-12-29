# RM-001 · Light / dark theme: tasks

- Requirements: [requirements.md](requirements.md)
- Design: [design.md](design.md)

Task numbers are local to this ticket. One task = one commit, except T3.7 and T3.8, which only have one if there is something to record or fix.

## Definition of done

The same as `docs/SPEC.md` §18, for every task. In the TDD test tasks (T2.1 and T2.3), only the new tests fail.

"Verify" lists what each task needs on top of that.

## Pull requests

| PR                             | Tasks        | Visible change             |
| ------------------------------ | ------------ | -------------------------- |
| 1 · `feat/RM-001-theme-toggle` | T1.1 to T1.4 | None                       |
| 2 · `feat/RM-001-theme-logic`  | T2.1 to T2.8 | None                       |
| 3 · `feat/RM-001-theme-ui`     | T3.1 to T3.7 | The whole feature, at once |

Why three:

- **PR 1 settles the decisions.** The ADRs are merged together with the proof that `light-dark()` works. If it fails, they are corrected before being accepted.
- **PR 2 is logic with tests.** It is reviewed without looking at colors, and it isolates the `StatusFilter` refactor.
- **PR 3 turns the feature on.** Until T3.4 the app stays dark for everyone, so `main` can be deployed after any PR.

A single PR would mix documents, a refactor, logic and visual changes in one review.

## PR 1 · `feat/RM-001-theme-toggle`

The current branch, which already has the requirements and the design.

### T1.1 · ADRs

- Write ADR-019 (light and dark theme, system by default) and ADR-020 (theme preference persistence), as in design §9.
- Add the status line to ADR-006 and ADR-015, without touching their content.
- In the introduction, say that an ADR without a status is accepted. Add both ADRs to the index.
- Files: `docs/DECISIONS.md`.
- Covers: the decisions behind AC-2.1, AC-3.1 and AC-3.5.
- Verify: in the diff, ADR-006 and ADR-015 only gain their status line; the index links work.
- Commit: `docs: add theme ADRs and update superseded status (RM-001)`

### T1.2 · SPEC

- Update §2, §4, §6, §8, §11 to §16 and §18 with the approved design. §18 links to this file instead of copying the tasks.
- §13 gets the copy verbatim: `Light`, `Dark`, `System` and the group's name, `Theme`.
- Files: `docs/SPEC.md`.
- Covers: AC-1.1 (copy) and the contracts of every other task.
- Verify: tokens, copy and file names match `design.md`; no section still says there is a single dark theme.
- Commit: `docs: add light and dark theme to the spec (RM-001)`

### T1.3 · CLAUDE.md

- Add the exceptions to "state in the URL" and to `fetchJson`, and the `theme` feature to the structure.
- Say that ticket specs live in `docs/specs/`.
- Files: `CLAUDE.md`.
- Covers: no criterion; it keeps the working rules consistent with ADR-019 and ADR-020.
- Verify: no rule contradicts the design.
- Commit: `docs: update agent guidelines for the theme (RM-001)`

### T1.4 · `light-dark()` in a real build

**Stop point: if any check fails, stop and report it to Fran. Don't apply the fallback or go on to PR 2.**

- Before changing anything, take dark screenshots of a production build at 375px, 768px and 1280px: selection, empty, error and 404. They are the baseline for AC-4.5 and aren't committed.
- Define the 12 current tokens as `light-dark(<light>, <dark>)`, with the palette in design §5.
- Add the `color-scheme` rules for `data-theme="light"` and `data-theme="dark"`. The default stays `dark` until T3.4.
- Files: `src/app/globals.css`.
- Covers: the base of AC-1.6, AC-2.1, AC-2.2, AC-2.6 and AC-4.5.
- Verify, with `npm run build` and `npm start`:
  - The generated CSS has both values of each token, natively or compiled to variables.
  - Without the attribute, the page is identical to the baseline.
  - Setting `data-theme="light"` by hand switches solid colors, colors with opacity (`primary/60`) and gradients.
  - With the default changed locally to `light dark`, and not committed, the page follows an emulated system theme, also live, and an explicit attribute wins over it.
  - The same switch works with `npm run dev`.
- Commit: `feat: define color tokens for both themes (RM-001)`

## PR 2 · `feat/RM-001-theme-logic`

Nothing uses these modules until PR 3, except `SegmentedRadioGroup`.

### T2.1 · `themePreference` tests (red)

- Cases: `light`, `dark` and `system`; missing; invalid; uppercase; empty.
- Create the function with its signature and an empty implementation so it compiles.
- Files: `src/features/theme/lib/themePreference.ts`, `themePreference.test.ts`.
- Covers: AC-2.1, AC-3.6.
- Verify: lint and typecheck green; only the new tests fail.
- Commit: `test: add theme preference tests (RM-001)`

### T2.2 · `themePreference` implementation (green)

- Zod schema, `parseThemePreference` and the cookie's attributes. The cookie's name and duration go in the constants.
- Files: `src/features/theme/lib/themePreference.ts`, `src/config/constants.ts`.
- Covers: AC-2.1, AC-3.6.
- Verify: the T2.1 tests pass unchanged.
- Commit: `feat: parse the theme preference (RM-001)`

### T2.3 · `themeSaveQueue` tests (red)

- Cases: a single choice is sent; two are never in flight at once; intermediate choices are skipped; a response older than the latest choice rewrites the cookie before the next request; an up-to-date response doesn't rewrite it; it continues after a failure.
- The queue receives the request and the cookie writer as parameters, so the tests use `jest.fn()`.
- Files: `src/features/theme/lib/themeSaveQueue.ts` (signature only), `themeSaveQueue.test.ts`.
- Covers: AC-3.1, AC-3.6.
- Verify: lint and typecheck green; only the new tests fail.
- Commit: `test: add theme save queue tests (RM-001)`

### T2.4 · `themeSaveQueue` implementation (green)

- Files: `src/features/theme/lib/themeSaveQueue.ts`.
- Covers: AC-3.1, AC-3.6.
- Verify: the T2.3 tests pass unchanged.
- Commit: `feat: save theme changes one at a time (RM-001)`

### T2.5 · Extract `SegmentedRadioGroup`

- Move the `radiogroup` markup, roving tabindex and arrow keys out of `StatusFilter`, which keeps its options and its navigation.
- Files: `src/shared/components/SegmentedRadioGroup.tsx`, `SegmentedRadioGroup.test.tsx`, `src/features/characters/components/StatusFilter.tsx`.
- Covers: AC-1.5, NFR-4.
- Verify: `StatusFilter.test.tsx` passes and isn't in the diff; the filter looks and works the same in the browser.
- Commit: `refactor: extract SegmentedRadioGroup from StatusFilter (RM-001)`

### T2.6 · `themeDocument`

- Set or remove `data-theme`; write or delete `document.cookie` without throwing.
- Files: `src/features/theme/lib/themeDocument.ts`, `themeDocument.test.ts`.
- Covers: AC-1.2, AC-2.3, AC-3.1, AC-3.3, AC-3.6.
- Verify: tests for both themes, `system`, the cookie's attributes and a write that throws.
- Commit: `feat: apply the theme and store it in the browser (RM-001)`

### T2.7 · `PUT /api/theme`

- Read the Route Handler and `cookies` guides in `node_modules/next/dist/docs/` first.
- Validate the body, set or delete the cookie, and respond 204, or 400 if the body is invalid or isn't JSON.
- Files: `src/app/api/theme/route.ts`, `route.test.ts`.
- Covers: AC-3.1, AC-3.6.
- Verify: the tests run in Jest's `node` environment; with `curl`, the `Set-Cookie` attributes match the ones in T2.6.
- Commit: `feat: add theme route handler (RM-001)`

### T2.8 · `saveThemePreference`

- The `PUT`, with `keepalive`. It never throws.
- Files: `src/features/theme/api/saveThemePreference.ts`, `saveThemePreference.test.ts`.
- Covers: AC-3.6, NFR-8.
- Verify: tests for the method, URL, body and `keepalive`, and for a network error and a 500.
- Commit: `feat: add theme save request (RM-001)`

## PR 3 · `feat/RM-001-theme-ui`

### T3.1 · Control borders and glow

- Add the `control`, `control-hover` and `glow` tokens and use them as in design §7.
- `CharacterCard`: `motion-safe:transition-colors`.
- Files: `src/app/globals.css`, `src/app/SiteHeader.tsx`, `PortalBackground`, `Pagination` and `SegmentedRadioGroup` in `src/shared/components/`, `CharacterCard`, `CharacterSearch` and `ClearSelectionButton` in `src/features/characters/components/`.
- Covers: AC-4.2, AC-4.5, NFR-2, NFR-5.
- Verify: dark is identical to the baseline from T1.4; with `data-theme="light"` by hand, controls have a visible border and the glow is green.
- Commit: `feat: add control and glow color tokens (RM-001)`

### T3.2 · Palette contrast test

- Read the tokens from `globals.css` and check the pairs in design §5 and §6 against 4.5:1 or 3:1, including the new control's pairs in dark.
- Files: `src/app/themeContrast.test.ts`, `src/shared/testing/contrastRatio.ts`.
- Covers: NFR-1, NFR-2, NFR-3, AC-4.6.
- Verify: black on white gives 21; changing a token to a low-contrast value makes the test fail.
- Commit: `test: check the contrast of the theme palette (RM-001)`

### T3.3 · `ThemeToggle`

- `useThemePreference` (state, saving and `BroadcastChannel`) and the control with its three options.
- Files: `src/features/theme/lib/useThemePreference.ts`, `src/features/theme/components/ThemeToggle.tsx`, `ThemeToggle.test.tsx`, `src/shared/testing/fakeBroadcastChannel.ts`.
- Covers: AC-1.1, AC-1.2, AC-1.3, AC-1.5, AC-2.3, AC-3.2, AC-3.3, AC-3.4, AC-3.6, NFR-4.
- Verify: the `ThemeToggle` cases in design §8. The hook is tested through the component.
- Commit: `feat: add theme toggle (RM-001)`

### T3.4 · Turn the theme on

- `layout.tsx` reads the cookie, sets `data-theme` and passes the preference to `SiteHeader`, which places the control.
- The default `color-scheme` becomes `light dark`.
- Files: `src/app/layout.tsx`, `src/app/SiteHeader.tsx`, `src/app/globals.css`.
- Covers: AC-1.4, AC-1.6, AC-2.1, AC-2.2, AC-2.4, AC-2.5, AC-2.6, AC-3.1, AC-3.5, AC-4.1, AC-4.3, AC-4.4, NFR-6, NFR-9.
- Verify, on a production build: a first visit follows the system; a saved choice is in the server's HTML (`curl` with the cookie); the control fits at 375px, 768px and 1280px.
- Commit: `feat: apply the saved or system theme (RM-001)`

### T3.5 · 404 page

- Override the background, text and divider colors that Next's 404 takes from the system.
- Files: `src/app/globals.css`.
- Covers: AC-1.6, AC-4.5.
- Verify: open a nonexistent route with each preference and with the opposite system theme.
- Commit: `fix: apply the theme to the 404 page (RM-001)`

### T3.6 · README

- Add the theme to the features, technical decisions and project structure. Mention the exception next to "All state in the URL".
- Remove it from the roadmap. The screenshots don't change (requirements §6).
- Files: `README.md`.
- Covers: no criterion; it documents the feature.
- Verify: every statement matches the code; the links work.
- Commit: `docs: add light and dark theme to the readme (RM-001)`

### T3.7 · Browser checklist

- Go through the whole checklist in design §8 on a production build, and compare dark with the baseline from T1.4.
- Review the light glow and accents with Fran.
- Check that `package.json` has no changes in the three PRs.
- On the Vercel preview, in Safari: the cookie expires in about a year after choosing (Fran).
- Files: this one, with the result of each item. Each problem found is fixed in its own `fix:` commit.
- Covers: every AC, and NFR-1 to NFR-9.
- Verify: every item has a result; anything that couldn't be checked is stated.
- Commit: `docs: record theme browser checks (RM-001)`

Results, on a production build with Chromium 159:

| Check                                                              | Result                                                                                                                                                                                                                              |
| ------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Both system themes with each preference, with a live system change | Pass. `Light` and `Dark` ignore the change; `System` follows it                                                                                                                                                                     |
| First paint on a slow network, first visit and saved choice        | Pass. The first painted content already has the right theme. Until the CSS arrives, the browser shows its own blank page                                                                                                            |
| Reload on a slow network with the opposite system theme            | Pass. Every captured frame has the chosen theme                                                                                                                                                                                     |
| Reload right after choosing, with a slow and with a failing `PUT`  | Pass. No error is shown                                                                                                                                                                                                             |
| Several quick choices with a slow `PUT`                            | **Failed, fixed.** Only the first choice was saved, and a reload brought it back. Next's minifier compiled the comparison in `themeSaveQueue` into one that never matched. Jest doesn't see it, because it runs the unminified code |
| JavaScript disabled                                                | Pass. The page follows the system                                                                                                                                                                                                   |
| Two tabs                                                           | Pass. The other tab follows the choice and doesn't save it again                                                                                                                                                                    |
| Browser restart                                                    | Pass, in Chrome with its own profile                                                                                                                                                                                                |
| Cookies blocked                                                    | Pass, in Chrome with its own profile. The control works and the next load goes back to `System`                                                                                                                                     |
| Switching with a selection, a half-typed search and scroll         | Pass. Text, scroll, URL and history stay the same; the only request is the `PUT`                                                                                                                                                    |
| Link opened from another site                                      | Pass. Each visitor sees their own theme                                                                                                                                                                                             |
| Loading, error, empty and 404 screens                              | Pass                                                                                                                                                                                                                                |
| Dark compared with the T1.4 baseline, hiding the new control       | Pass. Identical, except for the 404 page's colors. Some captures differ by up to 2 color levels in the blurred portal and match when repeated                                                                                       |
| Light and dark layout at 375px, 768px and 1280px                   | Pass. Every element has the same position and size, with no horizontal scroll                                                                                                                                                       |
| Reduced motion                                                     | Pass. No animations, and switching isn't animated                                                                                                                                                                                   |
| Layout shift on load                                               | Pass. 0.0004                                                                                                                                                                                                                        |
| axe, both themes                                                   | No violations on the main page. The 404 page has two about landmarks, which come from Next's page and not from the theme. axe can't measure text over gradients; `themeContrast.test.ts` covers it                                  |
| `package.json` in the three PRs                                    | Pass. No changes                                                                                                                                                                                                                    |
| Light glow and accents reviewed with Fran                          | Pending                                                                                                                                                                                                                             |
| Safari on the Vercel preview: the cookie expires in about a year   | Pending (Fran)                                                                                                                                                                                                                      |

Not checked: Firefox.

### T3.8 · Safari after 7 days (after merging, Fran)

- Choose a theme in Safari on the deployed site, don't visit it for more than 7 days, and open it again.
- Files: this one, with the result.
- Covers: AC-3.1.
- Verify: the choice is still there. If it isn't, revisit AC-3.1 and write a new ADR for ADR-020.
- Commit: `docs: record the Safari cookie check (RM-001)`
