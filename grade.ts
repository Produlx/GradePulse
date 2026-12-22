export function grade(n: number) {
  if (!Number.isInteger(n) || n < 0 || n > 100) throw RangeError();
  return n >= goals.A
    ? "A"
    : n >= goals.B
      ? "B"
      : n >= goals.C
        ? "C"
        : n >= goals.S
          ? "S"
          : "W";
}
export const goals = { A: 75, B: 65, C: 50, S: 35 };
export function gap(n: number, g: keyof typeof goals) {
  return Math.max(0, goals[g] - n);
}

export function markInput(value: string, previous: string) {
  if (value === "") return "";
  if (!/^\d+$/.test(value)) return previous;
  return String(Math.min(100, Number(value)));
}
