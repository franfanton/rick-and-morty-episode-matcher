import { act, renderHook } from "@testing-library/react";
import { useRouter, useSearchParams } from "next/navigation";

import { applyChange, type ListChange } from "./searchParams";
import { useUrlState } from "./useUrlState";

jest.mock("next/navigation", () => ({
  useRouter: jest.fn(),
  useSearchParams: jest.fn(),
}));

function renderUrlState(query: string) {
  const router = { push: jest.fn(), replace: jest.fn() };
  jest
    .mocked(useRouter)
    .mockReturnValue(router as unknown as ReturnType<typeof useRouter>);
  jest
    .mocked(useSearchParams)
    .mockReturnValue(
      new URLSearchParams(query) as ReturnType<typeof useSearchParams>,
    );

  const { result } = renderHook(() => useUrlState());
  return { result, router };
}

describe("useUrlState", () => {
  it("reads the state from the search params", () => {
    const { result } = renderUrlState("page1=3&page1=7&c2=5");

    expect(result.current.state[1].page).toBe(3);
    expect(result.current.state[2].selectedId).toBe(5);
  });

  it("navigates with push and without scrolling by default", () => {
    const { result, router } = renderUrlState("c1=1");

    act(() => result.current.update(2, { type: "page", page: 2 }));

    expect(router.push).toHaveBeenCalledTimes(1);
    expect(router.push).toHaveBeenCalledWith("/?c1=1&page2=2", {
      scroll: false,
    });
    expect(router.replace).not.toHaveBeenCalled();
  });

  it("navigates with replace and without scrolling when asked to", () => {
    const { result, router } = renderUrlState("");

    act(() =>
      result.current.update(
        1,
        { type: "name", name: "rick" },
        { replace: true },
      ),
    );

    expect(router.replace).toHaveBeenCalledTimes(1);
    expect(router.replace).toHaveBeenCalledWith("/?name1=rick", {
      scroll: false,
    });
    expect(router.push).not.toHaveBeenCalled();
  });

  it("does not navigate when the change leaves the state untouched", () => {
    const { result, router } = renderUrlState("c1=1");

    act(() => result.current.update(2, { type: "select", id: 1 }));

    expect(router.push).not.toHaveBeenCalled();
    expect(router.replace).not.toHaveBeenCalled();
  });

  it("does not navigate when a new state produces the same URL", () => {
    const { result, router } = renderUrlState("name1=rick");
    const change: ListChange = { type: "name", name: " rick " };

    expect(applyChange(result.current.state, 1, change)).not.toBe(
      result.current.state,
    );

    act(() => result.current.update(1, change, { replace: true }));

    expect(router.push).not.toHaveBeenCalled();
    expect(router.replace).not.toHaveBeenCalled();
  });
});
