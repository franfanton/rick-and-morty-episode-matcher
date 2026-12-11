import { CharacterResultsSkeleton } from "@/features/characters/components/CharacterResultsSkeleton";
import { SLOTS } from "@/lib/searchParams";

export default function Loading() {
  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6">
      <div className="grid gap-6 md:grid-cols-2">
        {SLOTS.map((slot) => (
          <section key={slot} className="flex flex-col gap-4">
            <h2 className="text-xl font-semibold text-text">
              Character #{slot}
            </h2>
            <div
              aria-hidden="true"
              className="min-h-12 rounded-lg border border-border bg-surface motion-safe:animate-pulse"
            />
            <CharacterResultsSkeleton />
          </section>
        ))}
      </div>
    </main>
  );
}
