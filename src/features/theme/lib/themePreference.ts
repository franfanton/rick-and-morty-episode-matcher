import { z } from "zod";

import { THEME_COOKIE_MAX_AGE_SECONDS } from "@/config/constants";

export const themePreferenceSchema = z.enum(["light", "dark", "system"]);
export type ThemePreference = z.infer<typeof themePreferenceSchema>;

// Used by both writes (browser and server), so the second one replaces the first.
export const THEME_COOKIE_ATTRIBUTES = {
  path: "/",
  maxAge: THEME_COOKIE_MAX_AGE_SECONDS,
  sameSite: "lax",
} as const;

const storedPreferenceSchema = themePreferenceSchema.catch("system");

export function parseThemePreference(value: unknown): ThemePreference {
  return storedPreferenceSchema.parse(value);
}
