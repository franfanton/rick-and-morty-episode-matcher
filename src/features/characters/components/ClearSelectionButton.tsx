"use client";

import type { Slot } from "@/lib/searchParams";
import { useUrlState } from "@/lib/useUrlState";

type ClearSelectionButtonProps = {
  slot: Slot;
};

export function ClearSelectionButton({ slot }: ClearSelectionButtonProps) {
  const { update, isPending } = useUrlState();

  function handleClear() {
    if (isPending) return;
    update(slot, { type: "select", id: null });
  }

  return (
    <button
      type="button"
      onClick={handleClear}
      aria-label={`Clear selection in Character #${slot}`}
      aria-disabled={isPending || undefined}
      className="shrink-0 rounded-md border border-border px-3 py-1 text-sm font-medium text-text hover:border-primary aria-disabled:cursor-not-allowed aria-disabled:opacity-60"
    >
      Clear selection
    </button>
  );
}
