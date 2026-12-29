import type { ThemePreference } from "./themePreference";
import { createThemeSaveQueue } from "./themeSaveQueue";

type PendingRequest = { resolve: () => void; reject: (error: Error) => void };

function flushPromises() {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

function setup() {
  const calls: string[] = [];
  const pending: PendingRequest[] = [];

  const save = jest.fn((preference: ThemePreference) => {
    calls.push(`save ${preference}`);
    return new Promise<void>((resolve, reject) => {
      pending.push({ resolve, reject });
    });
  });
  const writeCookie = jest.fn((preference: ThemePreference) => {
    calls.push(`cookie ${preference}`);
  });

  function nextRequest(): PendingRequest {
    const request = pending.shift();
    if (!request) throw new Error("There is no request in flight");
    return request;
  }

  async function respond() {
    nextRequest().resolve();
    await flushPromises();
  }

  async function fail() {
    nextRequest().reject(new Error("Network error"));
    await flushPromises();
  }

  const enqueue = createThemeSaveQueue({ save, writeCookie });
  return { enqueue, calls, respond, fail };
}

describe("createThemeSaveQueue", () => {
  it("sends a single choice right away", () => {
    const { enqueue, calls } = setup();

    enqueue("dark");

    expect(calls).toEqual(["save dark"]);
  });

  it("doesn't rewrite the cookie when the response is up to date", async () => {
    const { enqueue, calls, respond } = setup();

    enqueue("dark");
    await respond();

    expect(calls).toEqual(["save dark"]);
  });

  it("waits for the request in flight before sending the next one", () => {
    const { enqueue, calls } = setup();

    enqueue("light");
    enqueue("dark");

    expect(calls).toEqual(["save light"]);
  });

  it("rewrites the cookie after an outdated response, before the next request", async () => {
    const { enqueue, calls, respond } = setup();

    enqueue("light");
    enqueue("dark");
    await respond();

    expect(calls).toEqual(["save light", "cookie dark", "save dark"]);
  });

  it("skips the choices made in between and only sends the latest", async () => {
    const { enqueue, calls, respond } = setup();

    enqueue("light");
    enqueue("dark");
    enqueue("system");
    await respond();
    await respond();

    expect(calls).toEqual(["save light", "cookie system", "save system"]);
  });

  it("sends nothing else when the latest choice is the one in flight", async () => {
    const { enqueue, calls, respond } = setup();

    enqueue("light");
    enqueue("dark");
    enqueue("light");
    await respond();

    expect(calls).toEqual(["save light"]);
  });

  it("sends a choice made after the queue is empty", async () => {
    const { enqueue, calls, respond } = setup();

    enqueue("light");
    await respond();
    enqueue("dark");

    expect(calls).toEqual(["save light", "save dark"]);
  });

  it("sends the pending choice after a failed request", async () => {
    const { enqueue, calls, fail } = setup();

    enqueue("light");
    enqueue("dark");
    await fail();

    expect(calls).toContain("save dark");
  });

  it("accepts new choices after a failed request", async () => {
    const { enqueue, calls, fail } = setup();

    enqueue("light");
    await fail();
    enqueue("dark");

    expect(calls).toEqual(["save light", "save dark"]);
  });
});
