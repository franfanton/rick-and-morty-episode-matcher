# RM-001 · Light / dark theme: design

- Status: approved
- Requirements: `requirements.md`, in this same folder

## 1. Applying the theme

- `<html>` carries `data-theme="light"` or `data-theme="dark"`. With `System` the attribute is absent.
- `globals.css` maps it to `color-scheme`: `light dark` by default, `light` or `dark` with the attribute.
- Each color token is defined once, in `@theme`, as `light-dark(<light>, <dark>)`. Components keep their classes, and native scrollbars and inputs follow `color-scheme`.
- Browser support: Next targets Chrome and Firefox 111 and Safari 16.4, which lack `light-dark()`. The installed Lightning CSS compiles it to variables plus a media query for those targets. This was checked in isolation, not yet in a real build.

Discarded:

- Tailwind `dark:` variants: they touch every component.
- Two token blocks: the dark values would be duplicated for the media query and the attribute.

## 2. Persistence and flash-free load

### Reading

| Option                                       | Pros                                                                                                                                   | Cons                                                                                                                                     |
| -------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| **A. Cookie read by the server (chosen)**    | Correct HTML from the first byte, including the marked option. No inline script or hydration mismatch. A saved choice works without JS | The layout becomes dynamic. No native cross-tab event                                                                                    |
| B. `localStorage` + inline script            | Pages can stay static. Native `storage` event                                                                                          | Needs `dangerouslySetInnerHTML` (forbidden) and `suppressHydrationWarning`. The marked option also needs correcting. Complicates the CSP |
| C. `localStorage` + external blocking script | No inline script                                                                                                                       | An extra render-blocking request, untyped code outside the bundle, and the hydration problems of B                                       |
| D. `localStorage` + `useEffect`              | The simplest                                                                                                                           | Visible flash: fails AC-2.5                                                                                                              |

A's main cost barely applies: the only page already renders per request because it reads `searchParams`. Only the 404 stops being static.

The root layout reads the cookie with `await cookies()` and validates it with Zod, like the URL.

### Writing

Each choice is written twice:

1. **`document.cookie`, immediately.** A reload right after choosing is always correct.
2. **`PUT /api/theme`, in the background.** The Route Handler sets the same cookie from the server, with a one-year `Max-Age`.

