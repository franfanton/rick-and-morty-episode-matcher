import { getCharactersByIds } from "@/features/characters/api/getCharactersByIds";
import { CharacterPanel } from "@/features/characters/components/CharacterPanel";
import { resolveSelectedCharacter } from "@/features/characters/lib/selectedCharacter";
import { parseSearchParams, SLOTS } from "@/lib/searchParams";

export default async function Home({ searchParams }: PageProps<"/">) {
  const state = parseSearchParams(await searchParams);
  const selectedIds = SLOTS.map((slot) => state[slot].selectedId).filter(
    (id) => id !== null,
  );
  const selected = await getCharactersByIds(selectedIds);

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6">
      <div className="grid gap-6 md:grid-cols-2">
        {SLOTS.map((slot) => (
          <CharacterPanel
            key={slot}
            slot={slot}
            state={state}
            selection={resolveSelectedCharacter(
              selected,
              state[slot].selectedId,
            )}
          />
        ))}
      </div>
    </main>
  );
}
