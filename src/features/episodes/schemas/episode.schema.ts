import { z } from "zod";

import { toArray } from "@/shared/lib/toArray";

export const episodeSchema = z.object({
  id: z.int().positive(),
  name: z.string(),
  air_date: z.string(),
  episode: z.string(),
});

export const episodeOrEpisodesSchema = z
  .union([episodeSchema, z.array(episodeSchema)])
  .transform(toArray);

export type Episode = z.infer<typeof episodeSchema>;
