import { API_BASE_URL } from "@/config/constants";
import { fetchJson, type ApiResult } from "@/shared/lib/http";

import {
  characterOrCharactersSchema,
  type Character,
} from "../schemas/character.schema";

export async function getCharactersByIds(
  ids: number[],
): Promise<ApiResult<Character[]>> {
  if (ids.length === 0) return { status: "ok", data: [] };

  return fetchJson(
    `${API_BASE_URL}/character/${ids.join(",")}`,
    characterOrCharactersSchema,
  );
}
