/**
 * @jest-environment node
 */
import { jsonResponse, setupFetchMock } from "@/shared/testing/setupFetchMock";

import { getEpisodesByIds } from "./getEpisodesByIds";

const EPISODE_ENDPOINT = "https://rickandmortyapi.com/api/episode";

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

const theRickshankRickdemption = {
  id: 28,
  name: "The Rickshank Rickdemption",
  air_date: "April 1, 2017",
  episode: "S03E01",
};

const { fetchMock, requestedUrl } = setupFetchMock();

describe("getEpisodesByIds", () => {
  it("returns an empty list without calling fetch when there are no ids", async () => {
    await expect(getEpisodesByIds([])).resolves.toEqual({
      status: "ok",
      data: [],
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("returns an array of one when the API returns a single object", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({
        ...pilot,
        characters: ["https://rickandmortyapi.com/api/character/1"],
      }),
    );

    await expect(getEpisodesByIds([1])).resolves.toEqual({
      status: "ok",
      data: [pilot],
    });
    expect(requestedUrl()).toBe(`${EPISODE_ENDPOINT}/1`);
  });

  it("requests several ids in a single call", async () => {
    const episodes = [pilot, lawnmowerDog, theRickshankRickdemption];
    fetchMock.mockResolvedValue(jsonResponse(episodes));

    await expect(getEpisodesByIds([1, 2, 28])).resolves.toEqual({
      status: "ok",
      data: episodes,
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(requestedUrl()).toBe(`${EPISODE_ENDPOINT}/1,2,28`);
  });
});
