# RM-001 · Light / dark theme: requirements

- Status: approved
- Phase: requirements only. Design and tasks come later, in this same folder.
- Related: `docs/SPEC.md` (§2, §8, §13, §14), `docs/DECISIONS.md` (ADR-006, ADR-014, ADR-015)

## 1. Problem and goal

**Problem.** The app only has a dark theme. People who set their system to light, or who read better on a light background, can't change it.

**Goal.** Offer a light theme next to the current dark one. The app follows the system preference by default, and the user can override it with a choice that is remembered in their browser.

## 2. Definitions

- **Preference**: what the user picks: `Light`, `Dark` or `System`.
- **Active theme**: what is shown: light or dark. With `System`, it is the operating system's.

## 3. User stories and acceptance criteria

### US-1 · Choose the theme

As a user, I want to choose between light, dark and system, so I can read the page comfortably.

- **AC-1.1** The header shows a control with three always-visible options, in this order: `Light`, `Dark`, `System`. The current preference is marked.
- **AC-1.2** Picking an option applies it to the whole page immediately, without a reload.
- **AC-1.3** With `System`, the marked option is `System`, not the theme it resolves to.
- **AC-1.4** The control is also visible and usable during the page's loading and error states.
- **AC-1.5** The control works with the keyboard like the status filter: one Tab stop, and the arrow keys move to an option and select it, wrapping around.

Must not happen:

- **AC-1.6** No part of the page (cards, skeletons, empty and error states, episode sections, the 404 page, native scrollbars) stays in the previous theme.

### US-2 · Follow the system by default

As a first-time visitor, I want the app to match my system, so I don't have to configure anything.

- **AC-2.1** With no saved choice, the preference is `System`: a light system shows the light theme and a dark system shows the dark one.
- **AC-2.2** With `System`, if the operating system changes theme while the page is open, the page follows it without a reload.
- **AC-2.3** Picking `System` after `Light` or `Dark` makes the page follow the system again.
- **AC-2.4** Without JavaScript, the page follows the system theme. The control may not work.

Must not happen:

- **AC-2.5** The wrong theme is never visible while the page loads, not even briefly, on a first visit or with a saved choice.
- **AC-2.6** With `Light` or `Dark` chosen, a system theme change doesn't alter the page.

### US-3 · Remember my choice

As a returning user, I want the app to remember my theme, so I don't have to pick it every time.

- **AC-3.1** The preference survives a reload and closing and reopening the browser.
- **AC-3.2** Changing the preference in one tab updates the app's other open tabs in that browser without a reload, including the marked option.
- **AC-3.3** If the browser doesn't allow saving, the control still works during the visit, and the next load goes back to `System`.

Must not happen:

- **AC-3.4** Changing the theme doesn't alter the URL, add history entries, or lose the selection, page, filters, text being typed, scroll position or focus.
- **AC-3.5** A shared link never carries or imposes a theme: whoever opens it sees their own.
- **AC-3.6** A failure to save, or an invalid saved value, never shows an error or breaks the page. An invalid value counts as `System`.

### US-4 · A light theme that still feels like the app

As a user of the light theme, I want it to keep the show's look, so it feels like the same app.

- **AC-4.1** The page and the header both have a light background.
- **AC-4.2** The space decoration (stars, shooting stars, title glow and portal) is present and adapted, so it is visible on a light background.
- **AC-4.3** Character #1, Character #2 and shared episodes keep distinguishable accents, in the same color families as today (light blue, yellow and green).
- **AC-4.4** Switching themes doesn't move or resize any element.

Must not happen:

- **AC-4.5** The dark theme doesn't change: same colors and decoration as today. The only visible differences are the new control and the 404 page's background, which changes from Next's black to the theme's.
- **AC-4.6** Decoration never makes text harder to read: the contrast in NFR-1 holds with a star or glow right behind the text.

## 4. UI copy (verbatim)

- Options: `Light`, `Dark`, `System`
- Accessible name of the group: `Theme`

## 5. Non-functional requirements

Accessibility:

- **NFR-1** Light theme text has at least 4.5:1 contrast (WCAG 2.2 AA), including secondary text and text on `primary`. Disabled controls are exempt, as in WCAG.
- **NFR-2** In the light theme, focus indicators, control boundaries, status dots and any other graphic needed to understand the page have at least 3:1 against adjacent colors. Disabled controls are exempt, as in WCAG.
- **NFR-3** The new control meets NFR-1 in both themes, and its marked option and focus are distinguishable at 3:1 in both.
- **NFR-4** Screen readers announce the group's name, each option and which one is checked. The marked option isn't conveyed by color alone to assistive technology.
- **NFR-5** With `prefers-reduced-motion`, neither theme has decorative animations, and switching themes isn't animated.
- **NFR-6** At 375px, 768px and 1280px the control fits in the header without horizontal scroll and without covering the title or subtitle.

Performance:

- **NFR-7** No new dependencies.
- **NFR-8** Switching themes makes no requests to the Rick and Morty API and doesn't show loading states.
- **NFR-9** The theme adds no layout shift on load, and the first load still arrives with data from the server.

## 6. Out of scope

- Redesigning the dark theme or fixing its existing contrast.
- Syncing the preference across devices or browsers (there are no accounts or backend).
- More themes, high contrast, or user-defined colors.
- Adapting the favicon or updating the README screenshots.
- A specific theme for printing.
- Matching the mobile browser bar's color to the active theme.

## 7. Impact on existing documents

To update in the design phase, before implementing:

- The theme is an explicit exception to "all state in the URL" (SPEC §2 and §8, ADR-006, `CLAUDE.md`), because of AC-3.5.
- SPEC §14 and ADR-015 define a single dark theme.
- SPEC §2 and the README roadmap list the theme as pending.

ADRs are immutable: these changes go in new ADRs, and the affected ones only get a status note. See `design.md` §9.
