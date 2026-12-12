import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useTransition, type TransitionStartFunction } from "react";

import { mockNavigation } from "@/shared/testing/mockNavigation";

import { StatusFilter } from "./StatusFilter";

jest.mock("next/navigation", () => ({
  useRouter: jest.fn(),
  useSearchParams: jest.fn(),
}));
jest.mock("react", () => {
  const actual = jest.requireActual<typeof import("react")>("react");
  return { ...actual, useTransition: jest.fn(actual.useTransition) };
});

function radio(name: string) {
  return screen.getByRole("radio", { name });
}

describe("StatusFilter", () => {
  it("is a radiogroup with the four options and All checked by default", () => {
    mockNavigation();

    render(<StatusFilter slot={1} />);

    const group = screen.getByRole("radiogroup", {
      name: "Filter Character #1 by status",
    });
    expect(group).toBeInTheDocument();
    expect(screen.getAllByRole("radio").map((r) => r.textContent)).toEqual([
      "All",
      "Alive",
      "Dead",
      "Unknown",
    ]);
    expect(radio("All")).toBeChecked();
    expect(radio("Alive")).not.toBeChecked();
    expect(radio("Dead")).not.toBeChecked();
    expect(radio("Unknown")).not.toBeChecked();
  });

  it("checks the status from the URL", () => {
    mockNavigation("status1=dead");

    render(<StatusFilter slot={1} />);

    expect(radio("Dead")).toBeChecked();
    expect(radio("All")).not.toBeChecked();
  });

  it("navigates with push to page 1 keeping the rest of the state", async () => {
    const user = userEvent.setup();
    const { push, replace } = mockNavigation("page1=3&name1=rick&c1=1&c2=2");

    render(<StatusFilter slot={1} />);
    await user.click(radio("Dead"));

    expect(push).toHaveBeenCalledTimes(1);
    expect(push).toHaveBeenCalledWith("/?name1=rick&status1=dead&c1=1&c2=2", {
      scroll: false,
    });
    expect(replace).not.toHaveBeenCalled();
  });

  it("removes the status param when All is chosen", async () => {
    const user = userEvent.setup();
    const { push } = mockNavigation("status1=alive&c1=1");

    render(<StatusFilter slot={1} />);
    await user.click(radio("All"));

    expect(push).toHaveBeenCalledWith("/?c1=1", { scroll: false });
  });

  it("filters its own slot", async () => {
    const user = userEvent.setup();
    const { push } = mockNavigation();

    render(<StatusFilter slot={2} />);
    await user.click(radio("Alive"));

    expect(
      screen.getByRole("radiogroup", { name: "Filter Character #2 by status" }),
    ).toBeInTheDocument();
    expect(push).toHaveBeenCalledWith("/?status2=alive", { scroll: false });
  });

  it("only lets the checked option be reached with Tab", async () => {
    const user = userEvent.setup();
    mockNavigation("status1=dead");

    render(<StatusFilter slot={1} />);
    await user.tab();

    expect(radio("Dead")).toHaveFocus();
    expect(radio("Dead")).toHaveAttribute("tabindex", "0");
    expect(radio("All")).toHaveAttribute("tabindex", "-1");
    expect(radio("Alive")).toHaveAttribute("tabindex", "-1");
    expect(radio("Unknown")).toHaveAttribute("tabindex", "-1");
  });

  it.each([
    ["ArrowRight", "Dead", "/?status1=dead"],
    ["ArrowDown", "Dead", "/?status1=dead"],
    ["ArrowLeft", "All", "/"],
    ["ArrowUp", "All", "/"],
  ])(
    "%s from Alive focuses and chooses %s",
    async (key, expectedOption, expectedHref) => {
      const user = userEvent.setup();
      const { push } = mockNavigation("status1=alive");

      render(<StatusFilter slot={1} />);
      await user.tab();
      await user.keyboard(`{${key}}`);

      expect(radio(expectedOption)).toHaveFocus();
      expect(push).toHaveBeenCalledTimes(1);
      expect(push).toHaveBeenCalledWith(expectedHref, { scroll: false });
    },
  );

  it.each([
    ["status1=unknown", "ArrowRight", "All", "/"],
    ["", "ArrowLeft", "Unknown", "/?status1=unknown"],
  ])(
    "wraps around from '%s' with %s to %s",
    async (query, key, expectedOption, expectedHref) => {
      const user = userEvent.setup();
      const { push } = mockNavigation(query);

      render(<StatusFilter slot={1} />);
      await user.tab();
      await user.keyboard(`{${key}}`);

      expect(radio(expectedOption)).toHaveFocus();
      expect(push).toHaveBeenCalledWith(expectedHref, { scroll: false });
    },
  );

  it("still navigates while a previous navigation is pending", async () => {
    const user = userEvent.setup();
    const { push } = mockNavigation();
    const runTransition: TransitionStartFunction = (callback) => {
      void callback();
    };
    jest.mocked(useTransition).mockReturnValueOnce([true, runTransition]);

    render(<StatusFilter slot={1} />);
    await user.click(radio("Dead"));

    expect(push).toHaveBeenCalledWith("/?status1=dead", { scroll: false });
  });
});
