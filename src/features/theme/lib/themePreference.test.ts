import { parseThemePreference } from "./themePreference";

describe("parseThemePreference", () => {
  it("accepts light", () => {
    expect(parseThemePreference("light")).toBe("light");
  });

  it("accepts dark", () => {
    expect(parseThemePreference("dark")).toBe("dark");
  });

  it("accepts system", () => {
    expect(parseThemePreference("system")).toBe("system");
  });

  it.each([
    ["missing", undefined],
    ["empty", ""],
    ["unknown", "blue"],
    ["uppercase", "DARK"],
    ["surrounded by spaces", " dark "],
    ["null", null],
    ["not a string", { preference: "dark" }],
  ])("falls back to system when the value is %s", (_description, value) => {
    expect(parseThemePreference(value)).toBe("system");
  });
});
