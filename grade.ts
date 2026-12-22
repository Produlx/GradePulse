export function grade(n: number) {
  if (!Number.isInteger(n) || n < 0 || n > 100) throw RangeError();
  return n >= 75 ? "A" : n >= 65 ? "B" : n >= 55 ? "C" : n >= 35 ? "S" : "W";
}
export const goals = { A: 75, B: 65, C: 55, S: 35 };
export function gap(n: number, g: keyof typeof goals) {
  return Math.max(0, goals[g] - n);
}
