import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { mockNavigation } from "@/shared/testing/mockNavigation";

import { CharacterSearch } from "./CharacterSearch";

jest.mock("next/navigation", () => ({
  useRouter: jest.fn(),
  useSearchParams: jest.fn(),
}));

function setupUser() {
  return userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
}

function searchbox(slot: 1 | 2 = 1) {
  return screen.getByRole("searchbox", {
    name: `Search by name in Character #${slot}`,
  });
}

function advance(ms: number) {
  act(() => {
    jest.advanceTimersByTime(ms);
  });
}

describe("CharacterSearch", () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it("is a labelled searchbox with a placeholder and a max length", () => {
    mockNavigation();

    render(<CharacterSearch slot={1} />);

    expect(searchbox()).toHaveAttribute("placeholder", "Search by name");
    expect(searchbox()).toHaveAttribute("maxlength", "50");
  });

  it("starts with the name from the URL", () => {
    mockNavigation("name1=rick");

    render(<CharacterSearch slot={1} />);

    expect(searchbox()).toHaveValue("rick");
  });

  it("navigates once with replace after the debounce, back to page 1", async () => {
    const user = setupUser();
    const { push, replace } = mockNavigation("page1=3&c2=2");

    render(<CharacterSearch slot={1} />);
    await user.type(searchbox(), "rick");
    advance(399);

    expect(replace).not.toHaveBeenCalled();

    advance(1);

    expect(replace).toHaveBeenCalledTimes(1);
    expect(replace).toHaveBeenCalledWith("/?name1=rick&c2=2", {
      scroll: false,
    });
    expect(push).not.toHaveBeenCalled();
  });

  it("searches in its own slot", async () => {
    const user = setupUser();
    const { replace } = mockNavigation();

    render(<CharacterSearch slot={2} />);
    await user.type(searchbox(2), "morty");
    advance(400);

    expect(replace).toHaveBeenCalledWith("/?name2=morty", { scroll: false });
  });

  it("encodes the name so it cannot inject other params", async () => {
    const user = setupUser();
    const { replace } = mockNavigation();

    render(<CharacterSearch slot={1} />);
    await user.type(searchbox(), "rick & morty");
    advance(400);

    expect(replace).toHaveBeenCalledWith("/?name1=rick+%26+morty", {
      scroll: false,
    });
    const href = String(replace.mock.calls[0]?.[0]);
    const searchParams = new URL(href, "http://localhost").searchParams;
    expect(searchParams.get("name1")).toBe("rick & morty");
    expect([...searchParams.keys()]).toEqual(["name1"]);
  });

  it("removes the name param when the text is cleared", async () => {
    const user = setupUser();
    const { replace } = mockNavigation("name1=rick&page1=2");

    render(<CharacterSearch slot={1} />);
    await user.clear(searchbox());
    advance(400);

    expect(replace).toHaveBeenCalledWith("/", { scroll: false });
  });

  it("keeps a URL change made while the debounce was running", async () => {
    const user = setupUser();
    mockNavigation();

    const { rerender } = render(<CharacterSearch slot={1} />);
    await user.type(searchbox(), "rick");
    const { replace } = mockNavigation("c1=1");
    rerender(<CharacterSearch slot={1} />);
    advance(400);

    expect(replace).toHaveBeenCalledTimes(1);
    expect(replace).toHaveBeenCalledWith("/?name1=rick&c1=1", {
      scroll: false,
    });
  });

  it("shows a name that changed in the URL from outside the search", () => {
    mockNavigation("name1=rick");

    const { rerender } = render(<CharacterSearch slot={1} />);
    const { push, replace } = mockNavigation();
    rerender(<CharacterSearch slot={1} />);
    advance(400);

    expect(searchbox()).toHaveValue("");
    expect(replace).not.toHaveBeenCalled();
    expect(push).not.toHaveBeenCalled();
  });

  it("keeps typing when its own navigation lands", async () => {
    const user = setupUser();
    mockNavigation();

    const { rerender } = render(<CharacterSearch slot={1} />);
    await user.type(searchbox(), "rick");
    advance(400);
    await user.type(searchbox(), " s");
    mockNavigation("name1=rick");
    rerender(<CharacterSearch slot={1} />);

    expect(searchbox()).toHaveValue("rick s");
  });

  it("does not navigate on mount, keeping the page", () => {
    const { push, replace } = mockNavigation("page1=2");

    render(<CharacterSearch slot={1} />);
    advance(400);

    expect(replace).not.toHaveBeenCalled();
    expect(push).not.toHaveBeenCalled();
  });

  it("does not navigate with a name that comes from the URL on mount", () => {
    const { push, replace } = mockNavigation("name1=rick&page1=2");

    render(<CharacterSearch slot={1} />);
    advance(400);

    expect(searchbox()).toHaveValue("rick");
    expect(replace).not.toHaveBeenCalled();
    expect(push).not.toHaveBeenCalled();
  });

  it("does not navigate when the back button brings a name and a page", () => {
    mockNavigation();

    const { rerender } = render(<CharacterSearch slot={1} />);
    const { push, replace } = mockNavigation("name1=rick&page1=3");
    rerender(<CharacterSearch slot={1} />);
    advance(400);

    expect(searchbox()).toHaveValue("rick");
    expect(replace).not.toHaveBeenCalled();
    expect(push).not.toHaveBeenCalled();
  });

  it("does not navigate when unmounted before the debounce ends", async () => {
    const user = setupUser();
    const { replace } = mockNavigation();

    const { unmount } = render(<CharacterSearch slot={1} />);
    await user.type(searchbox(), "rick");
    unmount();
    advance(400);

    expect(replace).not.toHaveBeenCalled();
  });
});
