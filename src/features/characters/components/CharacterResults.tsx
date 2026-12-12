import {
  applyChange,
  buildHref,
  type AppState,
  type Slot,
} from "@/lib/searchParams";
import { EmptyState } from "@/shared/components/EmptyState";
import { ErrorState } from "@/shared/components/ErrorState";
import { Pagination } from "@/shared/components/Pagination";
import type { ApiResult } from "@/shared/lib/http";

import { STATUS_FILTER_LABELS } from "../lib/statusFilterLabels";
import { toCharacterSummary } from "../lib/toCharacterSummary";
import type { CharacterPage } from "../schemas/character.schema";

import { CHARACTER_RESULTS_CLASS } from "./characterGrid";
import { CharacterList } from "./CharacterList";

type CharacterResultsProps = {
  slot: Slot;
  state: AppState;
  result: ApiResult<CharacterPage>;
};

type NoResultsProps = {
  slot: Slot;
  state: AppState;
};

function NoResults({ slot, state }: NoResultsProps) {
  const { name, status } = state[slot];
  const nameText = name === null ? "" : ` for "${name}"`;
  const statusText =
    status === null ? "" : ` with status ${STATUS_FILTER_LABELS[status]}`;
  const message = `No characters found${nameText}${statusText}`;
  const hasFilters = name !== null || status !== null;

  return (
    <EmptyState
      message={message}
      action={
        hasFilters
          ? {
              label: "Clear filters",
              href: buildHref(
                applyChange(state, slot, { type: "clearFilters" }),
              ),
            }
          : undefined
      }
    />
  );
}

export function CharacterResults({
  slot,
  state,
  result,
}: CharacterResultsProps) {
  switch (result.status) {
    case "ok":
      return (
        <div className={CHARACTER_RESULTS_CLASS}>
          <CharacterList
            slot={slot}
            characters={result.data.results.map(toCharacterSummary)}
          />
          <Pagination
            slot={slot}
            state={state}
            pages={result.data.info.pages}
          />
        </div>
      );
    case "not-found":
      if (state[slot].page === 1)
        return <NoResults slot={slot} state={state} />;
      return (
        <EmptyState
          message="This page doesn't exist"
          action={{
            label: "Go to page 1",
            href: buildHref(
              applyChange(state, slot, { type: "page", page: 1 }),
            ),
          }}
        />
      );
    case "error":
      return <ErrorState message="Couldn't load characters. Try again." />;
  }
}