Why both: WebKit caps cookies created with `document.cookie` at 7 days, and says that [only those are affected](https://webkit.org/blog/8613/intelligent-tracking-prevention-2-1/). The server's cookie makes AC-3.1 hold in Safari.

Unconfirmed: WebKit's pages don't mention `fetch()`. That a `Set-Cookie` in its response counts as set by the server, also when it replaces a cookie created in JavaScript, is an inference. It is in the browser checklist (§8).

The cookie:

- Name `theme`, value `light` or `dark`. `System` deletes it, in both writes.
- `Path=/; Max-Age=31536000; SameSite=Lax`, identical in both writes so they replace the same cookie.
- `Lax` and not `Strict`: with `Strict`, opening a shared link from another site wouldn't send it, and the wrong theme would show.
- Not `HttpOnly`: `document.cookie` couldn't replace it.
- Not `Secure`: it isn't sensitive, and it keeps both writes identical on `http://localhost`.

The request:

- Body `{ "preference": "light" | "dark" | "system" }`, validated with Zod. Responds 204, or 400 if invalid.
- Sent with `keepalive`, so it can finish if the page closes.
- One at a time. If the preference changes while one is in flight, only the latest is sent next.
- If a response arrives after a newer choice, `document.cookie` is written again with the latest one before sending the next request: the old response has just replaced it.
- If it fails, it is ignored: the browser's cookie is already there.

Discarded: a Server Action. After setting a cookie it can return the updated UI, a re-render this feature doesn't need.

## 3. System preference

- **Initial value and live changes:** pure CSS, through `color-scheme: light dark`. There is no `matchMedia`, so `System` can't get out of sync.
- **Explicit choice:** the attribute fixes `color-scheme`, so system changes have no effect (AC-2.6).
- **Without JavaScript:** the same CSS applies. The control is visible but does nothing (AC-2.4).

## 4. Tabs and save failures

- The current preference lives in React state, initialized from the server. This keeps the control working when cookies are blocked (AC-3.3).
- `ThemeToggle` posts each choice to a `BroadcastChannel("theme")`. The other tabs validate it and update `<html>` and the marked option, without saving again.
- Writing `document.cookie` is wrapped in `try/catch`. No failure shows a message or a log.
- With cookies blocked, the `PUT` succeeds but the browser discards the cookie. The next load has none, so it is `System`.
- An invalid cookie or message counts as `system` (AC-3.6).

## 5. Light palette

| Token            | Light     | Dark             | Note                                       |
| ---------------- | --------- | ---------------- | ------------------------------------------ |
| `background`     | `#eef4f7` | `#0b1020`        |                                            |
| `surface`        | `#ffffff` | `#151b2e`        |                                            |
| `border`         | `#cbd5e0` | `#26304a`        | Containers, dividers and skeletons         |
| `control`        | `#768499` | `#26304a`        | New. Borders of cards, inputs and controls |
| `control-hover`  | `#2f6f0c` | `#88e23b` at 60% | New. Card border on hover                  |
| `header`         | `#c9e2f2` | `#043c6e`        |                                            |
| `primary`        | `#2f6f0c` | `#88e23b`        |                                            |
| `glow`           | `#88e23b` | `#88e23b`        | New. Decorative only                       |
| `accent-rick`    | `#135e70` | `#a6cccc`        |                                            |
| `accent-morty`   | `#7a6200` | `#ebe480`        |                                            |
| `text`           | `#0f1a2e` | `#e6f1f5`        |                                            |
| `text-muted`     | `#465469` | `#9aa7bd`        |                                            |
| `status-alive`   | `#15803d` | `#4ade80`        |                                            |
| `status-dead`    | `#c81e1e` | `#f87171`        |                                            |
| `status-unknown` | `#64708a` | `#9ca3af`        |                                            |

The new tokens reproduce today's colors in dark. `control` exists because one border token can't be both 3:1 on controls and soft on skeletons.

Light theme text (minimum 4.5:1):

| Pair                                                | Ratio                 |
| --------------------------------------------------- | --------------------- |
| `text` on `background` / `surface` / `header`       | 15.67 / 17.39 / 12.96 |
| `text-muted` on `background` / `surface`            | 6.92 / 7.69           |
| `background` on `primary` (buttons, checked option) | 5.56                  |
| `background` on `accent-morty` (`Selected in #X`)   | 5.29                  |
| `primary` on `surface` (`Clear filters`)            | 6.18                  |
| `accent-rick` on `background` (title)               | 6.61                  |

Light theme graphics (minimum 3:1):

| Pair                                                     | Ratio              |
| -------------------------------------------------------- | ------------------ |
| `control` on `background` / `surface`                    | 3.42 / 3.80        |
| `primary` on `background` / `surface` (focus, selection) | 5.56 / 6.18        |
| `accent-rick` on `background` / `header`                 | 6.61 / 5.46        |
| `accent-morty` on `background` / `header`                | 5.29 / 4.38        |
| `primary` on `header` (shared accent)                    | 4.60               |
| Alive / Dead / unknown dot on `surface`                  | 5.02 / 5.74 / 4.97 |

- **New control in dark:** unchecked text 7.03, checked text 11.71, checked fill and focus on `surface` 10.58.
- **`border`** is 1.34 on `background`: it never delimits a control.
- **Locked cards:** their secondary text is 2.91 in light because of the 60% opacity. Disabled controls are exempt (NFR-1).

## 6. Space decoration in light

- **Stars and shooting stars:** same positions, sizes and timing. Their tokens change, so they become dark specks and strokes on a pale sky.
- **Title glow and portal:** they use `glow` instead of `primary`, which would be a dark smudge in light.

| Worst case behind text, in light                | Ratio        |
| ----------------------------------------------- | ------------ |
| `text` / `text-muted` over a faint star         | 11.52 / 5.09 |
| Title over the glow center                      | 5.97         |
| Title over its text shadow plus `header`        | 4.96         |
| Subtitle over the glow center                   | 14.16        |
| `text` / `Clear filters` over the portal center | 14.17 / 5.03 |

The glow is subtle in light (1.11:1 against the page), so it needs a visual review.

## 7. Components

New, in `src/features/theme/`:

| File                         | Responsibility                                                                         |
| ---------------------------- | -------------------------------------------------------------------------------------- |
| `lib/themePreference.ts`     | Zod schema, `parseThemePreference` and the cookie's attributes                         |
| `lib/themeDocument.ts`       | Sets or removes `data-theme`; writes `document.cookie` safely                          |
| `lib/themeSaveQueue.ts`      | One request at a time, the latest wins, and rewrites the cookie after a stale response |
| `lib/useThemePreference.ts`  | State, saving and `BroadcastChannel`                                                   |
| `api/saveThemePreference.ts` | The `PUT`, with `keepalive`; never throws                                              |
| `components/ThemeToggle.tsx` | Client component with the three options                                                |

New, elsewhere:

- `src/app/api/theme/route.ts`: the `PUT` Route Handler.
- `src/shared/components/SegmentedRadioGroup.tsx`: the `radiogroup` markup, roving tabindex and arrow keys extracted from `StatusFilter`, now that two features use them.

Modified:

- `StatusFilter`: uses `SegmentedRadioGroup`. Its tests don't change and protect the refactor.
- `layout.tsx`: async; reads the cookie, sets `data-theme` and passes the preference to `SiteHeader`.
- `SiteHeader`: places the control after the title in the DOM; beside it when it fits, below it otherwise. Its opaque `surface` background keeps stars from behind the text.
- `globals.css`: tokens, `color-scheme` and the rule that applies the theme to Next's 404 page.
- `PortalBackground` and `SiteHeader`: `primary` → `glow` in the decoration.
- `CharacterCard`, `CharacterSearch`, `Pagination`, `ClearSelectionButton` and `SegmentedRadioGroup`: `control` for their borders.
- `CharacterCard`: also `control-hover`, and `motion-safe:transition-colors`, so switching isn't animated with reduced motion (NFR-5).
- `config/constants.ts`: the cookie's name and duration.

The header is outside `loading.tsx` and `error.tsx`, so the control stays mounted in both (AC-1.4).

`saveThemePreference` doesn't use `fetchJson`, which is for reading JSON from the external API with a cache. It lives in `api/`, like every request.

## 8. Test plan

| Test                                                                                                                                     | Covers                                    |
| ---------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| `themePreference` (TDD): valid, missing, invalid and uppercase values                                                                    | AC-2.1, AC-3.6                            |
| `themeDocument`: sets and removes the attribute; cookie attributes; `system` deletes; a throwing write doesn't propagate                 | AC-1.2, AC-2.3, AC-3.1, AC-3.3, AC-3.6    |
| `themeSaveQueue` (TDD): one at a time; skips intermediate choices; rewrites the cookie after a stale response; continues after a failure | AC-3.1, AC-3.6                            |
| `saveThemePreference`: method, body and `keepalive`; a network error or 5xx doesn't throw                                                | AC-3.6                                    |
| `route`: sets the cookie with its attributes; `system` deletes it; an invalid body returns 400 and no cookie                             | AC-3.1, AC-3.6                            |
| `ThemeToggle`: name, order, checked option, click, no router calls, blocked cookie, message from another tab, invalid message            | AC-1.1 to AC-1.3, AC-3.2 to AC-3.4, NFR-4 |
| `SegmentedRadioGroup`: Tab stop, arrows and wrapping                                                                                     | AC-1.5                                    |
| `StatusFilter`, unchanged                                                                                                                | No regression                             |
| Palette contrast: reads the tokens from `globals.css` and checks the pairs in §5 and §6                                                  | NFR-1 to NFR-3, AC-4.6                    |

jsdom has no `BroadcastChannel`, so the tests use a small fake.

Jest can't test CSS or the async layout. This browser checklist runs on a production build:

- Both system themes with each preference, including a live system change: AC-2.1, AC-2.2, AC-2.6.
- First paint with a throttled network, on a first visit and with a saved choice: AC-2.5, NFR-9.
- Reload right after choosing, with a slow `PUT` and with a failing one: AC-3.1, AC-3.6.
- JavaScript disabled: AC-2.4.
- Two real tabs, a browser restart and cookies blocked: AC-3.1 to AC-3.3.
- **Safari, on the deployed site:** after choosing, the cookie's expiry in Web Inspector is about a year, not 7 days; and the choice is still there after more than 7 days without visiting. It confirms the inference in §2 (AC-3.1).
- Switching with a selection, a half-typed search and scroll; a shared link opened from another site: AC-3.4, AC-3.5, NFR-8.
- Loading, error, empty and 404 screens: AC-1.4, AC-1.6.
- Before and after screenshots in dark, and the look in light: AC-4.1 to AC-4.5.
- 375px, 768px and 1280px, and reduced motion: NFR-5, NFR-6.

NFR-7 is checked in the `package.json` diff.

## 9. Impact on documents

ADRs are immutable. The affected ones only get a status line; their content doesn't change.

| ADR                                                         | Change                                                                                                 |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| **ADR-019 (new)** · Light and dark theme, system by default | Partially supersedes ADR-015 (single dark theme, discarded toggle). Documents the exception to ADR-006 |
| **ADR-020 (new)** · Theme preference persistence            | §2 of this design, and the cookie as a validated input                                                 |
| **ADR-015**                                                 | `**Status.** Partially superseded by ADR-019.`                                                         |
| **ADR-006**                                                 | `**Status.** Accepted, with an exception for the theme: see ADR-019.`                                  |

The introduction of `DECISIONS.md` will say that an ADR without a status is accepted, and its index gets the two new entries.

- `SPEC.md`: §2, §4, §6, §8, §11 to §16 and §18.
- `CLAUDE.md`: the exceptions to "state in the URL" and to `fetchJson`, and the `theme` feature.
- `README.md`: features, decisions and roadmap.

## 10. Risks

| Risk                                                                                              | Mitigation                                                                                |
| ------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Safari applies the 7-day cap to the server's cookie too                                           | Safari check in §8. If it does, the choice still lasts 7 days: revisit AC-3.1 and ADR-020 |
| The `PUT` fails in Safari                                                                         | That choice lasts 7 days. Accepted                                                        |
| Two quick choices and a reload before the first `PUT` ends: its late response saves the first one | Needs all three within one request's time. Accepted                                       |
| Turbopack compiles `light-dark()` differently from the isolated check                             | First implementation task: build and inspect the CSS. Fallback: two token blocks          |
| The theme changes while a `Retry` is in flight, and its response carries the old value            | Very narrow window. Test it in the browser                                                |
| A tab restored from the back/forward cache missed a message                                       | It catches up on reload. Accepted                                                         |
| The control makes the header taller on narrow screens                                             | Check the three widths                                                                    |
| Extracting `SegmentedRadioGroup` breaks the filter                                                | A separate commit, with its tests unchanged                                               |
| Light accents look too muted                                                                      | Visual review before closing. The contrast test limits any adjustment                     |
