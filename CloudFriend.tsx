import "./friend.css";
export function CloudFriend({ bye = false }: { bye?: boolean }) {
  return (
    <svg viewBox="0 0 220 136" aria-hidden="true" className="friend">
      <ellipse cx="109" cy="125" rx="59" ry="5" fill="#9784f6" opacity=".22" />
      <g className="friend-stars" fill="#ffbf48">
        <path d="M29 36q1 12 12 13-11 1-12 13-2-12-13-13 11-1 13-13M183 16q1 10 10 11-9 1-10 11-1-10-10-11 9-1 10-11" />
        <circle cx="48" cy="25" r="4" fill="#47ceb2" />
        <circle cx="198" cy="92" r="4" fill="#ab8bfb" />
      </g>
      <g className="friend-float" strokeLinecap="round" strokeLinejoin="round">
        <path
          d="M72 113C28 112 31 59 67 60C75 16 140 13 150 59C187 54 193 111 153 113Z"
          fill="#fdfcff"
          stroke="#9b8af1"
          strokeWidth="3"
        />
        <path d="M77 29v17q30-10 61 0V29" fill="#443391" />
        <path
          d="M55 24 107 6 161 24 108 41Z"
          fill="#7054ec"
          stroke="#503bb6"
          strokeWidth="2"
        />
        <path
          d="M108 23 61 26V47"
          fill="none"
          stroke="#ffbc40"
          strokeWidth="3"
        />
        <path d="M61 42l-5 12h10Z" fill="#ffbc40" />
        <g fill="#ffb1c6">
          <ellipse cx="75" cy="88" rx="9" ry="5" />
          <ellipse cx="143" cy="88" rx="9" ry="5" />
        </g>
        <g stroke="#30265b" strokeWidth="4" fill="none">
          <path
            d={
              bye
                ? "M80 77q6 8 12 0M126 77q6 8 12 0"
                : "M80 78q6-10 12 0M126 78q6-10 12 0"
            }
          />
          <path d="M102 86q7 10 14 0" />
        </g>
        <path
          className="wave"
          d="M156 99C148 84 157 64 169 68Q184 72 169 98"
          fill="#fff"
          stroke="#9b8af1"
          strokeWidth="3"
        />
      </g>
    </svg>
  );
}
export function Greeting({ bye, lang }: { bye: boolean; lang: number }) {
  return (
    <div className={"hello " + (bye ? "farewell" : "welcome")} role="status">
      <CloudFriend bye={bye} />
      <b>
        {
          (bye
            ? [
                "Signed out. See you soon!",
                "ඉවත් වුණා. නැවත හමුවෙමු!",
                "வெளியேறிவிட்டீர்கள். மீண்டும் சந்திப்போம்!",
              ]
            : [
                "Welcome to GradePulse!",
                "GradePulse වෙත සාදරයෙන් පිළිගනිමු!",
                "GradePulse உங்களை வரவேற்கிறது!",
              ])[lang]
        }
      </b>
    </div>
  );
}
