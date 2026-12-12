import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useTransition, type TransitionStartFunction } from "react";

import { mockNavigation } from "@/shared/testing/mockNavigation";

import type { CharacterSummary } from "../schemas/character.schema";

import { CharacterList } from "./CharacterList";

jest.mock("next/navigation", () => ({
  useRouter: jest.fn(),
  useSearchParams: jest.fn(),
}));
jest.mock("react", () => {
  const actual = jest.requireActual<typeof import("react")>("react");
  return { ...actual, useTransition: jest.fn(actual.useTransition) };
});

const CHARACTERS: CharacterSummary[] = [
  {
    id: 1,
    name: "Rick Sanchez",
    status: "Alive",
    species: "Human",
    image: "https://rickandmortyapi.com/api/character/avatar/1.jpeg",
  },
  {
    id: 2,
    name: "Morty Smith",
    status: "Alive",
    species: "Human",
    image: "https://rickandmortyapi.com/api/character/avatar/2.jpeg",
  },
  {
    id: 3,
    name: "Summer Smith",
    status: "Alive",
    species: "Human",
    image: "https://rickandmortyapi.com/api/character/avatar/3.jpeg",
  },
];

function card(name: string) {
  return screen.getByRole("button", { name: new RegExp(name) });
}

describe("CharacterList", () => {
  it("renders one card per character", () => {
    mockNavigation();

    render(<CharacterList slot={1} characters={CHARACTERS} />);

    expect(screen.getAllByRole("button")).toHaveLength(3);
  });

  it("presses the card selected in its slot", () => {
    mockNavigation("c1=1");

    render(<CharacterList slot={1} characters={CHARACTERS} />);

    expect(card("Rick Sanchez")).toHaveAttribute("aria-pressed", "true");
    expect(card("Morty Smith")).toHaveAttribute("aria-pressed", "false");
  });

  it("blocks the card selected in the other slot", () => {
    mockNavigation("c2=2");

    render(<CharacterList slot={1} characters={CHARACTERS} />);

    expect(card("Morty Smith")).toBeDisabled();
    expect(screen.getByText("Selected in #2")).toBeInTheDocument();
  });

  it("selects a character keeping the rest of the state", async () => {
    const user = userEvent.setup();
    const { push } = mockNavigation("page1=2&c2=2");

    render(<CharacterList slot={1} characters={CHARACTERS} />);
    await user.click(card("Rick Sanchez"));

    expect(push).toHaveBeenCalledTimes(1);
    expect(push).toHaveBeenCalledWith("/?page1=2&c1=1&c2=2", {
      scroll: false,
    });
  });

  it("marks the list busy and ignores clicks while a selection is pending", async () => {
    const user = userEvent.setup();
    const { push } = mockNavigation();
    const runTransition: TransitionStartFunction = (callback) => {
      void callback();
    };
    jest.mocked(useTransition).mockReturnValueOnce([true, runTransition]);

    render(<CharacterList slot={1} characters={CHARACTERS} />);
    await user.click(card("Rick Sanchez"));

    expect(screen.getByRole("list")).toHaveAttribute("aria-busy", "true");
    expect(push).not.toHaveBeenCalled();
  });
});
