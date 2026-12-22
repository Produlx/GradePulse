import { grade } from "./grade";
import { labels } from "./labels";
export function downloadCard(
  rows: { name: string; mark: string }[],
  stream: string,
  lang: number,
  now = new Date(),
) {
  const t = labels[lang],
    locale = ["en-GB", "si-LK", "ta-LK"][lang];
  const date = now.toLocaleDateString(locale, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
  const time = now.toLocaleTimeString(locale, {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
  const avg = rows.reduce((sum, r) => sum + Number(r.mark), 0) / rows.length;
  const canvas = document.createElement("canvas");
  const W = 1080,
    footer = 514 + rows.length * 150,
    H = footer + 144;
  canvas.width = W;
  canvas.height = H;
  const c = canvas.getContext("2d")!;
  const ink = "#181b39",
    muted = "#596381",
    mint = "#80f4d7";
  function rect(
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
    color: string | CanvasGradient,
  ) {
    c.fillStyle = color;
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fill();
  }
  function text(
    value: string,
    x: number,
    y: number,
    size: number,
    width: number,
    color = ink,
    weight = 650,
    align: CanvasTextAlign = "left",
  ) {
    c.font = weight + " " + size + "px system-ui, sans-serif";
    c.fillStyle = color;
    c.textAlign = align;
    c.textBaseline = "middle";
    c.fillText(value, x, y, width);
  }
  function pulse(x: number, y: number, scale: number, color: string) {
    c.save();
    c.translate(x, y);
    c.scale(scale, scale);
    c.beginPath();
    c.moveTo(0, 24);
    c.lineTo(16, 24);
    c.lineTo(26, 3);
    c.lineTo(39, 46);
    c.lineTo(49, 24);
    c.lineTo(64, 24);
    c.lineCap = "round";
    c.lineJoin = "round";
    c.lineWidth = 6;
    c.strokeStyle = color;
    c.stroke();
    c.restore();
  }
  rect(0, 0, W, H, 0, "#f2f4fc");
  const bg = c.createLinearGradient(0, 0, W, 400);
  bg.addColorStop(0, "#201951");
  bg.addColorStop(0.62, "#4233b1");
  bg.addColorStop(1, "#7560ee");
  rect(0, 0, W, 392, 0, bg);
  for (let i = 0; i < 8; i++) {
    c.beginPath();
    c.moveTo(390, 400);
    c.bezierCurveTo(650 + i * 27, 330, 520 + i * 24, 85, 890 + i * 34, -30);
    c.strokeStyle = "#ffffff13";
    c.lineWidth = 2;
    c.stroke();
  }
  pulse(56, 47, 1, mint);
  text("GradePulse", 142, 70, 44, 360, "white", 760);
  text(
    [
      "A/L  ·  Practice results",
      "උසස් පෙළ  ·  පුහුණු ප්‍රතිඵල",
      "உயர்தரம்  ·  பயிற்சி முடிவுகள்",
    ][lang],
    56,
    190,
    32,
    615,
    mint,
  );
  text(stream, 54, 269, 66, 625, "#fff", 750);
  const cx = 861,
    cy = 187;
  function arc(p: number, color: string) {
    c.beginPath();
    c.arc(cx, cy, 126, -Math.PI / 2, Math.PI * 2 * p - Math.PI / 2);
    c.strokeStyle = color;
    c.lineWidth = 15;
    c.lineCap = "round";
    c.stroke();
  }
  arc(1, "#ffffff33");
  if (avg > 0) arc(avg / 100, mint);
  text(avg.toFixed(1) + "%", cx, cy - 16, 55, 212, "white", 780, "center");
  text(t[11], cx, cy + 38, 24, 180, "#eceaff", 550, "center");
  rect(36, 352, 1008, footer - 382, 32, "white");
  text(t[5], 77, 416, 27, 500, muted);
  text(t[6], 780, 416, 27, 184, muted, 650, "center");
  text(
    ["Grade", "ශ්‍රේණිය", "தரம்"][lang],
    948,
    416,
    27,
    140,
    muted,
    650,
    "center",
  );
  const palette = {
    A: ["#08775c", "#d9f8ec"],
    B: ["#285abd", "#e1edff"],
    C: ["#6542c8", "#eee8ff"],
    S: ["#945508", "#fff0cd"],
    W: ["#b42f53", "#ffe5ed"],
  };
  rows.forEach((r, i) => {
    const top = 472 + i * 150,
      n = Number(r.mark),
      g = grade(n),
      [color, tint] = palette[g];
    rect(77, top - 8, 926, 2, 1, "#e9ecf6");
    const name = r.name.trim();
    c.font = "650 35px system-ui, sans-serif";
    if (c.measureText(name).width > 580) {
      const words = name.split(/\s+/);
      let split = 1;
      for (let k = 2; k < words.length; k++)
        if (
          Math.abs(words.slice(0, k).join(" ").length - name.length / 2) <
          Math.abs(words.slice(0, split).join(" ").length - name.length / 2)
        )
          split = k;
      if (words.length > 1) {
        text(words.slice(0, split).join(" "), 77, top + 34, 29, 580);
        text(words.slice(split).join(" "), 77, top + 76, 29, 580);
      } else text(name, 77, top + 54, 33, 580);
    } else text(name, 77, top + 54, 35, 580);
    rect(77, top + 107, 580, 9, 5, "#e9ecf6");
    if (n) rect(77, top + 107, (580 * n) / 100, 9, 5, color);
    text(n + " / 100", 780, top + 65, 32, 177, ink, 650, "center");
    rect(896, top + 16, 104, 100, 26, tint);
    text(g, 948, top + 66, 54, 85, color, 780, "center");
  });
  rect(0, footer, W, 144, 0, "#191837");
  pulse(54, footer + 24, 0.65, mint);
  text("GradePulse", 113, footer + 41, 30, 320, "white", 740);
  text("gradepulse-three.vercel.app", 54, footer + 95, 30, 532, mint, 550);
  text(date, 1024, footer + 41, 30, 415, "white", 660, "right");
  text(time, 1024, footer + 95, 31, 415, "#d6d5fa", 550, "right");
  const a = document.createElement("a");
  const stamp = [
    now.getFullYear(),
    now.getMonth() + 1,
    now.getDate(),
    now.getHours(),
    now.getMinutes(),
    now.getSeconds(),
  ].map((v) => String(v).padStart(2, "0"));
  a.href = canvas.toDataURL("image/png");
  a.download =
    "GradePulse-" +
    stamp.slice(0, 3).join("-") +
    "-" +
    stamp.slice(3).join("") +
    ".png";
  a.click();
}
