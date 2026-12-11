import { API_BASE_URL } from "@/config/constants";
import { fetchJson, type ApiResult } from "@/shared/lib/http";

import {
  episodeOrEpisodesSchema,
  type Episode,
} from "../schemas/episode.schema";

export async function getEpisodesByIds(
  ids: number[],
): Promise<ApiResult<Episode[]>> {
  if (ids.length === 0) return { status: "ok", data: [] };

  return fetchJson(
    `${API_BASE_URL}/episode/${ids.join(",")}`,
    episodeOrEpisodesSchema,
  );
}
