export function pct(count: number, total: number) {
  if (!total) return "0";
  const p =
    count === total
      ? 100
      : Math.min(99.9, Math.round((count * 1000) / total) / 10);
  return String(p).replace(".", ",");
}
