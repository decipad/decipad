export const invertMap = <TKey, TValue>(
  map: Map<TKey, TValue>
): Map<TValue, TKey> =>
  new Map(Array.from(map.entries()).map(([k, v]) => [v, k]));
