/**
 * @jest-environment node
 */
import { setupFetchMock } from "@/shared/testing/setupFetchMock";

import { saveThemePreference } from "./saveThemePreference";

const { fetchMock } = setupFetchMock();

describe("saveThemePreference", () => {
  it("sends the preference in a request that outlives the page", async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 204 }));

    await saveThemePreference("dark");

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith("/api/theme", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: '{"preference":"dark"}',
      keepalive: true,
    });
  });

  it("ignores a network error without logging it", async () => {
    fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));

    await expect(saveThemePreference("dark")).resolves.toBeUndefined();
    expect(console.error).not.toHaveBeenCalled();
  });

  it("ignores a server error without logging it", async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 500 }));

    await expect(saveThemePreference("dark")).resolves.toBeUndefined();
    expect(console.error).not.toHaveBeenCalled();
  });
});
