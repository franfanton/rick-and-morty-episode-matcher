import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { setupFakeBroadcastChannel } from "@/shared/testing/fakeBroadcastChannel";
import { setupFetchMock } from "@/shared/testing/setupFetchMock";

import { ThemeToggle } from "./ThemeToggle";

const { fetchMock } = setupFetchMock();
const { openChannels } = setupFakeBroadcastChannel();

function radio(name: string) {
  return screen.getByRole("radio", { name });
}

function openAnotherTab() {
  const channel = new BroadcastChannel("theme");
  const received: unknown[] = [];
  channel.onmessage = (event) => received.push(event.data);
  return {
    received,
    send: (message: unknown) => act(() => channel.postMessage(message)),
  };
}

describe("ThemeToggle", () => {
  beforeEach(() => {
    fetchMock.mockResolvedValue({ ok: true } as Response);
  });

  afterEach(() => {
    jest.restoreAllMocks();
    document.documentElement.removeAttribute("data-theme");
    document.cookie = "theme=; Path=/; Max-Age=0";
  });

  it("is a radiogroup named Theme with the three options in order", () => {
    render(<ThemeToggle initialPreference="system" />);

    expect(
      screen.getByRole("radiogroup", { name: "Theme" }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("radio").map((r) => r.textContent)).toEqual([
      "Light",
      "Dark",
      "System",
    ]);
  });

  it.each([
    ["light", "Light"],
    ["dark", "Dark"],
    ["system", "System"],
  ] as const)("starts with %s checked", (initialPreference, option) => {
    render(<ThemeToggle initialPreference={initialPreference} />);

    expect(screen.getByRole("radio", { checked: true })).toBe(radio(option));
  });

  it("applies, stores and saves the chosen theme", async () => {
    const user = userEvent.setup();
    render(<ThemeToggle initialPreference="system" />);

    await user.click(radio("Dark"));

    expect(radio("Dark")).toBeChecked();
    expect(document.documentElement).toHaveAttribute("data-theme", "dark");
    expect(document.cookie).toBe("theme=dark");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/theme",
      expect.objectContaining({ body: '{"preference":"dark"}' }),
    );
  });

  it("goes back to following the system", async () => {
    const user = userEvent.setup();
    render(<ThemeToggle initialPreference="system" />);

    await user.click(radio("Light"));
    await user.click(radio("System"));

    expect(radio("System")).toBeChecked();
    expect(document.documentElement).not.toHaveAttribute("data-theme");
    expect(document.cookie).toBe("");
  });

  it("chooses with the arrow keys, keeping the focus in the control", async () => {
    const user = userEvent.setup();
    render(<ThemeToggle initialPreference="light" />);

    await user.tab();
    await user.keyboard("{ArrowRight}");

    expect(radio("Dark")).toHaveFocus();
    expect(radio("Dark")).toBeChecked();
    expect(document.documentElement).toHaveAttribute("data-theme", "dark");
  });

  it("doesn't touch the URL or the history", async () => {
    const user = userEvent.setup();
    const pushState = jest.spyOn(window.history, "pushState");
    const replaceState = jest.spyOn(window.history, "replaceState");
    render(<ThemeToggle initialPreference="system" />);

    await user.click(radio("Dark"));

    expect(pushState).not.toHaveBeenCalled();
    expect(replaceState).not.toHaveBeenCalled();
  });

  it("works when the browser blocks cookies", async () => {
    const user = userEvent.setup();
    jest.spyOn(document, "cookie", "set").mockImplementation(() => {
      throw new DOMException("Blocked", "SecurityError");
    });
    render(<ThemeToggle initialPreference="system" />);

    await user.click(radio("Dark"));

    expect(radio("Dark")).toBeChecked();
    expect(document.documentElement).toHaveAttribute("data-theme", "dark");
  });

  it("works when the request fails, without showing or logging anything", async () => {
    const user = userEvent.setup();
    fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));
    render(<ThemeToggle initialPreference="system" />);

    await user.click(radio("Dark"));

    expect(radio("Dark")).toBeChecked();
    expect(document.cookie).toBe("theme=dark");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(console.error).not.toHaveBeenCalled();
  });

  it("tells the other tabs about the choice", async () => {
    const user = userEvent.setup();
    const otherTab = openAnotherTab();
    render(<ThemeToggle initialPreference="system" />);

    await user.click(radio("Dark"));

    expect(otherTab.received).toEqual(["dark"]);
  });

  it("follows a choice made in another tab without saving it again", () => {
    const otherTab = openAnotherTab();
    render(<ThemeToggle initialPreference="light" />);

    otherTab.send("dark");

    expect(radio("Dark")).toBeChecked();
    expect(document.documentElement).toHaveAttribute("data-theme", "dark");
    expect(document.cookie).toBe("");
    expect(fetchMock).not.toHaveBeenCalled();
    expect(otherTab.received).toEqual([]);
  });

  it("treats an invalid message from another tab as system", () => {
    const otherTab = openAnotherTab();
    render(<ThemeToggle initialPreference="dark" />);

    otherTab.send("blue");

    expect(radio("System")).toBeChecked();
    expect(document.documentElement).not.toHaveAttribute("data-theme");
  });

  it("closes its channel when it unmounts", () => {
    const { unmount } = render(<ThemeToggle initialPreference="system" />);
    expect(openChannels()).toBe(1);

    unmount();

    expect(openChannels()).toBe(0);
  });
});
