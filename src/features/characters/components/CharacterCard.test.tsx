import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import type { Character } from "../schemas/character.schema";

import { CharacterCard } from "./CharacterCard";

const RICK: Character = {
  id: 1,
  name: "Rick Sanchez",
  status: "Alive",
  species: "Human",
  image: "https://rickandmortyapi.com/api/character/avatar/1.jpeg",
  episode: [],
};

function renderCard(
  overrides: Partial<React.ComponentProps<typeof CharacterCard>> = {},
) {
  const onSelect = jest.fn();
  render(
    <CharacterCard
      character={RICK}
      isSelected={false}
      blockedBySlot={null}
      onSelect={onSelect}
      {...overrides}
    />,
  );
  return {
    onSelect,
    card: screen.getByRole("button", { name: /Rick Sanchez/ }),
  };
}

describe("CharacterCard", () => {
  it("shows the name, status and species as text", () => {
    renderCard();

    expect(screen.getByText("Rick Sanchez")).toBeInTheDocument();
    expect(screen.getByText("Alive")).toBeInTheDocument();
    expect(screen.getByText("Human")).toBeInTheDocument();
  });

  it("shows the full name as a tooltip", () => {
    const { card } = renderCard();

    expect(screen.getByText("Rick Sanchez")).toHaveAttribute(
      "title",
      "Rick Sanchez",
    );
    expect(card).not.toHaveAccessibleDescription();
  });

  it("renders the image as decorative", () => {
    renderCard();

    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  it("is not pressed when not selected", () => {
    const { card } = renderCard();

    expect(card).toHaveAttribute("aria-pressed", "false");
  });

  it("is pressed when selected", () => {
    const { card } = renderCard({ isSelected: true });

    expect(card).toHaveAttribute("aria-pressed", "true");
  });

  it("calls onSelect with the character id when clicked", async () => {
    const user = userEvent.setup();
    const { card, onSelect } = renderCard();

    await user.click(card);

    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect).toHaveBeenCalledWith(1);
  });

  it("is disabled and labeled when selected in the other slot", async () => {
    const user = userEvent.setup();
    const { card, onSelect } = renderCard({ blockedBySlot: 2 });

    expect(card).toBeDisabled();
    expect(screen.getByText("Selected in #2")).toBeInTheDocument();

    await user.click(card);

    expect(onSelect).not.toHaveBeenCalled();
  });

  it("has no blocked label when not selected in the other slot", () => {
    renderCard();

    expect(screen.queryByText(/Selected in/)).not.toBeInTheDocument();
  });
});
