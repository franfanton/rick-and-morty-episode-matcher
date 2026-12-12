import type { Slot } from "@/lib/searchParams";

import type { Episode } from "../schemas/episode.schema";

export type ComparedEpisodes = {
  onlyA: Episode[];
  shared: Episode[];
  onlyB: Episode[];
};

export type ComparisonMode =
  | { type: "selection-error" }
  | { type: "episodes-error" }
  | { type: "validation"; missing: Slot | "both" }
  | { type: "ready"; names: Record<Slot, string>; episodes: ComparedEpisodes };
