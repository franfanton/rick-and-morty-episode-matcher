const TRAILING_POSITIVE_ID = /\/([1-9]\d*)$/;

export function extractEpisodeIds(urls: string[]): number[] {
  const ids = new Set<number>();

  for (const url of urls) {
    const match = TRAILING_POSITIVE_ID.exec(url);
    if (match?.[1]) ids.add(Number(match[1]));
  }

  return [...ids];
}
