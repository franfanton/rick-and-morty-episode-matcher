import { fireEvent, render, screen } from "@testing-library/react";

import { CharacterAvatar } from "./CharacterAvatar";

const RICK_IMAGE = "https://rickandmortyapi.com/api/character/avatar/1.jpeg";

describe("CharacterAvatar", () => {
  it("renders the image without the fallback before any event", () => {
    render(<CharacterAvatar src={RICK_IMAGE} name="Rick Sanchez" />);

    expect(screen.getByRole("presentation")).toBeInTheDocument();
    expect(screen.queryByText("R")).not.toBeInTheDocument();
  });

  it("shows the initial instead of the image when it fails to load", () => {
    render(<CharacterAvatar src={RICK_IMAGE} name="Rick Sanchez" />);

    fireEvent.error(screen.getByRole("presentation"));

    expect(screen.getByText("R")).toBeInTheDocument();
    expect(screen.queryByRole("presentation")).not.toBeInTheDocument();
  });
});
