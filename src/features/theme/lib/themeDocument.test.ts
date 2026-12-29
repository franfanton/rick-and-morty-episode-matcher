import { applyTheme, writeThemeCookie } from "./themeDocument";

describe("applyTheme", () => {
  afterEach(() => {
    document.documentElement.removeAttribute("data-theme");
  });

  it.each(["light", "dark"] as const)("sets data-theme to %s", (theme) => {
    applyTheme(theme);

    expect(document.documentElement).toHaveAttribute("data-theme", theme);
  });

  it("replaces the previous theme", () => {
    applyTheme("light");
    applyTheme("dark");

    expect(document.documentElement).toHaveAttribute("data-theme", "dark");
  });

  it("removes data-theme with system", () => {
    applyTheme("dark");
    applyTheme("system");

    expect(document.documentElement).not.toHaveAttribute("data-theme");
  });
});

describe("writeThemeCookie", () => {
  afterEach(() => {
    jest.restoreAllMocks();
    document.cookie = "theme=; Path=/; Max-Age=0";
  });

  it("stores the theme, replacing the previous one", () => {
    writeThemeCookie("light");
    expect(document.cookie).toBe("theme=light");

    writeThemeCookie("dark");
    expect(document.cookie).toBe("theme=dark");
  });

  it("deletes the cookie with system", () => {
    writeThemeCookie("dark");
    writeThemeCookie("system");

    expect(document.cookie).toBe("");
  });

  it("lasts a year and applies to the whole site", () => {
    const setCookie = jest.spyOn(document, "cookie", "set");

    writeThemeCookie("dark");

    expect(setCookie).toHaveBeenCalledWith(
      "theme=dark; Path=/; Max-Age=31536000; SameSite=lax",
    );
  });

  it("doesn't throw when the browser blocks cookies", () => {
    jest.spyOn(document, "cookie", "set").mockImplementation(() => {
      throw new DOMException("Blocked", "SecurityError");
    });

    expect(() => writeThemeCookie("dark")).not.toThrow();
  });
});
