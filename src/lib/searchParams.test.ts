import {
  MAX_CHARACTER_ID,
  MAX_PAGE,
  MAX_SEARCH_LENGTH,
} from "@/config/constants";

import {
  applyChange,
  buildHref,
  normalizeName,
  parseSearchParams,
  toSearchParams,
  type AppState,
  type ListChange,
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

describe("applyChange", () => {
  it("changes the page and keeps filters and selection", () => {
    const state = stateWith({
      1: { name: "rick", status: "alive", selectedId: 1 },
    });

    expect(applyChange(state, 1, { type: "page", page: 4 })).toEqual(
      stateWith({
        1: { page: 4, name: "rick", status: "alive", selectedId: 1 },
      }),
    );
  });

  it.each<[string, ListChange]>([
    ["name", { type: "name", name: "morty" }],
    ["status", { type: "status", status: "dead" }],
    ["clearFilters", { type: "clearFilters" }],
  ])(
    "goes back to page 1 and keeps the selection on a %s change",
    (_case, change) => {
      const state = stateWith({ 1: { page: 3, selectedId: 1 } });

      const next = applyChange(state, 1, change);

      expect(next[1].page).toBe(1);
      expect(next[1].selectedId).toBe(1);
    },
  );

  describe("name", () => {
    it("sets the search name", () => {
      expect(
        applyChange(stateWith(), 1, { type: "name", name: "rick" }),
      ).toEqual(stateWith({ 1: { name: "rick" } }));
    });

    it.each([
      ["empty", ""],
      ["only spaces", "   "],
    ])("removes the filter when it is %s", (_case, name) => {
      const state = stateWith({ 1: { name: "rick" } });

      expect(applyChange(state, 1, { type: "name", name })).toEqual(
        stateWith(),
      );
    });

    it("trims surrounding spaces", () => {
      expect(
        applyChange(stateWith(), 1, { type: "name", name: "  rick  " }),
      ).toEqual(stateWith({ 1: { name: "rick" } }));
    });

    it("is cut to MAX_SEARCH_LENGTH when it is too long", () => {
      const name = "a".repeat(MAX_SEARCH_LENGTH + 10);

      expect(applyChange(stateWith(), 1, { type: "name", name })).toEqual(
        stateWith({ 1: { name: "a".repeat(MAX_SEARCH_LENGTH) } }),
      );
    });

    it("does not end with a space when the cut falls on one", () => {
      const name = `${"a".repeat(MAX_SEARCH_LENGTH - 1)} b`;

      expect(applyChange(stateWith(), 1, { type: "name", name })).toEqual(
        stateWith({ 1: { name: "a".repeat(MAX_SEARCH_LENGTH - 1) } }),
      );
    });
  });

  describe("status", () => {
    it("sets the status filter", () => {
      expect(
        applyChange(stateWith(), 1, { type: "status", status: "dead" }),
      ).toEqual(stateWith({ 1: { status: "dead" } }));
    });

    it("removes the filter when it is null (All)", () => {
      const state = stateWith({ 1: { status: "dead" } });

      expect(applyChange(state, 1, { type: "status", status: null })).toEqual(
        stateWith(),
      );
    });
  });

  it("clears name and status on clearFilters", () => {
    const state = stateWith({ 1: { name: "rick", status: "alive" } });

    expect(applyChange(state, 1, { type: "clearFilters" })).toEqual(
      stateWith(),
    );
  });

  describe("select", () => {
    it("selects a new character without changing the page", () => {
      const state = stateWith({ 1: { page: 3 } });

      expect(applyChange(state, 1, { type: "select", id: 5 })).toEqual(
        stateWith({ 1: { page: 3, selectedId: 5 } }),
      );
    });

    it("changes nothing when the character is selected in the other slot", () => {
      const state = stateWith({ 1: { selectedId: 1 }, 2: { selectedId: 2 } });

      expect(applyChange(state, 1, { type: "select", id: 2 })).toBe(state);
    });

    it("deselects when the character is already selected in the slot", () => {
      const state = stateWith({ 1: { selectedId: 1 } });

      expect(applyChange(state, 1, { type: "select", id: 1 })).toEqual(
        stateWith(),
      );
    });

    it("deselects with null even when the other slot has no selection", () => {
      const state = stateWith({ 1: { selectedId: 1 } });

      expect(applyChange(state, 1, { type: "select", id: null })).toEqual(
        stateWith(),
      );
    });
  });

  it("never touches the other slot", () => {
    const state = stateWith({
      1: { page: 2, name: "rick", status: "alive", selectedId: 1 },
    });

    const next = applyChange(state, 2, { type: "name", name: "morty" });

    expect(next[1]).toBe(state[1]);
  });
});

describe("toSearchParams", () => {
  it("returns no params for the default state", () => {
    expect(toSearchParams(stateWith()).toString()).toBe("");
  });

  it("omits the default values", () => {
    const state = stateWith({ 1: { page: 3 }, 2: { selectedId: 5 } });

    expect(toSearchParams(state).toString()).toBe("page1=3&c2=5");
  });

  it("round-trips through parseSearchParams", () => {
    const state = stateWith({
      1: { page: 3, name: "rick sanchez", status: "alive", selectedId: 1 },
      2: { page: 2, name: "morty", status: "unknown", selectedId: 2 },
    });

    const raw = Object.fromEntries(toSearchParams(state));

    expect(parseSearchParams(raw)).toEqual(state);
  });
});

describe("buildHref", () => {
  it("returns the root path for the default state", () => {
    expect(buildHref(stateWith())).toBe("/");
  });

  it("returns the root path with the query string", () => {
    const state = stateWith({
      1: { page: 2, name: "rick" },
      2: { status: "dead" },
    });

    expect(buildHref(state)).toBe("/?page1=2&name1=rick&status2=dead");
  });

  it("encodes values so they cannot inject other params", () => {
    const state = stateWith({ 1: { name: "rick & morty" } });

    expect(buildHref(state)).toBe("/?name1=rick+%26+morty");
  });
});

describe("normalizeName", () => {
  it("returns null for an empty or blank name", () => {
    expect(normalizeName("")).toBeNull();
    expect(normalizeName("   ")).toBeNull();
  });

  it("trims surrounding spaces", () => {
    expect(normalizeName("  rick  ")).toBe("rick");
  });

  it("does not leave a trailing space when cutting to MAX_SEARCH_LENGTH", () => {
    const name = `${"a".repeat(MAX_SEARCH_LENGTH - 1)} bbb`;

    expect(normalizeName(name)).toBe("a".repeat(MAX_SEARCH_LENGTH - 1));
  });

  it("is idempotent", () => {
    const name = `  ${"a".repeat(MAX_SEARCH_LENGTH - 1)} bbb`;
    const once = normalizeName(name);

    expect(once).not.toBeNull();
    expect(normalizeName(once ?? "")).toBe(once);
  });
});
