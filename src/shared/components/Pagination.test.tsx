import { render, screen } from "@testing-library/react";

import type { AppState, ListState } from "@/lib/searchParams";

import { Pagination } from "./Pagination";

const DEFAULT_LIST: ListState = {
  page: 1,
  name: null,
  status: null,
  selectedId: null,
};

function appState(list1: Partial<ListState>, list2: Partial<ListState> = {}) {
  const state: AppState = {
    1: { ...DEFAULT_LIST, ...list1 },
    2: { ...DEFAULT_LIST, ...list2 },
  };
  return state;
}

function linkHref(name: "Previous" | "Next") {
  return screen.getByRole("link", { name }).getAttribute("href");
}

describe("Pagination", () => {
  it("renders a labeled navigation with the current page", () => {
    render(<Pagination slot={1} state={appState({})} pages={5} />);

    expect(
      screen.getByRole("navigation", { name: "Character #1 pagination" }),
    ).toHaveTextContent("Page 1 of 5");
  });

  it("has no Previous link on the first page", () => {
    render(<Pagination slot={1} state={appState({})} pages={5} />);

    expect(
      screen.queryByRole("link", { name: "Previous" }),
    ).not.toBeInTheDocument();
    expect(linkHref("Next")).toBe("/?page1=2");
  });

  it("has no Next link on the last page", () => {
    render(<Pagination slot={1} state={appState({ page: 5 })} pages={5} />);

    expect(
      screen.queryByRole("link", { name: "Next" }),
    ).not.toBeInTheDocument();
    expect(linkHref("Previous")).toBe("/?page1=4");
  });

  it("keeps the rest of the state in the links", () => {
    const state = appState(
      { page: 2, name: "rick & morty", status: "alive" },
      { page: 3, selectedId: 5 },
    );

    render(<Pagination slot={1} state={state} pages={5} />);

    expect(linkHref("Previous")).toBe(
      "/?name1=rick+%26+morty&status1=alive&page2=3&c2=5",
    );
    expect(linkHref("Next")).toBe(
      "/?page1=3&name1=rick+%26+morty&status1=alive&page2=3&c2=5",
    );
  });

  it("only changes the page of its own slot", () => {
    const state = appState({ selectedId: 1 }, { page: 3 });

    render(<Pagination slot={2} state={state} pages={4} />);

    expect(
      screen.getByRole("navigation", { name: "Character #2 pagination" }),
    ).toBeInTheDocument();
    expect(linkHref("Next")).toBe("/?c1=1&page2=4");
  });

  it("has no links when there is a single page", () => {
    render(<Pagination slot={1} state={appState({})} pages={1} />);

    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });
});
