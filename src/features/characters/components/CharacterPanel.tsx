import { Suspense } from "react";

import type { AppState, Slot } from "@/lib/searchParams";
import { ACCENT_BORDER_CLASS } from "@/shared/lib/accent";

import type { SelectedCharacter } from "../lib/selectedCharacter";

import { CharacterResultsLoader } from "./CharacterResultsLoader";
import { CharacterResultsSkeleton } from "./CharacterResultsSkeleton";
import { SelectedCharacterBar } from "./SelectedCharacterBar";

type CharacterPanelProps = {
  slot: Slot;
  state: AppState;
  selection: SelectedCharacter;
};

export function CharacterPanel({
  slot,
  state,
  selection,
}: CharacterPanelProps) {
  const { page, name, status } = state[slot];

  return (
    <section className="flex flex-col gap-4">
      <h2
        className={`border-l-4 pl-3 text-xl font-semibold text-text ${ACCENT_BORDER_CLASS[slot]}`}
      >
        Character #{slot}
      </h2>
      <SelectedCharacterBar slot={slot} selection={selection} />
      <Suspense
        key={JSON.stringify([page, name, status])}
        fallback={<CharacterResultsSkeleton />}
      >
        <CharacterResultsLoader slot={slot} state={state} />
      </Suspense>
    </section>
  );
}
