import type { AppState, Slot } from "@/lib/searchParams";

import { getCharacters } from "../api/getCharacters";

import { CharacterResults } from "./CharacterResults";

type CharacterResultsLoaderProps = {
  slot: Slot;
  state: AppState;
};

export async function CharacterResultsLoader({
  slot,
  state,
}: CharacterResultsLoaderProps) {
  const result = await getCharacters(state[slot]);
  return <CharacterResults slot={slot} state={state} result={result} />;
}
