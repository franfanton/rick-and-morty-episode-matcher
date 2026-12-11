"use client";

import { otherSlot, type Slot } from "@/lib/searchParams";
import { useUrlState } from "@/lib/useUrlState";

import type { CharacterSummary } from "../schemas/character.schema";

import { CharacterCard } from "./CharacterCard";

type CharacterListProps = {
  slot: Slot;
  characters: CharacterSummary[];
};

export function CharacterList({ slot, characters }: CharacterListProps) {
  const { state, update, isPending } = useUrlState();
  const blockingSlot = otherSlot(slot);
  const selectedId = state[slot].selectedId;
  const otherSelectedId = state[blockingSlot].selectedId;

  function handleSelect(id: number) {
    if (isPending) return;
    update(slot, { type: "select", id });
  }

  return (
    // Tailwind's list-style: none makes Safari/VoiceOver drop the implicit list role.
    <ul
      role="list"
      aria-busy={isPending || undefined}
      className="grid h-[28rem] grid-cols-1 content-start gap-3 overflow-y-auto p-1 transition-opacity aria-busy:opacity-70 lg:grid-cols-2"
    >
      {characters.map((character) => (
        <li key={character.id}>
          <CharacterCard
            character={character}
            isSelected={character.id === selectedId}
            blockedBySlot={
              character.id === otherSelectedId ? blockingSlot : null
            }
            onSelect={handleSelect}
          />
        </li>
      ))}
    </ul>
  );
}
