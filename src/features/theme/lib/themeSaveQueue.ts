import type { ThemePreference } from "./themePreference";

type ThemeSaveQueueOptions = {
  save: (preference: ThemePreference) => Promise<void>;
  writeCookie: (preference: ThemePreference) => void;
};

export function createThemeSaveQueue({
  save,
  writeCookie,
}: ThemeSaveQueueOptions): (preference: ThemePreference) => void {
  let inFlight: ThemePreference | null = null;
  let pending: ThemePreference | null = null;

  async function sendPending() {
    while (pending !== null) {
      inFlight = pending;
      pending = null;
      await save(inFlight).catch(() => {});
      // The outdated response has just replaced the browser's cookie.
      if (pending !== null) writeCookie(pending);
    }
    inFlight = null;
  }

  return (preference) => {
    pending = preference === inFlight ? null : preference;
    if (inFlight === null) void sendPending();
  };
}
