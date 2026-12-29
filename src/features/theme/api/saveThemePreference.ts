import type { ThemePreference } from "../lib/themePreference";

export async function saveThemePreference(
  preference: ThemePreference,
): Promise<void> {
  try {
    await fetch("/api/theme", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ preference }),
      keepalive: true,
    });
  } catch {
    // The browser's cookie already has the choice, so there is nothing to recover or report.
  }
}
