"use client";

import { useEffect, useEffectEvent, useId, useState } from "react";

import { MAX_SEARCH_LENGTH, SEARCH_DEBOUNCE_MS } from "@/config/constants";
import { normalizeName, type Slot } from "@/lib/searchParams";
import { useUrlState } from "@/lib/useUrlState";

type CharacterSearchProps = {
  slot: Slot;
};

export function CharacterSearch({ slot }: CharacterSearchProps) {
  const inputId = useId();
  const { state, update } = useUrlState();
  const urlName = state[slot].name;
  const [query, setQuery] = useState(urlName ?? "");
  const [seenUrlName, setSeenUrlName] = useState(urlName);
  const [committedName, setCommittedName] = useState(urlName);

  // Only a name this search didn't send (Clear filters, back button) replaces the text being typed.
  if (urlName !== seenUrlName) {
    setSeenUrlName(urlName);
    if (urlName !== committedName) {
      setQuery(urlName ?? "");
      setCommittedName(urlName);
    }
  }

  const commitQuery = useEffectEvent((value: string) => {
    const name = normalizeName(value);
    // A name change goes back to page 1, so an unchanged name must not navigate.
    if (name === urlName) return;
    setCommittedName(name);
    update(slot, { type: "name", name: value }, { replace: true });
  });

  useEffect(() => {
    const timeout = setTimeout(() => commitQuery(query), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timeout);
  }, [query]);

  return (
    <div className="w-full">
      <label htmlFor={inputId} className="sr-only">
        Search by name in Character #{slot}
      </label>
      <input
        id={inputId}
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search by name"
        maxLength={MAX_SEARCH_LENGTH}
        autoComplete="off"
        className="w-full rounded-md border border-control bg-surface px-3 py-2 text-text placeholder:text-text-muted"
      />
    </div>
  );
}
