import { Sparkle } from "lucide-react";
import "./sky.css";
function Cloud({ side }: { side: string }) {
  return (
    <svg className={"puff " + side} viewBox="0 0 136 82" fill="none">
      <path
        d="M31 72C-2 72 1 30 29 31C37 -2 87 -4 97 32C135 24 142 72 108 72Z"
        fill="var(--cloud)"
        stroke="currentColor"
        strokeWidth="2.5"
      />
      <g stroke="currentColor" strokeWidth="3" strokeLinecap="round">
        <path d="M47 46q4 6 8 0M78 46q4 6 8 0M62 53q5 6 10 0" />
      </g>
      <g fill="#f996bd" opacity=".68">
        <ellipse cx="41" cy="54" rx="7" ry="3.5" />
        <ellipse cx="92" cy="54" rx="7" ry="3.5" />
      </g>
    </svg>
  );
}
export function Sky() {
  return (
    <div aria-hidden="true" className="sky">
      <Cloud side="east" />
      <Cloud side="west" />
      {[
        [5, 23, 20],
        [16, 18, 11],
        [73, 16, 16],
        [96, 44, 22],
        [3, 58, 14],
        [88, 86, 15],
        [23, 91, 19],
        [58, 78, 10],
        [81, 31, 12],
        [9, 81, 11],
      ].map(([x, y, size], i) => (
        <Sparkle
          key={i}
          size={size}
          fill="currentColor"
          strokeWidth={1}
          style={{
            left: x + "%",
            top: y + "%",
            animationDelay: -i * 2.7 + "s",
          }}
        />
      ))}
    </div>
  );
}
