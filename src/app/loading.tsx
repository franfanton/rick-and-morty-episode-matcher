import { CharacterResultsSkeleton } from "@/features/characters/components/CharacterResultsSkeleton";
import { EpisodeComparisonSkeleton } from "@/features/episodes/components/EpisodeComparisonSkeleton";
import { SLOTS } from "@/lib/searchParams";
import { ACCENT_BORDER_CLASS } from "@/shared/lib/accent";

import { PAGE_CONTAINER_CLASS } from "./pageContainer";

export default function Loading() {
  return (
    <main className={`${PAGE_CONTAINER_CLASS} flex-1 py-6`}>
      <div className="grid gap-6 md:grid-cols-2">
        {SLOTS.map((slot) => (
          <section key={slot} className="flex flex-col gap-4">
            <h2
              className={`border-l-4 pl-3 text-xl font-semibold text-text ${ACCENT_BORDER_CLASS[slot]}`}
            >
              Character #{slot}
            </h2>
            <div
              aria-hidden="true"
              className="min-h-12 rounded-lg border border-border bg-surface motion-safe:animate-pulse"
            />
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
