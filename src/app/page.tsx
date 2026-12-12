import { Suspense } from "react";

import { getCharactersByIds } from "@/features/characters/api/getCharactersByIds";
import { CharacterPanel } from "@/features/characters/components/CharacterPanel";
import { resolveSelectedCharacter } from "@/features/characters/lib/selectedCharacter";
import { EpisodeComparisonPanel } from "@/features/episodes/components/EpisodeComparisonPanel";
import { EpisodeComparisonSkeleton } from "@/features/episodes/components/EpisodeComparisonSkeleton";
import { parseSearchParams, SLOTS } from "@/lib/searchParams";

import { PAGE_CONTAINER_CLASS } from "./pageContainer";
import { PANELS_GRID_CLASS } from "./panelsGrid";

export default async function Home({ searchParams }: PageProps<"/">) {
  const state = parseSearchParams(await searchParams);
  const selectedIds = SLOTS.map((slot) => state[slot].selectedId).filter(
    (id) => id !== null,
  );
  const selected = await getCharactersByIds(selectedIds);

  return (
    <main className={`${PAGE_CONTAINER_CLASS} flex-1 py-6`}>
      <div className={PANELS_GRID_CLASS}>
        {SLOTS.map((slot) => (
          <CharacterPanel
            key={slot}
            slot={slot}
            state={state}
            selection={resolveSelectedCharacter(
              selected,
              state[slot].selectedId,
            )}
          />
        ))}
      </div>
      <div className="mt-8">
        <Suspense
          key={JSON.stringify([state[1].selectedId, state[2].selectedId])}
          fallback={<EpisodeComparisonSkeleton />}
        >
          <EpisodeComparisonPanel state={state} selected={selected} />
        </Suspense>
      </div>
    </main>
  );
}
