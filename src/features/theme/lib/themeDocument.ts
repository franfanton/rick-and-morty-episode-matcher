import { THEME_COOKIE_NAME } from "@/config/constants";

import {
  THEME_COOKIE_ATTRIBUTES,
  type ThemePreference,
} from "./themePreference";

export function applyTheme(preference: ThemePreference) {
  if (preference === "system") {
    delete document.documentElement.dataset.theme;
  } else {
    document.documentElement.dataset.theme = preference;
  }
}

export function writeThemeCookie(preference: ThemePreference) {
  const { path, maxAge, sameSite } = THEME_COOKIE_ATTRIBUTES;
  const isSystem = preference === "system";
  const value = isSystem ? "" : preference;

  try {
    document.cookie = `${THEME_COOKIE_NAME}=${value}; Path=${path}; Max-Age=${isSystem ? 0 : maxAge}; SameSite=${sameSite}`;
  } catch {
    // Some browsers throw when cookies are blocked; the theme still works during the visit.
  }
}
