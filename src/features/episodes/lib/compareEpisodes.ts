function uniqueSorted(ids: number[]): number[] {
  return [...new Set(ids)].sort((a, b) => a - b);
}

export function compareEpisodes(
  idsA: number[],
  idsB: number[],
): { onlyA: number[]; shared: number[]; onlyB: number[] } {
  const uniqueA = uniqueSorted(idsA);
  const uniqueB = uniqueSorted(idsB);
  const setA = new Set(uniqueA);
  const setB = new Set(uniqueB);

  return {
    onlyA: uniqueA.filter((id) => !setB.has(id)),
    shared: uniqueA.filter((id) => setB.has(id)),
    onlyB: uniqueB.filter((id) => !setA.has(id)),
  };
}
