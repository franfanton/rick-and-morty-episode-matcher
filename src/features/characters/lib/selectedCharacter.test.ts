import type { Character } from "../schemas/character.schema";

import { resolveSelectedCharacter } from "./selectedCharacter";

const RICK: Character = {
  id: 1,
  name: "Rick Sanchez",
  status: "Alive",
  species: "Human",
  image: "https://rickandmortyapi.com/api/character/avatar/1.jpeg",
  episode: [],
};

const MORTY: Character = {
  id: 2,
  name: "Morty Smith",
  status: "Alive",
  species: "Human",
  image: "https://rickandmortyapi.com/api/character/avatar/2.jpeg",
  episode: [],
};

describe("resolveSelectedCharacter", () => {
  it("returns none when the slot has no selection", () => {
    expect(
      resolveSelectedCharacter({ status: "ok", data: [RICK] }, null),
    ).toEqual({ status: "none" });
  });

  it("returns none without a selection even if the request failed", () => {
    expect(resolveSelectedCharacter({ status: "error" }, null)).toEqual({
      status: "none",
    });
  });

  it("returns error when the request failed", () => {
    expect(resolveSelectedCharacter({ status: "error" }, 1)).toEqual({
      status: "error",
    });
  });

  it("returns not-found when the API answered 404", () => {
    expect(resolveSelectedCharacter({ status: "not-found" }, 9999)).toEqual({
      status: "not-found",
    });
  });

  it("returns the name of the selected character", () => {
    expect(
      resolveSelectedCharacter({ status: "ok", data: [RICK, MORTY] }, 2),
    ).toEqual({ status: "found", name: "Morty Smith" });
  });

  it("returns not-found when the id is missing from the results", () => {
    expect(
      resolveSelectedCharacter({ status: "ok", data: [RICK] }, 9999),
    ).toEqual({ status: "not-found" });
  });
});
