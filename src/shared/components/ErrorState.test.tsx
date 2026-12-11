import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useRouter } from "next/navigation";
import { useTransition, type TransitionStartFunction } from "react";

import { ErrorState } from "./ErrorState";

jest.mock("next/navigation", () => ({ useRouter: jest.fn() }));
jest.mock("react", () => {
  const actual = jest.requireActual<typeof import("react")>("react");
  return { ...actual, useTransition: jest.fn(actual.useTransition) };
});

const MESSAGE = "Couldn't load characters. Try again.";

function mockRouter() {
  const refresh = jest.fn();
  jest.mocked(useRouter).mockReturnValue({
    refresh,
  } as unknown as ReturnType<typeof useRouter>);
  return { refresh };
}

describe("ErrorState", () => {
  it("shows the message", () => {
    mockRouter();

    render(<ErrorState message={MESSAGE} />);

    expect(screen.getByRole("alert")).toHaveTextContent(MESSAGE);
  });

  it("refreshes the route when Retry is clicked", async () => {
    const user = userEvent.setup();
    const { refresh } = mockRouter();

    render(<ErrorState message={MESSAGE} />);
    await user.click(screen.getByRole("button", { name: "Retry" }));

    expect(refresh).toHaveBeenCalledTimes(1);
  });

  it("ignores clicks while a retry is pending", async () => {
    const user = userEvent.setup();
    const { refresh } = mockRouter();
    const runTransition: TransitionStartFunction = (callback) => {
      void callback();
    };
    jest.mocked(useTransition).mockReturnValueOnce([true, runTransition]);

    render(<ErrorState message={MESSAGE} />);
    const retry = screen.getByRole("button", { name: "Retry" });
    await user.click(retry);

    expect(retry).toHaveAttribute("aria-disabled", "true");
    expect(refresh).not.toHaveBeenCalled();
  });
});
