import { GiftRun, titles } from "./GiftRun";
import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";
import "./winter.css";

function December() {
  const now = new Date();
  return now.getMonth() === 11;
}
export function Winter({ lang }: { lang: number }) {
  const [playing, play] = useState(false);
  const [active, setActive] = useState(December);
  useEffect(() => {
    let timer: number;
    function update() {
      clearTimeout(timer);
      setActive(December());
      if (!December()) play(false);
      const now = new Date(),
        next = new Date(now);
      next.setHours(24, 0, 0, 0);
      timer = window.setTimeout(update, next.getTime() - now.getTime() + 50);
    }
    update();
    document.addEventListener("visibilitychange", update);
    window.addEventListener("focus", update);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", update);
      window.removeEventListener("focus", update);
    };
  }, []);
  return active ? (
    <>
      <Festival label={titles[lang]} open={() => play(true)} />
      {playing && <GiftRun lang={lang} exit={() => play(false)} />}
    </>
  ) : null;
}

function Reindeer() {
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <g stroke="#764138" strokeWidth="3.2" fill="none">
        <path d="M48 22Q39 14 40 4m2 9-7-4m19 11Q49 9 55 3m-2 9 6-5" />
      </g>
      <path d="M12 35Q1 24 3 36Q6 42 14 41" fill="#fff5dc" />
      <g className="hooves" stroke="#874837" strokeWidth="5" fill="none">
        <path d="M16 43 9 53 1 53M35 43 46 49 55 43" />
        <path d="M22 45 18 55 10 61M30 44 38 55 47 56" stroke="#b86b41" />
      </g>
      <ellipse cx="24" cy="39" rx="19" ry="10" fill="#c67c47" />
      <path d="M31 33Q38 32 43 18L51 24 39 45 32 44" fill="#c67c47" />
      <path d="M45 25Q30 25 33 17Q39 16 45 25" fill="#a65a3d" />
      <ellipse cx="51" cy="24" rx="11" ry="9" fill="#d58e50" />
      <ellipse cx="59" cy="27" rx="7" ry="5" fill="#ffe5bd" />
      <circle cx="53" cy="21" r="1.9" fill="#261735" />
      <circle cx="65" cy="24" r="3.6" fill="#fa495c" />
      <path d="M37 28l8 5" stroke="#218f85" strokeWidth="5" />
      <circle cx="44" cy="35" r="3" fill="#ffd261" />
    </g>
  );
}
function Sleigh() {
  return (
    <svg viewBox="0 0 268 88" className="sleigh">
      <g fill="#ffc550">
        <path d="m11 37 2 6 6 2-6 2-2 6-2-6-6-2 6-2ZM25 14l2 4 4 2-4 1-2 5-2-5-4-1 4-2Z" />
        <circle cx="7" cy="66" r="2.6" />
      </g>
      <path
        d="M77 44Q120 75 153 43Q191 65 233 35"
        fill="none"
        stroke="#b88c52"
        strokeWidth="2"
      />
      <g transform="translate(112 14)">
        <Reindeer />
      </g>
      <g transform="translate(193 5)">
        <Reindeer />
      </g>
      <path
        d="M28 59Q17 40 42 29L35 21 51 24 49 30Q68 39 57 59"
        fill="#438f83"
      />
      <path d="M40 29l12 2" stroke="#ffd57e" strokeWidth="4" />
      <path d="M56 56Q53 30 70 31Q87 30 88 59" fill="#d23756" />
      <circle cx="71" cy="25" r="14" fill="#ffc197" />
      <path
        d="M58 25Q65 35 71 31Q77 35 85 24Q90 40 70 47Q54 39 58 25"
        fill="#fff"
        stroke="#e6def7"
      />
      <path d="M56 18Q59 -5 81 11L91 17 75 14 83 19" fill="#ee4358" />
      <path
        d="M57 18Q70 13 84 19"
        stroke="#fff"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <circle cx="91" cy="17" r="4" fill="#fff" />
      <g fill="#39223b">
        <circle cx="67" cy="24" r="1.7" />
        <circle cx="77" cy="24" r="1.7" />
      </g>
      <path d="M83 42 95 32" stroke="#da3853" strokeWidth="9" />
      <circle cx="96" cy="31" r="5" fill="#2a8279" />
      <path
        d="M43 65v12m38-12v12m-53 1h62q15 0 15-9"
        stroke="#c98b37"
        strokeWidth="4"
        fill="none"
        strokeLinecap="round"
      />
      <path d="M21 48Q59 61 93 52L83 70H40Q27 69 21 48" fill="#bd284b" />
      <path
        d="M19 46Q64 64 97 49"
        stroke="#ffd26e"
        strokeWidth="5"
        fill="none"
        strokeLinecap="round"
      />
      <path d="M55 58h10v9H55z" fill="#ffcb61" />
    </svg>
  );
}
function flight() {
  return {
    direction: Math.random() < 0.5 ? -1 : 1,
    offset: Math.random() * 10,
    duration: 7 + Math.random() * 3,
  };
}
type Trigger = { label: string; open: () => void };
function Festival(props: Trigger) {
  const reduced = useReducedMotion();
  const [ride, setRide] = useState(() => ({ ...flight(), id: 0 }));
  useEffect(() => {
    if (reduced) return;
    const timer = setInterval(() => {
      const next = flight();
      setRide((old) => ({ ...next, id: old.id + 1 }));
    }, 15000);
    return () => clearInterval(timer);
  }, [reduced]);
  return (
    <div className="winter">
      <div aria-hidden="true" className="flurries">
        {!reduced &&
          Array.from({ length: 64 }, (_, i) => (
            <i
              key={i}
              style={{
                left: ((i * 61.79) % 100) + "%",
                width: 3 + (i % 5),
                animationDuration: 11 + (i % 13) + "s",
                animationDelay: -((i * 3.37) % 23) + "s",
              }}
            />
          ))}
      </div>
      {!reduced && (
        <div
          className="flight"
          key={ride.id}
          style={{
            transform: "scaleX(" + ride.direction + ")",
            top: ride.offset,
          }}
        >
          <div style={{ animationDuration: ride.duration + "s" }}>
            <Sleigh />
          </div>
        </div>
      )}
      <Ground {...props} />
    </div>
  );
}
function Pine() {
  return (
    <g>
      <rect x="36" y="91" width="9" height="20" rx="2" fill="#966343" />
      {[2, 1, 0].map((i) => (
        <g
          key={i}
          transform={
            "translate(40 " + (10 + i * 20) + ") scale(" + (1 + i * 0.28) + ")"
          }
        >
          <path
            d="M0 0L-24 34Q0 41 24 34Z"
            fill={i === 1 ? "var(--pine2)" : "var(--pine)"}
          />
          <path
            d="M0 0L-14 20Q-8 23 -5 17Q0 23 5 16Q10 21 13 18Z"
            fill="var(--snow)"
          />
          <path
            d="M-16 23Q-1 35 17 24"
            stroke="#ffd278"
            strokeWidth="1.3"
            fill="none"
          />
          <g className="baubles">
            <circle cx="-12" cy="27" r="2.8" fill="#ff8094" />
            <circle cy="29" r="2.6" fill="#ffe37b" />
            <circle cx="12" cy="27" r="2.8" fill="#afa2fc" />
          </g>
        </g>
      ))}
      <path d="M40 0l3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1Z" fill="#ffbd46" />
    </g>
  );
}
function Ground({ open, label }: Trigger) {
  return (
    <div
      className="banks"
      role="button"
      aria-label={label}
      tabIndex={0}
      onClick={open}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open();
        }
      }}
    >
      <svg viewBox="0 0 1200 150" preserveAspectRatio="none">
        <path
          fill="var(--drift)"
          d="M0 87 Q190 150 350 118 T660 122 T980 114 Q1140 109 1200 78V150H0Z"
        />
        <path
          fill="var(--snow)"
          d="M0 107 Q140 90 300 132 Q400 150 540 124 T820 131 Q930 141 1200 95V150H0Z"
        />
        {Array.from({ length: 27 }, (_, i) => (
          <circle
            key={i}
            cx={15 + i * 45}
            cy={137 + Math.sin(i) * 6}
            r={3}
            fill={["#fb96a4", "#9584ed", "#ffcd5d", "#52c7b5"][i % 4]}
          />
        ))}
      </svg>
      {["left", "right"].map((side) => (
        <svg key={side} className={"grove " + side} viewBox="0 0 145 122">
          <g transform="translate(60 42) scale(.64)">
            <Pine />
          </g>
          <g transform="translate(3 3)">
            <Pine />
          </g>
          {[0, 1].map((i) => (
            <g
              key={i}
              transform={
                "translate(" +
                (57 + i * 28) +
                " " +
                (91 + i * 8) +
                ") scale(" +
                (1 - i * 0.26) +
                ")"
              }
            >
              <rect
                width="26"
                height="23"
                rx="3"
                fill={i ? "#7561d7" : "#e95879"}
              />
              <path
                d="M13 0V23M0 6H26M13 0Q-3-12 13 0Q29-12 13 0"
                stroke="#ffe08b"
                strokeWidth="3"
                fill="none"
              />
            </g>
          ))}
        </svg>
      ))}
    </div>
  );
}
