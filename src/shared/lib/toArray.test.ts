import { toArray } from "./toArray";

describe("toArray", () => {
  it("wraps a single object in an array", () => {
    const item = { id: 1 };

    const result = toArray(item);

    expect(result).toEqual([{ id: 1 }]);
    expect(result[0]).toBe(item);
  });

  it("returns the same array when given an array", () => {
    const input = [{ id: 1 }, { id: 2 }];

    expect(toArray(input)).toBe(input);
  });
});
