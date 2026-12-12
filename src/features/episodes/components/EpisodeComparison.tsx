import type { Slot } from "@/lib/searchParams";
import { EmptyState } from "@/shared/components/EmptyState";
import { ErrorState } from "@/shared/components/ErrorState";

import type { ComparedEpisodes, ComparisonMode } from "../lib/comparisonMode";

import { EpisodeSection } from "./EpisodeSection";

type EpisodeComparisonProps = {
  mode: ComparisonMode;
};

type ReadyComparisonProps = {
  names: Record<Slot, string>;
  episodes: ComparedEpisodes;
};

function ReadyComparison({ names, episodes }: ReadyComparisonProps) {
  const { 1: name1, 2: name2 } = names;

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <EpisodeSection
        title="Character #1 - Only Episodes"
        accent={1}
        subtitle={`Episodes with ${name1} but not ${name2}`}
        episodes={episodes.onlyA}
        emptyMessage={`${name1} has no episodes without ${name2}.`}
      />
      <EpisodeSection
        title="Characters #1 & #2 - Shared Episodes"
        accent="shared"
        subtitle={`Episodes with both ${name1} and ${name2}`}
        episodes={episodes.shared}
        emptyMessage={`${name1} and ${name2} don't share any episodes.`}
      />
      <EpisodeSection
        title="Character #2 - Only Episodes"
        accent={2}
        subtitle={`Episodes with ${name2} but not ${name1}`}
        episodes={episodes.onlyB}
        emptyMessage={`${name2} has no episodes without ${name1}.`}
      />
    </div>
  );
}

export function EpisodeComparison({ mode }: EpisodeComparisonProps) {
  switch (mode.type) {
    case "selection-error":
      return (
        <ErrorState message="Couldn't load the selected characters. Try again." />
      );
    case "episodes-error":
      return <ErrorState message="Couldn't load episodes. Try again." />;
    case "validation":
      return (
        <EmptyState
          message={
            mode.missing === "both"
              ? "Pick a character in each list to compare their episodes."
              : `Now pick a character in Character #${mode.missing}.`
          }
        />
      );
    case "ready":
      return <ReadyComparison names={mode.names} episodes={mode.episodes} />;
  }
}
