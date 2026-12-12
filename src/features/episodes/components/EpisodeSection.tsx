import { useId } from "react";

import { EmptyState } from "@/shared/components/EmptyState";
import { ACCENT_BORDER_CLASS, type Accent } from "@/shared/lib/accent";

import type { Episode } from "../schemas/episode.schema";

import { EpisodeRow } from "./EpisodeRow";

type EpisodeSectionProps = {
  title: string;
  subtitle: string;
  episodes: Episode[];
  emptyMessage: string;
  accent: Accent;
};

export function EpisodeSection({
  title,
  subtitle,
  episodes,
  emptyMessage,
  accent,
}: EpisodeSectionProps) {
  const titleId = useId();

  return (
    <section aria-labelledby={titleId} className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <h2
          id={titleId}
          className={`rounded-lg border-l-4 bg-header px-4 py-3 font-heading text-lg tracking-wide text-text ${ACCENT_BORDER_CLASS[accent]}`}
        >
          {title} ({episodes.length})
        </h2>
        <p className="min-h-[2lh] px-1 text-sm text-text-muted">{subtitle}</p>
      </div>
      {episodes.length > 0 ? (
        // Tailwind's list-style: none makes Safari/VoiceOver drop the implicit list role.
        <ul
          role="list"
          tabIndex={0}
          aria-labelledby={titleId}
          className="max-h-96 divide-y divide-border overflow-y-auto rounded-lg border border-border bg-surface lg:h-96"
        >
          {episodes.map((episode) => (
            <li key={episode.id} className="px-4 py-2">
              <EpisodeRow episode={episode} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="grid lg:h-96">
          <EmptyState message={emptyMessage} />
        </div>
      )}
    </section>
  );
}
