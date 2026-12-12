import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useId, useTransition, type TransitionStartFunction } from "react";

import type { Slot } from "@/lib/searchParams";
import { mockNavigation } from "@/shared/testing/mockNavigation";

import type { SelectedCharacter } from "../lib/selectedCharacter";

import { SelectedCharacterBar } from "./SelectedCharacterBar";

jest.mock("next/navigation", () => ({
  useRouter: jest.fn(),
  useSearchParams: jest.fn(),
}));
jest.mock("react", () => {
  const actual = jest.requireActual<typeof import("react")>("react");
  return { ...actual, useTransition: jest.fn(actual.useTransition) };
});

type PanelProps = {
  slot: Slot;
  selection: SelectedCharacter;
};

function Panel({ slot, selection }: PanelProps) {
  const titleId = useId();

  return (
    <section>
      <h2 id={titleId} tabIndex={-1}>
        Character #{slot}
      </h2>
      <SelectedCharacterBar
        slot={slot}
        selection={selection}
        focusTargetId={titleId}
      />
    </section>
  );
}

describe("SelectedCharacterBar", () => {
  it("shows the empty state without a clear button", () => {
    mockNavigation();

    render(<Panel slot={1} selection={{ status: "none" }} />);

    expect(screen.getByText("No character selected")).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("shows the selected character with a clear button", () => {
    mockNavigation("c1=1");

    render(
      <Panel slot={1} selection={{ status: "found", name: "Rick Sanchez" }} />,
    );

    expect(screen.getByText("Selected: Rick Sanchez")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Clear selection in Character #1" }),
    ).toBeInTheDocument();
  });

  it("clears the selection and keeps the rest of the state", async () => {
    const user = userEvent.setup();
    const { push } = mockNavigation("page1=3&c1=1&c2=2");

    render(
      <Panel slot={1} selection={{ status: "found", name: "Rick Sanchez" }} />,
    );
    await user.click(
      screen.getByRole("button", { name: "Clear selection in Character #1" }),
    );

    expect(push).toHaveBeenCalledTimes(1);
    expect(push).toHaveBeenCalledWith("/?page1=3&c2=2", { scroll: false });
  });

  it("moves focus to the panel title after clearing", async () => {
    const user = userEvent.setup();
    mockNavigation("c1=1");

    render(
      <Panel slot={1} selection={{ status: "found", name: "Rick Sanchez" }} />,
    );
    await user.click(
      screen.getByRole("button", { name: "Clear selection in Character #1" }),
    );

    expect(screen.getByRole("heading", { name: "Character #1" })).toHaveFocus();
  });

  it("shows the not found state and lets the selection be cleared", async () => {
    const user = userEvent.setup();
    const { push } = mockNavigation("c1=1&c2=99");

    render(<Panel slot={2} selection={{ status: "not-found" }} />);
    await user.click(
      screen.getByRole("button", { name: "Clear selection in Character #2" }),
    );

    expect(screen.getByText("Character not found")).toBeInTheDocument();
    expect(push).toHaveBeenCalledWith("/?c1=1", { scroll: false });
    expect(screen.getByRole("heading", { name: "Character #2" })).toHaveFocus();
  });

  it("shows the error state without a clear button", () => {
    mockNavigation("c1=1");

    render(<Panel slot={1} selection={{ status: "error" }} />);

    expect(
      screen.getByText("Couldn't load the selected character."),
    ).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("ignores clicks while the clearing is pending", async () => {
    const user = userEvent.setup();
    const { push } = mockNavigation("c1=1");
    const runTransition: TransitionStartFunction = (callback) => {
      void callback();
    };
    jest.mocked(useTransition).mockReturnValueOnce([true, runTransition]);

    render(
      <Panel slot={1} selection={{ status: "found", name: "Rick Sanchez" }} />,
    );
    const clear = screen.getByRole("button", {
      name: "Clear selection in Character #1",
    });
    await user.click(clear);

    expect(clear).toHaveAttribute("aria-disabled", "true");
    expect(push).not.toHaveBeenCalled();
    expect(clear).toHaveFocus();
  });
});
