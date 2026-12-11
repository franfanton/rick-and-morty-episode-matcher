import type { Character, CharacterSummary } from "../schemas/character.schema";

export function toCharacterSummary(character: Character): CharacterSummary {
  return {
    id: character.id,
    name: character.name,
    status: character.status,
    species: character.species,
    image: character.image,
  };
}
