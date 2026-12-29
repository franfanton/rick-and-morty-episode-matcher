import { z } from "zod";

export const themePreferenceSchema = z.enum(["light", "dark", "system"]);
export type ThemePreference = z.infer<typeof themePreferenceSchema>;

export function parseThemePreference(value: unknown): ThemePreference {
  throw new Error("Not implemented");
}
