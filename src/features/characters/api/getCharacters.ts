import { API_BASE_URL } from "@/config/constants";
import type { ListState } from "@/lib/searchParams";
import { fetchJson, type ApiResult } from "@/shared/lib/http";

import {
  characterPageSchema,
  type CharacterPage,
} from "../schemas/character.schema";

type CharacterQuery = Pick<ListState, "page" | "name" | "status">;

export function getCharacters({
  page,
  name,
  status,
}: CharacterQuery): Promise<ApiResult<CharacterPage>> {
  const params = new URLSearchParams({ page: String(page) });
  if (name !== null) params.set("name", name);
  if (status !== null) params.set("status", status);

  return fetchJson(`${API_BASE_URL}/character?${params}`, characterPageSchema);
}
