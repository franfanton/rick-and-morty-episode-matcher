import { readFileSync } from "node:fs";
import { join } from "node:path";

import { blend, contrastRatio } from "@/shared/testing/contrastRatio";

const TEXT_MINIMUM = 4.5;
const GRAPHICS_MINIMUM = 3;

const css = readFileSync(join(process.cwd(), "src/app/globals.css"), "utf8");

function lightColor(token: string): string {
  const pattern = new RegExp(
    `--color-${token}:\\s*(?:light-dark\\(\\s*)?(#[0-9a-f]{6})`,
  );
  const color = pattern.exec(css)?.[1];
  if (!color) throw new Error(`No light color for the token ${token}`);
  return color;
}

function darkColor(token: string): string {
  const pattern = new RegExp(
    `--color-${token}:\\s*light-dark\\([^,]+,\\s*(#[0-9a-f]{6})\\)`,
  );
  const color = pattern.exec(css)?.[1];
  if (!color) throw new Error(`No dark color for the token ${token}`);
  return color;
}

describe("contrastRatio", () => {
  it("gives the reference values of WCAG", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21);
    expect(contrastRatio("#ffffff", "#ffffff")).toBeCloseTo(1);
  });
});

describe("light theme", () => {
  it.each([
    ["text", "background"],
    ["text", "surface"],
    ["text", "header"],
    ["text-muted", "background"],
    ["text-muted", "surface"],
    ["background", "primary"],
    ["background", "accent-morty"],
    ["primary", "surface"],
    ["accent-rick", "background"],
  ])("%s text is readable on %s", (text, background) => {
    expect(
      contrastRatio(lightColor(text), lightColor(background)),
    ).toBeGreaterThanOrEqual(TEXT_MINIMUM);
  });

  it.each([
    ["control", "background"],
    ["control", "surface"],
    ["control-hover", "background"],
    ["control-hover", "surface"],
    ["primary", "background"],
    ["primary", "surface"],
    ["primary", "header"],
    ["accent-rick", "background"],
    ["accent-rick", "header"],
    ["accent-morty", "background"],
    ["accent-morty", "header"],
    ["status-alive", "surface"],
    ["status-dead", "surface"],
    ["status-unknown", "surface"],
  ])("%s graphics stand out on %s", (graphic, background) => {
    expect(
      contrastRatio(lightColor(graphic), lightColor(background)),
    ).toBeGreaterThanOrEqual(GRAPHICS_MINIMUM);
  });
});

// The opacities are the ones in globals.css, SiteHeader and PortalBackground.
describe("light theme text over the decoration", () => {
  const background = lightColor("background");
  const faintStar = blend(lightColor("text"), background, 0.15);
  const titleGlow = blend(lightColor("glow"), background, 0.25);
  const headerGlow = blend(lightColor("header"), background, 0.6);
  const titleShadow = blend(lightColor("glow"), headerGlow, 0.6);
  const portal = blend(lightColor("glow"), lightColor("surface"), 0.4);

  it.each([
    ["text", "a faint star", faintStar],
    ["text-muted", "a faint star", faintStar],
    ["accent-rick", "the title glow", titleGlow],
    ["accent-rick", "the header glow", headerGlow],
    ["accent-rick", "the title shadow", titleShadow],
    ["text", "the title glow", titleGlow],
    ["text", "the header glow", headerGlow],
    ["text", "the portal", portal],
    ["primary", "the portal", portal],
  ])("%s is readable over %s", (text, _description, backdrop) => {
    expect(contrastRatio(lightColor(text), backdrop)).toBeGreaterThanOrEqual(
      TEXT_MINIMUM,
    );
  });
});

describe("theme control in dark", () => {
  it.each([
    ["unchecked option", "text-muted", "surface", TEXT_MINIMUM],
    ["checked option", "background", "primary", TEXT_MINIMUM],
    ["checked fill and focus", "primary", "surface", GRAPHICS_MINIMUM],
  ])("%s has enough contrast", (_description, color, background, minimum) => {
    expect(
      contrastRatio(darkColor(color), darkColor(background)),
    ).toBeGreaterThanOrEqual(minimum);
  });
});
