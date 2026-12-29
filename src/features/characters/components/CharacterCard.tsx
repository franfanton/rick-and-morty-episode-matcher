import type { Slot } from "@/lib/searchParams";

import type {
  CharacterStatus,
  CharacterSummary,
} from "../schemas/character.schema";

import { CharacterAvatar } from "./CharacterAvatar";

type CharacterCardProps = {
  character: CharacterSummary;
  isSelected: boolean;
  blockedBySlot: Slot | null;
  onSelect: (id: number) => void;
};

const STATUS_DOT_CLASS: Record<CharacterStatus, string> = {
  Alive: "bg-status-alive",
  Dead: "bg-status-dead",
  unknown: "bg-status-unknown",
};

export function CharacterCard({
  character,
  isSelected,
  blockedBySlot,
  onSelect,
}: CharacterCardProps) {
  return (
    <button
      type="button"
      aria-pressed={isSelected}
      disabled={blockedBySlot !== null}
      onClick={() => onSelect(character.id)}
      className="group relative flex h-full w-full items-center gap-3 rounded-lg border border-control bg-surface p-3 text-left motion-safe:transition-colors hover:border-control-hover disabled:cursor-not-allowed disabled:hover:border-control aria-pressed:border-primary aria-pressed:ring-2 aria-pressed:ring-primary"
    >
      <CharacterAvatar
        key={character.image}
        src={character.image}
        name={character.name}
      />
      <span className="flex min-w-0 flex-col gap-1 group-disabled:opacity-60">
        <span title={character.name} className="truncate font-medium text-text">
          {character.name}
        </span>
        <span className="flex items-center gap-2 text-sm text-text">
          <span
            aria-hidden="true"
            className={`size-2 shrink-0 rounded-full ${STATUS_DOT_CLASS[character.status]}`}
          />
          {character.status}
        </span>
        <span
          className={`truncate text-sm text-text-muted ${blockedBySlot !== null ? "pr-24" : ""}`}
        >
          {character.species}
        </span>
      </span>
      {blockedBySlot !== null && (
        <span className="absolute right-2 bottom-2 rounded-full bg-accent-morty px-2 py-0.5 text-xs font-medium text-background">
          Selected in #{blockedBySlot}
        </span>
      )}
    </button>
  );
}
