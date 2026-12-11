export function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status });
}

export function setupFetchMock() {
  const originalFetch = globalThis.fetch;
  const fetchMock = jest.fn<Promise<Response>, Parameters<typeof fetch>>();

  beforeEach(() => {
    globalThis.fetch = fetchMock;
    jest.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    fetchMock.mockReset();
    jest.restoreAllMocks();
  });

  function requestedUrl(): string {
    const call = fetchMock.mock.calls[0];
    if (!call) throw new Error("fetch was not called");
    return String(call[0]);
  }

  return { fetchMock, requestedUrl };
}
