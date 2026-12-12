import type { Episode } from "../schemas/episode.schema";

type EpisodeRowProps = {
  episode: Episode;
};

export function EpisodeRow({ episode }: EpisodeRowProps) {
  return (
    <p className="text-sm text-text">
      {`${episode.episode} - ${episode.name} - ${episode.air_date}`}
    </p>
  );
}
