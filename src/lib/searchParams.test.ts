import {
  MAX_CHARACTER_ID,
  MAX_PAGE,
  MAX_SEARCH_LENGTH,
} from "@/config/constants";

import {
  parseSearchParams,
  type AppState,
  type ListState,
  type Slot,
} from "./searchParams";

const DEFAULT_LIST: ListState = {
  page: 1,
  name: null,
  status: null,
  selectedId: null,
};

function stateWith(
  overrides: Partial<Record<Slot, Partial<ListState>>> = {},
): AppState {
  return {
    1: { ...DEFAULT_LIST, ...overrides[1] },
    2: { ...DEFAULT_LIST, ...overrides[2] },
  };
}

describe("parseSearchParams", () => {
  it("returns the default state when there are no params", () => {
    expect(parseSearchParams({})).toEqual(stateWith());
  });

  it("parses valid values for each slot independently", () => {
    const raw = {
      page1: "3",
      name1: "rick",
      status1: "alive",
      c1: "1",
      page2: "2",
      name2: "morty",
      status2: "dead",
      c2: "2",
    };

    expect(parseSearchParams(raw)).toEqual(
      stateWith({
        1: { page: 3, name: "rick", status: "alive", selectedId: 1 },
        2: { page: 2, name: "morty", status: "dead", selectedId: 2 },
      }),
    );
  });

  it("accepts the maximum page and character id", () => {
    const raw = { page1: String(MAX_PAGE), c1: String(MAX_CHARACTER_ID) };

    expect(parseSearchParams(raw)).toEqual(
      stateWith({ 1: { page: MAX_PAGE, selectedId: MAX_CHARACTER_ID } }),
    );
  });

  describe("page", () => {
    it.each([
      ["non-numeric", "abc"],
      ["zero", "0"],
      ["negative", "-1"],
      ["decimal", "1.5"],
      ["above MAX_PAGE", String(MAX_PAGE + 1)],
      ["empty", ""],
    ])("falls back to 1 when it is %s", (_case, page1) => {
      expect(parseSearchParams({ page1 })).toEqual(stateWith());
    });
  });

  describe("name", () => {
    it.each([
      ["empty", ""],
      ["only spaces", "   "],
    ])("is null when it is %s", (_case, name1) => {
      expect(parseSearchParams({ name1 })).toEqual(stateWith());
    });

    it("trims surrounding spaces", () => {
      expect(parseSearchParams({ name1: "  rick  " })).toEqual(
        stateWith({ 1: { name: "rick" } }),
      );
    });

    it("is cut to MAX_SEARCH_LENGTH when it is too long", () => {
      const name1 = "a".repeat(MAX_SEARCH_LENGTH + 10);

      expect(parseSearchParams({ name1 })).toEqual(
        stateWith({ 1: { name: "a".repeat(MAX_SEARCH_LENGTH) } }),
      );
    });
  });

  describe("status", () => {
    it.each([
      ["unknown value", "zombie"],
      ["capitalized", "Alive"],
      ["uppercase", "DEAD"],
    ])("is null when it is an %s", (_case, status1) => {
      expect(parseSearchParams({ status1 })).toEqual(stateWith());
    });
  });

  describe.each([1, 2] as const)("c%i", (slot) => {
    it.each([
      ["non-numeric", "abc"],
      ["zero", "0"],
      ["negative", "-2"],
      ["decimal", "1.5"],
      ["above MAX_CHARACTER_ID", String(MAX_CHARACTER_ID + 1)],
    ])("is null when it is %s", (_case, id) => {
      expect(parseSearchParams({ [`c${slot}`]: id })).toEqual(stateWith());
    });
  });

  it("drops c2 when it is the same character as c1", () => {
    expect(parseSearchParams({ c1: "7", c2: "7" })).toEqual(
      stateWith({ 1: { selectedId: 7 } }),
    );
  });

  it("takes the first value of a repeated param", () => {
    const raw = { page1: ["3", "5"], name1: ["rick", "morty"] };

    expect(parseSearchParams(raw)).toEqual(
      stateWith({ 1: { page: 3, name: "rick" } }),
    );
  });

  it("ignores unknown params", () => {
    const raw = { foo: "bar", page3: "2", c: "5" };

    expect(parseSearchParams(raw)).toEqual(stateWith());
  });
});
