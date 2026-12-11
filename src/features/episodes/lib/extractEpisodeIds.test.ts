import { extractEpisodeIds } from "./extractEpisodeIds";

const episodeUrl = (id: number | string) =>
  `https://rickandmortyapi.com/api/episode/${id}`;

describe("extractEpisodeIds", () => {
  it("extracts the ids from valid episode URLs", () => {
    const urls = [episodeUrl(1), episodeUrl(2), episodeUrl(28)];

    expect(extractEpisodeIds(urls)).toEqual([1, 2, 28]);
  });

  it.each([
    ["a non-numeric id", episodeUrl("abc")],
    ["a zero id", episodeUrl(0)],
    ["a negative id", episodeUrl(-3)],
    ["a decimal id", episodeUrl(1.5)],
    ["a trailing slash", `${episodeUrl(4)}/`],
    ["an empty string", ""],
  ])("ignores a URL with %s", (_case, malformedUrl) => {
    const urls = [episodeUrl(1), malformedUrl];

    expect(extractEpisodeIds(urls)).toEqual([1]);
  });

  it("removes duplicated ids", () => {
    const urls = [episodeUrl(1), episodeUrl(2), episodeUrl(1)];

    expect(extractEpisodeIds(urls)).toEqual([1, 2]);
  });

  it("returns an empty array when there are no URLs", () => {
    expect(extractEpisodeIds([])).toEqual([]);
  });
});
