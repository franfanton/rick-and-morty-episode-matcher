/**
 * @jest-environment node
 */
import { z } from "zod";

import { FETCH_TIMEOUT_MS, REVALIDATE_SECONDS } from "@/config/constants";

import { fetchJson } from "./http";

const URL = "https://rickandmortyapi.com/api/character/1";
const schema = z.object({ id: z.number() });

const originalFetch = globalThis.fetch;
const fetchMock = jest.fn<Promise<Response>, Parameters<typeof fetch>>();
let consoleErrorSpy: jest.SpyInstance;

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status });
}

beforeEach(() => {
  globalThis.fetch = fetchMock;
  consoleErrorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  globalThis.fetch = originalFetch;
  fetchMock.mockReset();
  jest.restoreAllMocks();
});

describe("fetchJson", () => {
  it("returns ok with the parsed body on a valid 200", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ id: 1, name: "Rick" }));

    await expect(fetchJson(URL, schema)).resolves.toEqual({
      status: "ok",
      data: { id: 1 },
    });
  });

  it("requests the URL with a timeout signal and revalidation", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ id: 1 }));

    await fetchJson(URL, schema);

    expect(fetchMock).toHaveBeenCalledWith(URL, {
      signal: expect.any(AbortSignal),
      next: { revalidate: REVALIDATE_SECONDS },
    });
  });

  it("creates the timeout with FETCH_TIMEOUT_MS", async () => {
    const timeoutSpy = jest.spyOn(AbortSignal, "timeout");
    fetchMock.mockResolvedValue(jsonResponse({ id: 1 }));

    await fetchJson(URL, schema);

    expect(timeoutSpy).toHaveBeenCalledWith(FETCH_TIMEOUT_MS);
  });

  it("returns not-found on a 404 without logging", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({ error: "Character not found" }, 404),
    );

    await expect(fetchJson(URL, schema)).resolves.toEqual({
      status: "not-found",
    });
    expect(consoleErrorSpy).not.toHaveBeenCalled();
  });

  it("returns error and logs on a 500", async () => {
    fetchMock.mockResolvedValue(jsonResponse({}, 500));

    await expect(fetchJson(URL, schema)).resolves.toEqual({ status: "error" });
    expect(consoleErrorSpy).toHaveBeenCalled();
  });

  it("returns error and logs when the body does not match the schema", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ id: "one" }));

    await expect(fetchJson(URL, schema)).resolves.toEqual({ status: "error" });
    expect(consoleErrorSpy).toHaveBeenCalled();
  });

  it("returns error when the body is not JSON", async () => {
    fetchMock.mockResolvedValue(new Response("<html></html>", { status: 200 }));

    await expect(fetchJson(URL, schema)).resolves.toEqual({ status: "error" });
  });

  it("returns error and logs on a timeout", async () => {
    fetchMock.mockRejectedValue(
      new DOMException("The operation timed out.", "TimeoutError"),
    );

    await expect(fetchJson(URL, schema)).resolves.toEqual({ status: "error" });
    expect(consoleErrorSpy).toHaveBeenCalled();
  });

  it("returns error on a network error", async () => {
    fetchMock.mockRejectedValue(new TypeError("fetch failed"));

    await expect(fetchJson(URL, schema)).resolves.toEqual({ status: "error" });
  });
});
