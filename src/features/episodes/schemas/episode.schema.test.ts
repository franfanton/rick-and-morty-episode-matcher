import { episodeOrEpisodesSchema, episodeSchema } from "./episode.schema";

const pilot = {
  id: 1,
  name: "Pilot",
  air_date: "December 2, 2013",
  episode: "S01E01",
};

const lawnmowerDog = {
  id: 2,
  name: "Lawnmower Dog",
  air_date: "December 9, 2013",
  episode: "S01E02",
};

function buildApiEpisode(overrides: Record<string, unknown> = {}) {
  return {
    ...pilot,
    characters: ["https://rickandmortyapi.com/api/character/1"],
    url: "https://rickandmortyapi.com/api/episode/1",
    created: "2017-11-10T12:56:33.798Z",
    ...overrides,
  };
}

describe("episodeSchema", () => {
  it("parses a valid episode", () => {
    const result = episodeSchema.safeParse(buildApiEpisode());

    expect(result.success).toBe(true);
    expect(result.data).toEqual(pilot);
  });

  it("drops the fields the app does not use", () => {
    const result = episodeSchema.safeParse(buildApiEpisode());

    expect(result.data).not.toHaveProperty("characters");
  });

  it("fails when the id is not a positive integer", () => {
    const result = episodeSchema.safeParse(buildApiEpisode({ id: 0 }));

    expect(result.success).toBe(false);
  });
});

describe("episodeOrEpisodesSchema", () => {
  it("returns an array of one when given a single episode", () => {
    const result = episodeOrEpisodesSchema.safeParse(buildApiEpisode());

    expect(result.data).toEqual([pilot]);
  });

  it("returns an array when given an array of episodes", () => {
    const result = episodeOrEpisodesSchema.safeParse([
      buildApiEpisode(),
      buildApiEpisode(lawnmowerDog),
    ]);

    expect(result.data).toEqual([pilot, lawnmowerDog]);
  });
});
