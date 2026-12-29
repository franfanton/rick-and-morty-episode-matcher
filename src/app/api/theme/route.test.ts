/**
 * @jest-environment node
 */
import { PUT } from "./route";

function putTheme(body: string) {
  return PUT(
    new Request("http://localhost/api/theme", { method: "PUT", body }),
  );
}

function cookieParts(response: Response) {
  return response.headers.get("set-cookie")?.split("; ");
}

describe("PUT /api/theme", () => {
  it.each(["light", "dark"])("stores %s for a year", async (preference) => {
    const response = await putTheme(JSON.stringify({ preference }));

    expect(response.status).toBe(204);
    expect(cookieParts(response)).toEqual(
      expect.arrayContaining([
        `theme=${preference}`,
        "Path=/",
        "Max-Age=31536000",
        "SameSite=lax",
      ]),
    );
  });

  it("lets the browser replace the cookie", async () => {
    const response = await putTheme('{"preference":"dark"}');

    expect(cookieParts(response)).not.toContain("HttpOnly");
    expect(cookieParts(response)).not.toContain("Secure");
  });

  it("deletes the cookie with system", async () => {
    const response = await putTheme('{"preference":"system"}');

    expect(response.status).toBe(204);
    expect(cookieParts(response)).toEqual(
      expect.arrayContaining(["theme=", "Path=/", "Max-Age=0"]),
    );
  });

  it.each([
    ["an unknown preference", '{"preference":"blue"}'],
    ["no preference", "{}"],
    ["null", "null"],
    ["text that isn't JSON", "dark"],
    ["nothing", ""],
  ])("rejects a body with %s without touching the cookie", async (_, body) => {
    const response = await putTheme(body);

    expect(response.status).toBe(400);
    expect(response.headers.has("set-cookie")).toBe(false);
  });
});
