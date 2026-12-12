import { Suspense, useId } from "react";

import type { AppState, Slot } from "@/lib/searchParams";
import { ACCENT_BORDER_CLASS } from "@/shared/lib/accent";

import type { SelectedCharacter } from "../lib/selectedCharacter";

import { CharacterResultsLoader } from "./CharacterResultsLoader";
import { CharacterResultsSkeleton } from "./CharacterResultsSkeleton";
import { CharacterSearch } from "./CharacterSearch";
import {
  FILTER_BAR_CLASS,
  FILTER_SEARCH_SLOT_CLASS,
  FILTER_STATUS_SLOT_CLASS,
} from "./filterBar";
import { SelectedCharacterBar } from "./SelectedCharacterBar";
import { StatusFilter } from "./StatusFilter";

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
  const titleId = useId();

  return (
    <section aria-labelledby={titleId} className="flex flex-col gap-4">
      <h2
        id={titleId}
        tabIndex={-1}
        className={`border-l-4 pl-3 font-heading text-xl tracking-wide text-text ${ACCENT_BORDER_CLASS[slot]}`}
      >
        Character #{slot}
      </h2>
      <SelectedCharacterBar
        slot={slot}
        selection={selection}
        focusTargetId={titleId}
      />
      <div className={FILTER_BAR_CLASS}>
        <div className={FILTER_SEARCH_SLOT_CLASS}>
          <CharacterSearch slot={slot} />
        </div>
        <div className={FILTER_STATUS_SLOT_CLASS}>
          <StatusFilter slot={slot} />
        </div>
      </div>
      <Suspense
        key={JSON.stringify([page, name, status])}
        fallback={<CharacterResultsSkeleton />}
      >
        <CharacterResultsLoader slot={slot} state={state} />
      </Suspense>
    </section>
  );
}
