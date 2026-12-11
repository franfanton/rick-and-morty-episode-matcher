/**
 * @jest-environment node
 */
import { jsonResponse, setupFetchMock } from "@/shared/testing/setupFetchMock";

import { getCharactersByIds } from "./getCharactersByIds";

const CHARACTER_ENDPOINT = "https://rickandmortyapi.com/api/character";

const rick = {
  id: 1,
  name: "Rick Sanchez",
  status: "Alive",
  species: "Human",
  image: "https://rickandmortyapi.com/api/character/avatar/1.jpeg",
  episode: ["https://rickandmortyapi.com/api/episode/1"],
};

const morty = {
  ...rick,
  id: 2,
  name: "Morty Smith",
  image: "https://rickandmortyapi.com/api/character/avatar/2.jpeg",
};

const { fetchMock, requestedUrl } = setupFetchMock();

describe("getCharactersByIds", () => {
  it("returns an empty list without calling fetch when there are no ids", async () => {
    await expect(getCharactersByIds([])).resolves.toEqual({
      status: "ok",
      data: [],
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("returns an array of one when the API returns a single object", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ ...rick, gender: "Male" }));

    await expect(getCharactersByIds([1])).resolves.toEqual({
      status: "ok",
      data: [rick],
    });
    expect(requestedUrl()).toBe(`${CHARACTER_ENDPOINT}/1`);
  });

  it("requests several ids in a single call", async () => {
    fetchMock.mockResolvedValue(jsonResponse([rick, morty]));

    await expect(getCharactersByIds([1, 2])).resolves.toEqual({
      status: "ok",
      data: [rick, morty],
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(requestedUrl()).toBe(`${CHARACTER_ENDPOINT}/1,2`);
  });

  it("returns only the existing characters when one of several ids is missing", async () => {
    fetchMock.mockResolvedValue(jsonResponse([rick]));

    await expect(getCharactersByIds([1, 99999])).resolves.toEqual({
      status: "ok",
      data: [rick],
    });
  });

  it("returns not-found when a single id does not exist", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({ error: "Character not found" }, 404),
    );

    await expect(getCharactersByIds([99999])).resolves.toEqual({
      status: "not-found",
    });
  });
});
