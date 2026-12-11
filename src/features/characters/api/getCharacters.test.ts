/**
 * @jest-environment node
 */
import { jsonResponse, setupFetchMock } from "@/shared/testing/setupFetchMock";

import { getCharacters } from "./getCharacters";

const CHARACTER_ENDPOINT = "https://rickandmortyapi.com/api/character";

const rick = {
  id: 1,
  name: "Rick Sanchez",
  status: "Alive",
  species: "Human",
  image: "https://rickandmortyapi.com/api/character/avatar/1.jpeg",
  episode: ["https://rickandmortyapi.com/api/episode/1"],
};

const { fetchMock, requestedUrl } = setupFetchMock();

const requestedSearchUrl = () => new URL(requestedUrl());

beforeEach(() => {
  fetchMock.mockResolvedValue(jsonResponse({}, 404));
});

describe("getCharacters", () => {
  it("requests only the page when there are no filters", async () => {
    await getCharacters({ page: 1, name: null, status: null });

    const url = requestedSearchUrl();
    expect(`${url.origin}${url.pathname}`).toBe(CHARACTER_ENDPOINT);
    expect([...url.searchParams.entries()]).toEqual([["page", "1"]]);
  });

  it("includes every param that is present", async () => {
    await getCharacters({ page: 3, name: "rick sanchez", status: "dead" });

    const { searchParams } = requestedSearchUrl();
    expect(searchParams.get("page")).toBe("3");
    expect(searchParams.get("name")).toBe("rick sanchez");
    expect(searchParams.get("status")).toBe("dead");
  });

  it("omits the params that are absent", async () => {
    await getCharacters({ page: 2, name: null, status: "alive" });

    const { searchParams } = requestedSearchUrl();
    expect(searchParams.get("status")).toBe("alive");
    expect(searchParams.has("name")).toBe(false);
  });

  it("does not let the name inject other params", async () => {
    await getCharacters({ page: 1, name: "rick & morty", status: null });

    const { searchParams } = requestedSearchUrl();
    expect(searchParams.get("name")).toBe("rick & morty");
    expect([...searchParams.keys()]).toEqual(["page", "name"]);
  });

  it("returns the page parsed by the schema", async () => {
    const info = { count: 1, pages: 1, next: null, prev: null };
    fetchMock.mockResolvedValue(
      jsonResponse({ info, results: [{ ...rick, gender: "Male" }] }),
    );

    await expect(
      getCharacters({ page: 1, name: null, status: null }),
    ).resolves.toEqual({ status: "ok", data: { info, results: [rick] } });
  });

  it("returns not-found when the API responds with a 404", async () => {
    await expect(
      getCharacters({ page: 99, name: null, status: null }),
    ).resolves.toEqual({ status: "not-found" });
  });
});
