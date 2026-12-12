import type { Slot } from "@/lib/searchParams";

export type Accent = Slot | "shared";

export const ACCENT_BORDER_CLASS: Record<Accent, string> = {
  1: "border-accent-rick",
  2: "border-accent-morty",
  shared: "border-primary",
};
