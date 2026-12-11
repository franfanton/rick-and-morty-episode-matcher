import { z } from "zod";

import { toArray } from "@/shared/lib/toArray";

export const characterStatusSchema = z.enum(["Alive", "Dead", "unknown"]);

export const characterSchema = z.object({
  id: z.int().positive(),
  name: z.string(),
  status: characterStatusSchema,
  species: z.string(),
  image: z.httpUrl(),
  episode: z.array(z.httpUrl()),
});

export const characterSummarySchema = characterSchema.pick({
  id: true,
  name: true,
  status: true,
  species: true,
  image: true,
});

export const characterPageSchema = z.object({
  info: z.object({
    count: z.int().nonnegative(),
    pages: z.int().nonnegative(),
    next: z.httpUrl().nullable(),
    prev: z.httpUrl().nullable(),
  }),
  results: z.array(characterSchema),
});

export const characterOrCharactersSchema = z
  .union([characterSchema, z.array(characterSchema)])
  .transform(toArray);

export type CharacterStatus = z.infer<typeof characterStatusSchema>;
export type Character = z.infer<typeof characterSchema>;
export type CharacterSummary = z.infer<typeof characterSummarySchema>;
export type CharacterPage = z.infer<typeof characterPageSchema>;
