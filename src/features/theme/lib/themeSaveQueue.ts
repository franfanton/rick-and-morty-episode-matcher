import type { ThemePreference } from "./themePreference";

type ThemeSaveQueueOptions = {
  save: (preference: ThemePreference) => Promise<void>;
  writeCookie: (preference: ThemePreference) => void;
};

export function createThemeSaveQueue({
  save,
  writeCookie,
}: ThemeSaveQueueOptions): (preference: ThemePreference) => void {
  let latest: ThemePreference;
  let isSending = false;

  async function sendUntilUpToDate() {
    isSending = true;
    let sent: ThemePreference;
    do {
      sent = latest;
      await save(sent).catch(() => {});
      // The outdated response has just replaced the browser's cookie.
      if (sent !== latest) writeCookie(latest);
    } while (sent !== latest);
    isSending = false;
  }

  return (preference) => {
    latest = preference;
    if (!isSending) void sendUntilUpToDate();
  };
}
