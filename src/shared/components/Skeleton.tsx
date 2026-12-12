type SkeletonProps = {
  variant: "card" | "row";
  count: number;
  label: string;
};

function CardPlaceholder() {
  return (
    <div className="flex gap-3 rounded-lg border border-border bg-surface p-3">
      <div className="size-16 shrink-0 rounded-md bg-border" />
      <div className="flex flex-1 flex-col gap-1">
        <div className="flex h-6 items-center">
          <div className="h-4 w-3/4 rounded bg-border" />
        </div>
        <div className="flex h-5 items-center">
          <div className="h-3 w-1/3 rounded bg-border" />
        </div>
        <div className="flex h-5 items-center">
          <div className="h-3 w-1/2 rounded bg-border" />
        </div>
      </div>
    </div>
  );
}

function RowPlaceholder() {
  return <div className="h-5 w-full rounded bg-border" />;
}

export function Skeleton({ variant, count, label }: SkeletonProps) {
  const Placeholder = variant === "card" ? CardPlaceholder : RowPlaceholder;

  return (
    <>
      <span role="status" className="sr-only">
        {label}
      </span>
      {Array.from({ length: count }, (_, index) => (
        <div
          key={index}
          aria-hidden="true"
          className="motion-safe:animate-pulse"
        >
          <Placeholder />
        </div>
      ))}
    </>
  );
}
