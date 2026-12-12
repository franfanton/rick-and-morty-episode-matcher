import { render, screen } from "@testing-library/react";

import type { AppState, ListState } from "@/lib/searchParams";
import { mockNavigation } from "@/shared/testing/mockNavigation";

import type { CharacterPage } from "../schemas/character.schema";

import { CharacterResults } from "./CharacterResults";

jest.mock("next/navigation", () => ({
  useRouter: jest.fn(),
  useSearchParams: jest.fn(),
}));

const DEFAULT_LIST: ListState = {
  page: 1,
  name: null,
  status: null,
  selectedId: null,
};

const PAGE: CharacterPage = {
  info: {
    count: 826,
    pages: 42,
    next: "https://rickandmortyapi.com/api/character?page=2",
    prev: null,
  },
  results: [
    {
      id: 1,
      name: "Rick Sanchez",
      status: "Alive",
      species: "Human",
      image: "https://rickandmortyapi.com/api/character/avatar/1.jpeg",
      episode: ["https://rickandmortyapi.com/api/episode/1"],
    },
  ],
};

function appState(list1: Partial<ListState>, list2: Partial<ListState> = {}) {
  const state: AppState = {
    1: { ...DEFAULT_LIST, ...list1 },
    2: { ...DEFAULT_LIST, ...list2 },
  };
  return state;
}

describe("CharacterResults", () => {
  beforeEach(() => {
    mockNavigation();
  });

  it("renders the list and the pagination", () => {
    render(
      <CharacterResults
        slot={1}
        state={appState({})}
        result={{ status: "ok", data: PAGE }}
      />,
    );

    expect(
      screen.getByRole("button", { name: /Rick Sanchez/ }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("navigation", { name: "Character #1 pagination" }),
    ).toHaveTextContent("Page 1 of 42");
  });

  it("shows no results for the search and status with a link to clear the filters", () => {
    const state = appState(
      { name: "rick & morty", status: "alive", selectedId: 1 },
      { selectedId: 5 },
    );

    render(
      <CharacterResults
        slot={1}
        state={state}
        result={{ status: "not-found" }}
      />,
    );

    expect(
      screen.getByText(
        'No characters found for "rick & morty" with status Alive',
      ),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Clear filters" })).toHaveAttribute(
      "href",
      "/?c1=1&c2=5",
    );
  });

  it("shows no results for the search when only the name is set", () => {
    render(
      <CharacterResults
        slot={1}
        state={appState({ name: "rick" })}
        result={{ status: "not-found" }}
      />,
    );

    expect(
      screen.getByText('No characters found for "rick"'),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Clear filters" })).toHaveAttribute(
      "href",
      "/",
    );
  });

  it("shows no results without a link when there are no filters", () => {
    render(
      <CharacterResults
        slot={1}
        state={appState({})}
        result={{ status: "not-found" }}
      />,
    );

    expect(screen.getByText("No characters found")).toBeInTheDocument();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("offers to clear the filters when only the status is set", () => {
    render(
      <CharacterResults
        slot={1}
        state={appState({ status: "dead" })}
        result={{ status: "not-found" }}
      />,
    );

    expect(
      screen.getByText("No characters found with status Dead"),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Clear filters" })).toHaveAttribute(
      "href",
      "/",
    );
  });

  it("shows that the page doesn't exist with a link to page 1", () => {
    render(
      <CharacterResults
        slot={1}
        state={appState({ page: 3, name: "rick", selectedId: 1 })}
        result={{ status: "not-found" }}
      />,
    );

    expect(screen.getByText("This page doesn't exist")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Go to page 1" })).toHaveAttribute(
      "href",
      "/?name1=rick&c1=1",
    );
  });

  it("shows the error with a retry button", () => {
    render(
      <CharacterResults
        slot={1}
        state={appState({})}
        result={{ status: "error" }}
      />,
    );

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Couldn't load characters. Try again.",
    );
    expect(screen.getByRole("button", { name: "Retry" })).toBeInTheDocument();
  });
});
