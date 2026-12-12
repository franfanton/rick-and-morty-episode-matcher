import { PAGINATION_MIN_HEIGHT_CLASS } from "@/shared/components/paginationLayout";
import { Skeleton } from "@/shared/components/Skeleton";

import { CHARACTER_GRID_CLASS, CHARACTER_RESULTS_CLASS } from "./characterGrid";

export function CharacterResultsSkeleton() {
  return (
    <div className={CHARACTER_RESULTS_CLASS}>
      <div className={CHARACTER_GRID_CLASS}>
        <Skeleton variant="card" count={8} label="Loading characters…" />
      </div>
      <div
        aria-hidden="true"
        className={`${PAGINATION_MIN_HEIGHT_CLASS} flex items-center justify-center`}
      >
        <div className="h-4 w-24 rounded bg-border motion-safe:animate-pulse" />
      </div>
    </div>
  );
}
