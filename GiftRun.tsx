import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { startRun, step, jump } from "./runner";
import { paint } from "./paint";
import "./game.css";
export const titles = [
  "Santa’s Gift Run",
  "නත්තල් සීයාගේ තෑගි දිවීම",
  "சாண்டாவின் பரிசு ஓட்டம்",
];
const key = "gradepulse.gifts";
export function GiftRun({ lang, exit }: { lang: number; exit: () => void }) {
  const ref = useRef<HTMLDialogElement>(null),
    track = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();
  const [best, save] = useState(() => {
    try {
      return Number(localStorage.getItem(key)) || 0;
    } catch {
      return 0;
    }
  });
  const [score, count] = useState(0),
    [out, finish] = useState(false),
    [round, restart] = useState(0);
  const run = useRef(startRun());
  useEffect(() => {
    const dialog = ref.current!,
      y = window.scrollY;
    window.scrollBy({ top: 105, behavior: reduced ? "instant" : "smooth" });
    dialog.showModal();
    return () => {
      dialog.close();
      window.scrollTo({ top: y, behavior: "instant" });
    };
  }, [reduced]);
  useEffect(() => {
    const el = track.current!,
      c = el.getContext("2d")!;
    const w = Math.max(420, Math.min(940, window.innerWidth - 30));
    el.width = w * 2;
    el.height = 500;
    c.setTransform(2, 0, 0, 2, 0, 0);
    const r = (run.current = startRun());
    finish(false);
    count(0);
    el.focus({ preventScroll: true });
    let id = 0,
      last = performance.now() + 450;
    function tick(now: number) {
      if (now > last) {
        const prev = r.score;
        let dt = Math.min(0.05, (now - last) / 1000);
        while (dt > 0) {
          const t = Math.min(dt, 1 / 90);
          step(r, t);
          dt -= t;
        }
        last = now;
        if (r.score !== prev) {
          count(r.score);
          save((b) => Math.max(b, r.score));
          try {
            if (Number(localStorage.getItem(key)) < r.score)
              localStorage.setItem(key, String(r.score));
          } catch {}
        }
      }
      paint(c, r, w, !!reduced);
      if (r.out) finish(true);
      else id = requestAnimationFrame(tick);
    }
    tick(performance.now());
    return () => cancelAnimationFrame(id);
  }, [round, reduced]);
  return (
    <dialog
      ref={ref}
      className="gift-run"
      aria-label={titles[lang]}
      onCancel={exit}
      onKeyDown={(e) => {
        if (
          !out &&
          (e.key === "ArrowUp" || e.key === " ") &&
          e.target === track.current
        ) {
          e.preventDefault();
          if (!e.repeat) jump(run.current);
        }
      }}
    >
      <div>
        <strong>{titles[lang]}</strong>
        <span>
          🎁 {score}　🏆 {best}
        </span>
        <button aria-label={["Close", "වසන්න", "மூடு"][lang]} onClick={exit}>
          ×
        </button>
      </div>
      <canvas
        ref={track}
        tabIndex={0}
        aria-describedby="jump-tip"
        onPointerDown={() => jump(run.current)}
      />
      <div id="jump-tip">
        {out ? (
          <>
            <strong>
              {["Game over", "ක්‍රීඩාව අවසන්", "ஆட்டம் முடிந்தது"][lang]} · 🎁 {score}
            </strong>
            <button onClick={() => restart(round + 1)}>
              {["Run again", "නැවත දුවන්න", "மீண்டும் ஓடு"][lang]}
            </button>
          </>
        ) : (
          [
            "Tap the track or press Space / ↑ to jump",
            "පනින්න තිරය තට්ටු කරන්න හෝ Space / ↑ ඔබන්න",
            "குதிக்கத் திரையைத் தொடவும் அல்லது Space / ↑ அழுத்தவும்",
          ][lang]
        )}
      </div>
    </dialog>
  );
}
