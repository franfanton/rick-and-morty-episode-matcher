import { CharacterResultsSkeleton } from "@/features/characters/components/CharacterResultsSkeleton";
import {
  FILTER_BAR_CLASS,
  FILTER_SEARCH_SLOT_CLASS,
  FILTER_STATUS_SLOT_CLASS,
} from "@/features/characters/components/filterBar";
import { EpisodeComparisonSkeleton } from "@/features/episodes/components/EpisodeComparisonSkeleton";
import { SLOTS } from "@/lib/searchParams";
import { ACCENT_BORDER_CLASS } from "@/shared/lib/accent";

import { PAGE_CONTAINER_CLASS } from "./pageContainer";
import { PANELS_GRID_CLASS } from "./panelsGrid";

export default function Loading() {
  return (
    <main className={`${PAGE_CONTAINER_CLASS} flex-1 py-6`}>
      <div className={PANELS_GRID_CLASS}>
        {SLOTS.map((slot) => (
          <section key={slot} className="flex flex-col gap-4">
            <h2
              className={`border-l-4 pl-3 font-heading text-xl tracking-wide text-text ${ACCENT_BORDER_CLASS[slot]}`}
            >
              Character #{slot}
            </h2>
            <div
              aria-hidden="true"
              className="min-h-12 rounded-lg border border-border bg-surface motion-safe:animate-pulse"
            />
            <div aria-hidden="true" className={FILTER_BAR_CLASS}>
              <div className={FILTER_SEARCH_SLOT_CLASS}>
                <div className="h-10.5 rounded-md border border-border bg-surface motion-safe:animate-pulse" />
              </div>
              <div className={FILTER_STATUS_SLOT_CLASS}>
                <div className="h-9.5 w-66 rounded-md border border-border bg-surface motion-safe:animate-pulse" />
              </div>
            </div>
            <CharacterResultsSkeleton />
          </section>
        ))}
      </div>
      <div className="mt-8">
        <EpisodeComparisonSkeleton />
      </div>
    </main>
  );
}
