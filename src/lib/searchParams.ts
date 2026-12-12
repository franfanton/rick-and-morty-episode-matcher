import { z } from "zod";

import {
  MAX_CHARACTER_ID,
  MAX_PAGE,
  MAX_SEARCH_LENGTH,
} from "@/config/constants";

export const statusFilterSchema = z.enum(["alive", "dead", "unknown"]);
export type StatusFilterValue = z.infer<typeof statusFilterSchema>;

const DEFAULT_PAGE = 1;

export function normalizeName(name: string): string | null {
  const trimmed = name.trim();
  return trimmed === "" ? null : trimmed.slice(0, MAX_SEARCH_LENGTH).trimEnd();
}

const digitsSchema = z.string().regex(/^\d+$/).transform(Number);

const listStateSchema = z.object({
  page: digitsSchema.pipe(z.int().min(1).max(MAX_PAGE)).catch(DEFAULT_PAGE),
  name: z.string().transform(normalizeName).catch(null),
  status: statusFilterSchema.nullable().catch(null),
  selectedId: digitsSchema
    .pipe(z.int().min(1).max(MAX_CHARACTER_ID))
    .nullable()
    .catch(null),
});

export type Slot = 1 | 2;
export type ListState = z.infer<typeof listStateSchema>;
export type AppState = Record<Slot, ListState>;

export type ListChange =
  | { type: "page"; page: number }
  | { type: "name"; name: string }
  | { type: "status"; status: StatusFilterValue | null }
  | { type: "clearFilters" }
  | { type: "select"; id: number | null };

export const SLOTS = [1, 2] as const satisfies readonly Slot[];

export type RawSearchParams = Record<string, string | string[] | undefined>;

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

export function otherSlot(slot: Slot): Slot {
  return slot === 1 ? 2 : 1;
}

function applyListChange(
  list: ListState,
  change: ListChange,
  otherSelectedId: number | null,
): ListState {
  switch (change.type) {
    case "page":
      return { ...list, page: change.page };
    case "name":
      return { ...list, name: normalizeName(change.name), page: DEFAULT_PAGE };
    case "status":
      return { ...list, status: change.status, page: DEFAULT_PAGE };
    case "clearFilters":
      return { ...list, name: null, status: null, page: DEFAULT_PAGE };
    case "select":
      if (change.id !== null && change.id === otherSelectedId) return list;
      return {
        ...list,
        selectedId: change.id === list.selectedId ? null : change.id,
      };
  }
}

export function applyChange(
  state: AppState,
  slot: Slot,
  change: ListChange,
): AppState {
  const list = state[slot];
  const nextList = applyListChange(
    list,
    change,
    state[otherSlot(slot)].selectedId,
  );

  return nextList === list ? state : { ...state, [slot]: nextList };
}

export function toSearchParams(state: AppState): URLSearchParams {
  const params = new URLSearchParams();

  for (const slot of SLOTS) {
    const { page, name, status, selectedId } = state[slot];
    if (page !== DEFAULT_PAGE) params.set(`page${slot}`, String(page));
    if (name !== null) params.set(`name${slot}`, name);
    if (status !== null) params.set(`status${slot}`, status);
    if (selectedId !== null) params.set(`c${slot}`, String(selectedId));
  }

  return params;
}

export function buildHref(state: AppState): string {
  const query = toSearchParams(state).toString();
  return query ? `/?${query}` : "/";
}
