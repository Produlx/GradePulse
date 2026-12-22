export function latest(resources) {
  const reports = resources.flatMap((r) => {
    const title = r.title?.en || "";
    if (
      !/performance of candidates/i.test(title) ||
      !/(a\s*[./]\s*l|advanced level)/i.test(title)
    )
      return [];
    const year = Number(title.match(/20\d{2}/)?.[0]);
    const path = r.links?.[0]?.link?.en;
    if (!year || !path) return [];
    const url = new URL(path, "https://www.doenets.lk");
    if (
      url.origin !== "https://www.doenets.lk" ||
      !/^\/images\/resources\/STAT\/[^/]+\.pdf$/i.test(url.pathname)
    )
      return [];
    return [{ year, url: url.href, version: r.updated_at }];
  });
  const best = reports.sort((a, b) => b.year - a.year)[0];
  if (!best) throw Error("No A/L report");
  return best;
}
export function parseStreams(pages) {
  for (const page of pages) {
    if (
      !/performance of (?:all|school) candidates by subject stream/i.test(page)
    )
      continue;
    const rows = [
      ...page.matchAll(
        /^\s*(\d{1,2})\.\s+([A-Za-z][A-Za-z &()/-]{1,64}?)\s+\d[\d,]* +\d[\d,]* +\d+(?:\.\d+)?/gm,
      ),
    ];
    if (rows.length < 6 || !rows.every((r, i) => Number(r[1]) === i + 1))
      continue;
    const names = rows
      .map((r) => r[2].trim().replace(/\s+/g, " "))
      .filter(
        (n) =>
          !/^(none|others?|total|not applicable|all streams|unclassified)$/i.test(
            n,
          ),
      );
    if (
      ["Arts", "Commerce", "Physical Science"].every((n) => names.includes(n))
    )
      return [...new Set(names)];
  }
  throw Error("Unrecognized stream table");
}
