import { z } from "zod";

export const statusFilterSchema = z.enum(["alive", "dead", "unknown"]);
export type StatusFilterValue = z.infer<typeof statusFilterSchema>;

export type Slot = 1 | 2;

export type ListState = {
  page: number;
  name: string | null;
  status: StatusFilterValue | null;
  selectedId: number | null;
};

export type AppState = Record<Slot, ListState>;

export function parseSearchParams(
  raw: Record<string, string | string[] | undefined>,
): AppState {
  throw new Error("Not implemented");
}
