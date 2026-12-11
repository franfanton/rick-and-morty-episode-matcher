import { toCharacterSummary } from "./toCharacterSummary";

describe("toCharacterSummary", () => {
  it("keeps the card fields and drops the episodes", () => {
    const summary = toCharacterSummary({
      id: 1,
      name: "Rick Sanchez",
      status: "Alive",
      species: "Human",
      image: "https://rickandmortyapi.com/api/character/avatar/1.jpeg",
      episode: [
        "https://rickandmortyapi.com/api/episode/1",
        "https://rickandmortyapi.com/api/episode/2",
      ],
    });

    expect(summary).toEqual({
      id: 1,
      name: "Rick Sanchez",
      status: "Alive",
      species: "Human",
      image: "https://rickandmortyapi.com/api/character/avatar/1.jpeg",
    });
    expect(summary).not.toHaveProperty("episode");
  });
});
