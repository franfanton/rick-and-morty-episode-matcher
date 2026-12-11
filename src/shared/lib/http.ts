import type { ZodType } from "zod";

import { FETCH_TIMEOUT_MS, REVALIDATE_SECONDS } from "@/config/constants";

export type ApiResult<T> =
  { status: "ok"; data: T } | { status: "not-found" } | { status: "error" };

export async function fetchJson<T>(
  url: string,
  schema: ZodType<T>,
): Promise<ApiResult<T>> {
  try {
    const response = await fetch(url, {
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      next: { revalidate: REVALIDATE_SECONDS },
    });

    if (response.status === 404) return { status: "not-found" };
    if (!response.ok) {
      console.error(`fetchJson: ${url} responded with ${response.status}`);
      return { status: "error" };
    }

    const parsed = schema.safeParse(await response.json());
    if (!parsed.success) {
      console.error(
        `fetchJson: ${url} returned an unexpected body`,
        parsed.error,
      );
      return { status: "error" };
    }

    return { status: "ok", data: parsed.data };
  } catch (error) {
    console.error(`fetchJson: ${url} failed`, error);
    return { status: "error" };
  }
}
