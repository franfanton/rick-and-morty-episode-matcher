import type { Character } from "@/features/characters/schemas/character.schema";
import type { AppState, Slot } from "@/lib/searchParams";
import type { ApiResult } from "@/shared/lib/http";

import type { Episode } from "../schemas/episode.schema";

import { compareEpisodes } from "./compareEpisodes";
import { extractEpisodeIds } from "./extractEpisodeIds";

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

export type EpisodeIdGroups = ReturnType<typeof compareEpisodes>;

export type ComparisonPair =
  | Extract<ComparisonMode, { type: "selection-error" | "validation" }>
  | { type: "pair"; characters: Record<Slot, Character> };

function findSelected(
  selected: ApiResult<Character[]>,
  id: number | null,
): Character | null {
  if (id === null || selected.status !== "ok") return null;
  return selected.data.find((character) => character.id === id) ?? null;
}

export function resolveComparisonPair(
  selected: ApiResult<Character[]>,
  state: AppState,
): ComparisonPair {
  if (selected.status === "error") return { type: "selection-error" };

  const character1 = findSelected(selected, state[1].selectedId);
  const character2 = findSelected(selected, state[2].selectedId);

  if (character1 === null && character2 === null)
    return { type: "validation", missing: "both" };
  if (character1 === null) return { type: "validation", missing: 1 };
  if (character2 === null) return { type: "validation", missing: 2 };
  return { type: "pair", characters: { 1: character1, 2: character2 } };
}

export function groupEpisodeIds(
  characters: Record<Slot, Character>,
): EpisodeIdGroups {
  return compareEpisodes(
    extractEpisodeIds(characters[1].episode),
    extractEpisodeIds(characters[2].episode),
  );
}

export function episodeIdsToFetch(groups: EpisodeIdGroups): number[] {
  return [...groups.onlyA, ...groups.shared, ...groups.onlyB].sort(
    (a, b) => a - b,
  );
}

export function buildComparisonMode(
  characters: Record<Slot, Character>,
  groups: EpisodeIdGroups,
  episodes: ApiResult<Episode[]>,
): ComparisonMode {
  if (episodes.status !== "ok") return { type: "episodes-error" };

  const episodesById = new Map(
    episodes.data.map((episode) => [episode.id, episode]),
  );
  const toEpisodes = (ids: number[]) =>
    ids.flatMap((id) => episodesById.get(id) ?? []);

  return {
    type: "ready",
    names: { 1: characters[1].name, 2: characters[2].name },
    episodes: {
      onlyA: toEpisodes(groups.onlyA),
      shared: toEpisodes(groups.shared),
      onlyB: toEpisodes(groups.onlyB),
    },
  };
}
