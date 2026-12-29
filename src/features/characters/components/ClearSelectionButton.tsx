"use client";

import type { Slot } from "@/lib/searchParams";
import { useUrlState } from "@/lib/useUrlState";

type ClearSelectionButtonProps = {
  slot: Slot;
  focusTargetId: string;
};

export function ClearSelectionButton({
  slot,
  focusTargetId,
}: ClearSelectionButtonProps) {
  const { update, isPending } = useUrlState();

  function handleClear() {
    if (isPending) return;
    update(slot, { type: "select", id: null });
    // This button unmounts once the URL changes, which would drop focus to <body>.
    document.getElementById(focusTargetId)?.focus();
  }

  return (
    <button
      type="button"
      onClick={handleClear}
      aria-label={`Clear selection in Character #${slot}`}
      aria-disabled={isPending || undefined}
      className="shrink-0 rounded-md border border-control px-3 py-1 text-sm font-medium text-text hover:border-primary aria-disabled:cursor-not-allowed aria-disabled:opacity-60"
    >
      Clear selection
    </button>
  );
}
