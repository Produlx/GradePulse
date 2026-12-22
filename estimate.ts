import counts from "./grades2025.json" with { type: "json" };
// 2025 Department of Examinations Table 14, all candidates. W, S, C, B, A.
const bands = [
  [0, 34],
  [35, 49],
  [50, 64],
  [65, 74],
  [75, 100],
];
export function moments(weights: number[]) {
  const total = weights.reduce((a, b) => a + b, 0);
  let mean = 0,
    second = 0;
  bands.forEach(([lo, hi], i) => {
    const mid = (lo + hi) / 2;
    // Discrete uniform variance for integer marks within this band.
    const variance = ((hi - lo + 1) ** 2 - 1) / 12;
    mean += (weights[i] * mid) / total;
    second += (weights[i] * (mid * mid + variance)) / total;
  });
  return { total, mean, sd: Math.sqrt(second - mean * mean) };
}
const stats = new Map(
  Object.entries(counts).map(([id, row]) => [id, moments(row)]),
);
export function model(codes: string[], marks: number[]) {
  if (
    codes.length !== 3 ||
    marks.length !== 3 ||
    new Set(codes).size !== 3 ||
    marks.some((x) => !Number.isInteger(x) || x < 0 || x > 100)
  )
    return null;
  const parts: ReturnType<typeof moments>[] = [];
  for (const code of codes) {
    const stat = stats.get(code);
    if (!stat || code === "13" || stat.total < 100) return null;
    parts.push(stat);
  }
  const gain = parts.map((p) => 1 / (3 * p.sd));
  const z = marks.reduce((sum, m, i) => sum + (m - parts[i].mean) * gain[i], 0);
  return { z, gain, marks };
}
// First bring each subject to S, then distribute whole marks as evenly as possible.
// With a supplied official score only the incremental gain uses the approximation.
export function plan(
  base: ReturnType<typeof model>,
  cutoff: number,
  official: number | null = null,
) {
  if (!base) return null;
  const { marks, gain, z } = base;
  const extra = marks.map((m) => Math.max(0, 35 - m));
  let projected =
    (official ?? z) + extra.reduce((sum, n, i) => sum + n * gain[i], 0);
  while (projected + 1e-10 < cutoff) {
    let next = -1;
    for (let i = 0; i < 3; i++) {
      if (marks[i] + extra[i] >= 100) continue;
      if (
        next === -1 ||
        extra[i] < extra[next] ||
        (extra[i] === extra[next] && gain[i] > gain[next])
      )
        next = i;
    }
    if (next < 0) return null;
    extra[next]++;
    projected += gain[next];
  }
  return { extra, total: extra.reduce((a, b) => a + b, 0), projected };
}
