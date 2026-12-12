import type { Character } from "@/features/characters/schemas/character.schema";
import type { AppState, ListState } from "@/lib/searchParams";

import type { Episode } from "../schemas/episode.schema";

import {
  buildComparisonMode,
  episodeIdsToFetch,
  groupEpisodeIds,
  resolveComparisonPair,
} from "./comparisonMode";

const RICK: Character = {
  id: 1,
  name: "Rick Sanchez",
  status: "Alive",
  species: "Human",
  image: "https://rickandmortyapi.com/api/character/avatar/1.jpeg",
  episode: [
    "https://rickandmortyapi.com/api/episode/1",
    "https://rickandmortyapi.com/api/episode/2",
    "https://rickandmortyapi.com/api/episode/3",
  ],
};

const BIRDPERSON: Character = {
  id: 47,
  name: "Birdperson",
  status: "Dead",
  species: "Bird-Person",
  image: "https://rickandmortyapi.com/api/character/avatar/47.jpeg",
  episode: [
    "https://rickandmortyapi.com/api/episode/2",
    "https://rickandmortyapi.com/api/episode/3",
    "https://rickandmortyapi.com/api/episode/4",
  ],
};

const PILOT: Episode = {
  id: 1,
  name: "Pilot",
  air_date: "December 2, 2013",
  episode: "S01E01",
};
const LAWNMOWER_DOG: Episode = {
  id: 2,
  name: "Lawnmower Dog",
  air_date: "December 9, 2013",
  episode: "S01E02",
};
const ANATOMY_PARK: Episode = {
  id: 3,
  name: "Anatomy Park",
  air_date: "December 16, 2013",
  episode: "S01E03",
};
const SHAYM_ALIENS: Episode = {
  id: 4,
  name: "M. Night Shaym-Aliens!",
  air_date: "January 13, 2014",
  episode: "S01E04",
};

const DEFAULT_LIST: ListState = {
  page: 1,
  name: null,
  status: null,
  selectedId: null,
};

function selectedIds(c1: number | null, c2: number | null) {
  const state: AppState = {
    1: { ...DEFAULT_LIST, selectedId: c1 },
    2: { ...DEFAULT_LIST, selectedId: c2 },
  };
  return state;
}

const PAIR = { 1: RICK, 2: BIRDPERSON };
const GROUPS = { onlyA: [1], shared: [2, 3], onlyB: [4] };

describe("resolveComparisonPair", () => {
  it("returns selection-error when the request failed with one selection", () => {
    expect(
      resolveComparisonPair({ status: "error" }, selectedIds(1, null)),
    ).toEqual({ type: "selection-error" });
  });

  it("returns selection-error when the request failed with two selections", () => {
    expect(
      resolveComparisonPair({ status: "error" }, selectedIds(1, 47)),
    ).toEqual({ type: "selection-error" });
  });

  it("asks for both characters without selections", () => {
    expect(
      resolveComparisonPair(
        { status: "ok", data: [] },
        selectedIds(null, null),
      ),
    ).toEqual({ type: "validation", missing: "both" });
  });

  it("asks for the second character when only the first is selected", () => {
    expect(
      resolveComparisonPair(
        { status: "ok", data: [RICK] },
        selectedIds(1, null),
      ),
    ).toEqual({ type: "validation", missing: 2 });
  });

  it("asks for the first character when only the second is selected", () => {
    expect(
      resolveComparisonPair(
        { status: "ok", data: [BIRDPERSON] },
        selectedIds(null, 47),
      ),
    ).toEqual({ type: "validation", missing: 1 });
  });

  it("treats a selected id missing from the results as not selected", () => {
    expect(
      resolveComparisonPair(
        { status: "ok", data: [RICK] },
        selectedIds(1, 9999),
      ),
    ).toEqual({ type: "validation", missing: 2 });
  });

  it("treats a not-found result as not selected", () => {
    expect(
      resolveComparisonPair({ status: "not-found" }, selectedIds(9999, null)),
    ).toEqual({ type: "validation", missing: "both" });
  });

  it("returns the pair in its slots, looked up by id", () => {
    expect(
      resolveComparisonPair(
        { status: "ok", data: [BIRDPERSON, RICK] },
        selectedIds(1, 47),
      ),
    ).toEqual({ type: "pair", characters: { 1: RICK, 2: BIRDPERSON } });
  });
});

describe("groupEpisodeIds", () => {
  it("groups the episode ids of both characters", () => {
    expect(groupEpisodeIds(PAIR)).toEqual({
      onlyA: [1],
      shared: [2, 3],
      onlyB: [4],
    });
  });
});

describe("episodeIdsToFetch", () => {
  it("returns the sorted union of the three groups", () => {
    expect(
      episodeIdsToFetch({ onlyA: [1, 10], shared: [2], onlyB: [3, 4] }),
    ).toEqual([1, 2, 3, 4, 10]);
  });
});

describe("buildComparisonMode", () => {
  it("returns episodes-error when the request failed", () => {
    expect(buildComparisonMode(PAIR, GROUPS, { status: "error" })).toEqual({
      type: "episodes-error",
    });
  });

  it("returns episodes-error when the episodes were not found", () => {
    expect(buildComparisonMode(PAIR, GROUPS, { status: "not-found" })).toEqual({
      type: "episodes-error",
    });
  });

  it("returns the names and the episodes of each group in id order", () => {
    expect(
      buildComparisonMode(PAIR, GROUPS, {
        status: "ok",
        data: [SHAYM_ALIENS, ANATOMY_PARK, PILOT, LAWNMOWER_DOG],
      }),
    ).toEqual({
      type: "ready",
      names: { 1: "Rick Sanchez", 2: "Birdperson" },
      episodes: {
        onlyA: [PILOT],
        shared: [LAWNMOWER_DOG, ANATOMY_PARK],
        onlyB: [SHAYM_ALIENS],
      },
    });
  });

  it("leaves out an episode missing from the response", () => {
    expect(
      buildComparisonMode(PAIR, GROUPS, {
        status: "ok",
        data: [PILOT, ANATOMY_PARK, SHAYM_ALIENS],
      }),
    ).toEqual({
      type: "ready",
      names: { 1: "Rick Sanchez", 2: "Birdperson" },
      episodes: {
        onlyA: [PILOT],
        shared: [ANATOMY_PARK],
        onlyB: [SHAYM_ALIENS],
      },
    });
  });
});
