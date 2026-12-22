import type { Run } from "./runner";
export function paint(
  c: CanvasRenderingContext2D,
  r: Run,
  w: number,
  still: boolean,
) {
  const floor = 208;
  function box(
    x: number,
    y: number,
    a: number,
    b: number,
    color: string,
    radius = 0,
  ) {
    c.fillStyle = color;
    c.beginPath();
    c.roundRect(x, y, a, b, radius);
    c.fill();
  }
  function dot(x: number, y: number, size: number, color: string) {
    c.beginPath();
    c.arc(x, y, size, 0, Math.PI * 2);
    c.fillStyle = color;
    c.fill();
  }
  function poly(color: string, ...coords: number[]) {
    c.fillStyle = color;
    c.beginPath();
    for (let i = 0; i < coords.length; i += 2)
      c.lineTo(coords[i], coords[i + 1]);
    c.closePath();
    c.fill();
  }
  const white = "#fff",
    ink = "#29214d",
    gold = "#ffcd54",
    red = "#e42e52";
  const sky = c.createLinearGradient(0, 0, 0, floor);
  sky.addColorStop(0, "#302560");
  sky.addColorStop(0.6, "#7766ce");
  sky.addColorStop(1, "#ffacb8");
  c.fillStyle = sky;
  c.fillRect(0, 0, w, 250);
  dot(w * 0.81, 48, 32, "#fff4d825");
  dot(w * 0.81, 48, 24, "#fff2c9");
  const d = still ? 0 : r.travel;
  for (let i = 0; i < 65; i++)
    dot(
      (i * 147.7) % w,
      (i * 68.35 + d * 0.06) % 204,
      (i % 3) * 0.5 + 0.65,
      "#ffffffbb",
    );
  for (let i = -1; i < w / 130 + 2; i++) {
    const x = i * 130 - ((d * 0.08) % 130),
      y = 93 + Math.abs(i % 3) * 12;
    poly("#a4a1e6", x - 105, 210, x, y, x + 105, 210);
    poly(
      "#e6e6ff",
      x - 30,
      y + 34,
      x,
      y,
      x + 31,
      y + 34,
      x + 6,
      y + 23,
      x - 6,
      y + 31,
      x - 16,
      y + 23,
    );
  }
  for (let i = -1; i < w / 60 + 2; i++) {
    const x = i * 60 - ((d * 0.22) % 60);
    poly("#7367b7", x - 54, 210, x, 134, x + 54, 210);
    poly("#574c99", x - 44, 210, x + 15, 156, x + 70, 210);
  }
  for (let i = 0; i < w + 40; i += 25)
    dot(i - ((d * 0.32) % 25), 208, 17, "#dce6ff");
  box(0, floor, w, 42, white);
  for (let i = 0; i < w + 44; i += 44)
    box(i - (r.travel % 44), 222, 16, 3, "#d8d6fa", 2);
  for (const a of r.items) {
    const x = a.x,
      y = floor - a.y;
    if (x > w + 40) continue;
    if (a.kind === "gift") {
      box(x - 12, y - 11, 24, 23, "#d22b68", 3);
      box(x - 14, y - 12, 28, 7, red, 2);
      box(x - 3, y - 12, 6, 24, gold);
      poly(
        gold,
        x,
        y - 11,
        x - 10,
        y - 14,
        x - 7,
        y - 20,
        x,
        y - 14,
        x + 7,
        y - 20,
        x + 10,
        y - 14,
      );
    } else if (a.kind === "tree") {
      box(x - 5, y - 18, 10, 18, "#703c42");
      for (let i = 0; i < 3; i++) {
        const top = y - 38 - i * 12,
          b = 24 - i * 4;
        poly(
          i % 2 ? "#128574" : "#085d59",
          x - b,
          top + 30,
          x,
          top,
          x + b,
          top + 30,
        );
        poly(
          "#dcfff9",
          x - b * 0.43,
          top + 13,
          x,
          top,
          x + b * 0.43,
          top + 13,
          x,
          top + 10,
        );
        dot(x + (i % 2 ? 7 : -6), top + 21, 3, i % 2 ? red : gold);
      }
      dot(x, y - 62, 4, gold);
    } else {
      dot(x, y - 17, 19, "#e1ecff");
      dot(x, y - 40, 15, white);
      box(x - 16, y - 32, 32, 6, red, 3);
      box(x + 5, y - 30, 7, 13, red);
      box(x - 16, y - 53, 32, 5, ink, 2);
      box(x - 10, y - 63, 20, 12, ink, 2);
      dot(x - 7, y - 42, 2, ink);
      dot(x + 3, y - 42, 2, ink);
      poly("#ed812b", x - 4, y - 40, x - 20, y - 36, x - 4, y - 35);
      dot(x, y - 16, 2, ink);
      dot(x, y - 8, 2, ink);
    }
  }
  const x = 82,
    y = floor - r.height,
    s = r.height ? 8 : Math.sin(r.travel * 0.09) * 10;
  box(x - 21, floor, 42, 4, "#acb4df", 2);
  c.save();
  c.translate(x, y);
  for (const side of [-1, 1]) {
    const foot = s * side;
    box(foot - 5, -17, 10, 15, red, 3);
    box(foot - 6, -7, 16, 7, ink, 3);
  }
  dot(-16, -25, 13, "#a86943");
  box(-15, -39, 31, 30, red, 10);
  box(-15, -22, 31, 6, ink);
  box(4, -22, 7, 6, gold);
  box(-14, -14, 30, 5, white, 2);
  dot(14, -28 - s * 0.38, 6, "#135959");
  dot(1, -41, 16, white);
  dot(5, -44, 12, "#ffbd8d");
  box(-10, -39, 27, 10, white, 5);
  dot(16, -41, 4, "#ff9172");
  dot(10, -46, 2, ink);
  poly(red, -14, -52, 14, -52, 5, -65, -11, -65, -23, -53, -8, -57);
  dot(-23, -52, 5, white);
  box(-15, -56, 31, 6, white, 3);
  c.restore();
}
