import { z } from "zod";

import {
  MAX_CHARACTER_ID,
  MAX_PAGE,
  MAX_SEARCH_LENGTH,
} from "@/config/constants";

export const statusFilterSchema = z.enum(["alive", "dead", "unknown"]);
export type StatusFilterValue = z.infer<typeof statusFilterSchema>;

const digitsSchema = z.string().regex(/^\d+$/).transform(Number);

const listStateSchema = z.object({
  page: digitsSchema.pipe(z.int().min(1).max(MAX_PAGE)).catch(1),
  name: z
    .string()
    .trim()
    .min(1)
    .transform((name) => name.slice(0, MAX_SEARCH_LENGTH))
    .nullable()
    .catch(null),
  status: statusFilterSchema.nullable().catch(null),
  selectedId: digitsSchema
    .pipe(z.int().min(1).max(MAX_CHARACTER_ID))
    .nullable()
    .catch(null),
});

export type Slot = 1 | 2;
export type ListState = z.infer<typeof listStateSchema>;
export type AppState = Record<Slot, ListState>;

type RawSearchParams = Record<string, string | string[] | undefined>;

function firstValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function parseListState(raw: RawSearchParams, slot: Slot): ListState {
  return listStateSchema.parse({
    page: firstValue(raw[`page${slot}`]),
    name: firstValue(raw[`name${slot}`]),
    status: firstValue(raw[`status${slot}`]),
    selectedId: firstValue(raw[`c${slot}`]),
  });
}

export function parseSearchParams(raw: RawSearchParams): AppState {
  const list1 = parseListState(raw, 1);
  const list2 = parseListState(raw, 2);
  const isSameCharacter =
    list2.selectedId !== null && list2.selectedId === list1.selectedId;

  return {
    1: list1,
    2: isSameCharacter ? { ...list2, selectedId: null } : list2,
  };
}
