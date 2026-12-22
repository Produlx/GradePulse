export type Item = { x: number; y: number; kind: "gift" | "tree" | "snowman" };
export function startRun() {
  return {
    height: 0,
    vy: 0,
    time: 0,
    travel: 0,
    score: 0,
    out: false,
    items: [
      { x: 280, y: 18, kind: "gift" },
      { x: 530, y: 0, kind: "tree" },
      { x: 530, y: 130, kind: "gift" },
      { x: 780, y: 18, kind: "gift" },
      { x: 980, y: 0, kind: "snowman" },
    ] as Item[],
    next: 980,
  };
}
export type Run = ReturnType<typeof startRun>;
export function jump(r: Run) {
  if (!r.out && r.height === 0) r.vy = 545;
}
export function step(r: Run, dt: number) {
  if (r.out) return;
  r.time += dt;
  const dx = dt * Math.min(355, 190 + r.time * 4);
  r.travel += dx;
  r.height = Math.max(0, r.height + r.vy * dt - 715 * dt * dt);
  r.vy = r.height > 0 ? r.vy - 1430 * dt : 0;
  r.next -= dx;
  r.items = r.items.filter((item) => {
    item.x -= dx;
    if (item.x < -45) return false;
    const dist = Math.abs(item.x - 82);
    if (item.kind === "gift") {
      if (dist < 29 && item.y >= r.height - 12 && item.y <= r.height + 68) {
        r.score++;
        return false;
      }
    } else if (dist < 29 && r.height < (item.kind === "tree" ? 57 : 50))
      r.out = true;
    return true;
  });
  if (r.next < 940) {
    const interval = 395 + Math.random() * 150;
    r.next += interval;
    r.items.push(
      { x: r.next, y: 0, kind: Math.random() < 0.5 ? "tree" : "snowman" },
      { x: r.next - interval / 2, y: 18, kind: "gift" },
      { x: r.next, y: 128, kind: "gift" },
    );
  }
}
