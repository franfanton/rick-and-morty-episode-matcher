import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import ErrorPage from "./error";

describe("ErrorPage", () => {
  it("shows the message", () => {
    render(<ErrorPage error={new Error("boom")} retry={jest.fn()} />);

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Something went wrong.",
    );
  });

  it("retries when Retry is clicked", async () => {
    const user = userEvent.setup();
    const retry = jest.fn();

    render(<ErrorPage error={new Error("boom")} retry={retry} />);
    await user.click(screen.getByRole("button", { name: "Retry" }));

    expect(retry).toHaveBeenCalledTimes(1);
  });
});
