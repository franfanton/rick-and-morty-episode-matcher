import type { ApiResult } from "@/shared/lib/http";

import type { Character } from "../schemas/character.schema";

export type SelectedCharacter =
  | { status: "none" }
  | { status: "found"; name: string }
  | { status: "not-found" }
  | { status: "error" };

export function resolveSelectedCharacter(
  result: ApiResult<Character[]>,
  id: number | null,
): SelectedCharacter {
  if (id === null) return { status: "none" };
  if (result.status !== "ok") return { status: result.status };

  const character = result.data.find((candidate) => candidate.id === id);
  return character
    ? { status: "found", name: character.name }
    : { status: "not-found" };
}
