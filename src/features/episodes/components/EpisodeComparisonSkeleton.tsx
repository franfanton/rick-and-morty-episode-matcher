import { Skeleton } from "@/shared/components/Skeleton";

export function EpisodeComparisonSkeleton() {
  return (
    <div className="flex flex-col gap-2">
      <Skeleton variant="row" count={6} label="Loading episodes…" />
    </div>
  );
}
