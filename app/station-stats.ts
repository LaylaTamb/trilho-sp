export function stationStats(
  stations: { id: string }[],
  reviews: { station_id: string; visited: boolean; rating: number | null }[],
) {
  const ids = new Set(stations.map((s) => s.id));
  let visits = 0,
    count = 0,
    sum = 0;
  const bins = Array<number>(11).fill(0);
  for (const r of reviews) {
    if (!ids.has(r.station_id)) continue;
    if (r.visited) visits++;
    if (r.rating === null) continue;
    bins[r.rating * 2]++;
    sum += r.rating;
    count++;
  }
  return {
    visits,
    total: ids.size,
    count,
    bins,
    mean: count ? (sum / count).toFixed(2).replace(".", ",") : "—",
  };
}
