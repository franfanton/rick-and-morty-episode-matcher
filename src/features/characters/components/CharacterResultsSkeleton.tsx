import { Skeleton } from "@/shared/components/Skeleton";

import { CHARACTER_GRID_CLASS } from "./characterGrid";

export function CharacterResultsSkeleton() {
  return (
    <div className={CHARACTER_GRID_CLASS}>
      <Skeleton variant="card" count={8} label="Loading characters…" />
    </div>
  );
}
