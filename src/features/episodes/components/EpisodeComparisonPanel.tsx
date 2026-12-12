import type { Character } from "@/features/characters/schemas/character.schema";
import type { AppState } from "@/lib/searchParams";
import type { ApiResult } from "@/shared/lib/http";

import { getEpisodesByIds } from "../api/getEpisodesByIds";
import {
  buildComparisonMode,
  episodeIdsToFetch,
  groupEpisodeIds,
  resolveComparisonPair,
} from "../lib/comparisonMode";

import { EpisodeComparison } from "./EpisodeComparison";

type EpisodeComparisonPanelProps = {
  state: AppState;
  selected: ApiResult<Character[]>;
};

export async function EpisodeComparisonPanel({
  state,
  selected,
}: EpisodeComparisonPanelProps) {
  const pair = resolveComparisonPair(selected, state);
  if (pair.type !== "pair") return <EpisodeComparison mode={pair} />;

  const groups = groupEpisodeIds(pair.characters);
  const episodes = await getEpisodesByIds(episodeIdsToFetch(groups));

  return (
    <EpisodeComparison
      mode={buildComparisonMode(pair.characters, groups, episodes)}
    />
  );
}
