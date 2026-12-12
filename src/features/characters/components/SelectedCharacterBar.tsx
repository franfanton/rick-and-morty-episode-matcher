import type { Slot } from "@/lib/searchParams";

import type { SelectedCharacter } from "../lib/selectedCharacter";

import { ClearSelectionButton } from "./ClearSelectionButton";

type SelectedCharacterBarProps = {
  slot: Slot;
  selection: SelectedCharacter;
  focusTargetId: string;
};

function SelectionText({ selection }: { selection: SelectedCharacter }) {
  switch (selection.status) {
    case "none":
      return <p className="text-text-muted">No character selected</p>;
    case "found":
      return (
        <p className="min-w-0 truncate text-text">Selected: {selection.name}</p>
      );
    case "not-found":
      return <p className="text-text">Character not found</p>;
    case "error":
      return (
        <p className="text-text">Couldn&apos;t load the selected character.</p>
      );
  }
}

export function SelectedCharacterBar({
  slot,
  selection,
  focusTargetId,
}: SelectedCharacterBarProps) {
  const canClear =
    selection.status === "found" || selection.status === "not-found";

  return (
    <div className="flex min-h-12 items-center justify-between gap-3 rounded-lg border border-border bg-surface px-4 py-2">
      <SelectionText selection={selection} />
      {canClear && (
        <ClearSelectionButton slot={slot} focusTargetId={focusTargetId} />
      )}
    </div>
  );
}
