import { compareEpisodes } from "./compareEpisodes";

describe("compareEpisodes", () => {
  it("splits a partial intersection into the three groups", () => {
    expect(compareEpisodes([1, 2, 3], [2, 3, 4])).toEqual({
      onlyA: [1],
      shared: [2, 3],
      onlyB: [4],
    });
  });

  it("puts every episode in shared when both sets are identical", () => {
    expect(compareEpisodes([1, 2], [1, 2])).toEqual({
      onlyA: [],
      shared: [1, 2],
      onlyB: [],
    });
  });

  it("leaves shared empty when there is no intersection", () => {
    expect(compareEpisodes([1, 2], [3, 4])).toEqual({
      onlyA: [1, 2],
      shared: [],
      onlyB: [3, 4],
    });
  });

  it("puts every episode in onlyB when A is empty", () => {
    expect(compareEpisodes([], [1, 2])).toEqual({
      onlyA: [],
      shared: [],
      onlyB: [1, 2],
    });
  });

  it("puts every episode in onlyA when B is empty", () => {
    expect(compareEpisodes([1, 2], [])).toEqual({
      onlyA: [1, 2],
      shared: [],
      onlyB: [],
    });
  });

  it("removes duplicated ids from the input", () => {
    expect(compareEpisodes([1, 1, 2, 3, 3], [3, 3, 4, 4])).toEqual({
      onlyA: [1, 2],
      shared: [3],
      onlyB: [4],
    });
  });

  it("returns every group sorted in ascending order", () => {
    expect(compareEpisodes([10, 3, 7, 1], [7, 12, 1, 5])).toEqual({
      onlyA: [3, 10],
      shared: [1, 7],
      onlyB: [5, 12],
    });
  });
});
