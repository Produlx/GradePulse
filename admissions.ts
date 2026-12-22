import data from "./cutoffs.json" with { type: "json" };
export const { districts, universities, courses } = data;
export const programmes = [...new Set(courses.map((c) => c.title))].sort();
export function initialProgramme(stream: string, codes: string[]) {
  const has = (...values: string[]) => values.every((x) => codes.includes(x));
  if (has("65", "67")) return "ENGINEERING TECHNOLOGY (ET)";
  if (has("66", "67")) return "BIOSYSTEMS TECHNOLOGY (BST)";
  if (has("01", "02", "10")) return "ENGINEERING";
  if (has("01", "02", "09")) return "MEDICINE";
  if (has("10", "20", "01")) return "PHYSICAL SCIENCE -ICT";
  if (stream === "commerce") return "MANAGEMENT";
  if (stream === "arts") return "ARTS";
  if (stream === "bio" || (stream === "science" && has("09")))
    return "BIOLOGICAL SCIENCE";
  if (stream === "physical" || (stream === "science" && has("10")))
    return "PHYSICAL SCIENCE";
  if (stream === "engineering") return "ENGINEERING TECHNOLOGY (ET)";
  if (stream === "biosystems") return "BIOSYSTEMS TECHNOLOGY (BST)";
  return "*";
}
export function compare(district: string, programme: string) {
  const idx = districts.indexOf(district);
  return courses
    .flatMap((c) => {
      const score = c.z[idx];
      return typeof score === "number" &&
        (programme === "*" || c.title === programme)
        ? [{ ...c, score }]
        : [];
    })
    .sort((a, b) => a.score - b.score);
}
export function difference(score: number, z: number) {
  return (Math.round(score * 10000) - Math.round(z * 10000)) / 10000;
}
