import type { ThemePreference } from "./themePreference";

type ThemeSaveQueueOptions = {
  save: (preference: ThemePreference) => Promise<void>;
  writeCookie: (preference: ThemePreference) => void;
};

export function createThemeSaveQueue({
  save,
  writeCookie,
}: ThemeSaveQueueOptions): (preference: ThemePreference) => void {
  throw new Error("Not implemented");
}
