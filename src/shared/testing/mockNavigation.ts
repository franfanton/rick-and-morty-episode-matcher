import { useRouter, useSearchParams } from "next/navigation";

// Needs jest.mock("next/navigation") with useRouter and useSearchParams as jest.fn() in the test file.
export function mockNavigation(query = "") {
  const router = { push: jest.fn(), replace: jest.fn(), refresh: jest.fn() };
  jest
    .mocked(useRouter)
    .mockReturnValue(router as unknown as ReturnType<typeof useRouter>);
  jest
    .mocked(useSearchParams)
    .mockReturnValue(
      new URLSearchParams(query) as ReturnType<typeof useSearchParams>,
    );
  return router;
}
