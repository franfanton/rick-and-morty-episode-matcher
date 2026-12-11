import {
  characterOrCharactersSchema,
  characterPageSchema,
  characterSchema,
} from "./character.schema";

const rick = {
  id: 1,
  name: "Rick Sanchez",
  status: "Alive",
  species: "Human",
  image: "https://rickandmortyapi.com/api/character/avatar/1.jpeg",
  episode: [
    "https://rickandmortyapi.com/api/episode/1",
    "https://rickandmortyapi.com/api/episode/2",
  ],
};

const morty = {
  ...rick,
  id: 2,
  name: "Morty Smith",
  image: "https://rickandmortyapi.com/api/character/avatar/2.jpeg",
};

function buildApiCharacter(overrides: Record<string, unknown> = {}) {
  return {
    ...rick,
    type: "",
    gender: "Male",
    origin: {
      name: "Earth (C-137)",
      url: "https://rickandmortyapi.com/api/location/1",
    },
    url: "https://rickandmortyapi.com/api/character/1",
    created: "2017-11-04T18:48:46.250Z",
    ...overrides,
  };
}

describe("characterSchema", () => {
  it("parses a valid character", () => {
    const result = characterSchema.safeParse(buildApiCharacter());

    expect(result.success).toBe(true);
    expect(result.data).toEqual(rick);
  });

  it("drops the fields the app does not use", () => {
    const result = characterSchema.safeParse(buildApiCharacter());

    expect(result.data).not.toHaveProperty("gender");
    expect(result.data).not.toHaveProperty("origin");
  });

  it("fails with an unknown status", () => {
    const result = characterSchema.safeParse(
      buildApiCharacter({ status: "Zombie" }),
    );

    expect(result.success).toBe(false);
  });

  it("fails when the image is not an http URL", () => {
    const result = characterSchema.safeParse(
      buildApiCharacter({ image: "javascript:alert(1)" }),
    );

    expect(result.success).toBe(false);
  });
});

describe("characterPageSchema", () => {
  it("parses a valid page with no previous page", () => {
    const page = {
      info: {
        count: 826,
        pages: 42,
        next: "https://rickandmortyapi.com/api/character?page=2",
        prev: null,
      },
      results: [buildApiCharacter()],
    };

    const result = characterPageSchema.safeParse(page);

    expect(result.success).toBe(true);
    expect(result.data).toEqual({ info: page.info, results: [rick] });
  });
});

describe("characterOrCharactersSchema", () => {
  it("returns an array of one when given a single character", () => {
    const result = characterOrCharactersSchema.safeParse(buildApiCharacter());

    expect(result.data).toEqual([rick]);
  });

  it("returns an array when given an array of characters", () => {
    const result = characterOrCharactersSchema.safeParse([
      buildApiCharacter(),
      buildApiCharacter(morty),
    ]);

    expect(result.data).toEqual([rick, morty]);
  });
});
