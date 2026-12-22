import { model, plan } from "./estimate";
import { estimateLabels } from "./estimateLabels";
import { useState } from "react";
import { GraduationCap } from "lucide-react";
import {
  districts,
  universities,
  programmes,
  initialProgramme,
  compare,
  difference,
} from "./admissions";
import { grade } from "./grade";
import { identity, subjects } from "./subjects";
import { ui } from "./uniLabels";
import photos from "./campuses.json";
import "./university.css";

function Banner({ index }: { index: number }) {
  const photo = photos[index];
  const [failed, fail] = useState(false);
  return (
    <div className="campus">
      <svg
        viewBox="0 0 360 150"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        width="100%"
        height="145"
        style={{ filter: "hue-rotate(" + index * 26 + "deg)" }}
      >
        <rect width="360" height="150" fill="#393675" />
        <circle cx="266" cy="49" r="30" fill="#ffda9e" />
        <path
          fill="#8077cc"
          d="M0 62L75 90 154 45 221 87 322 55 360 79V150H0Z"
        />
        <path d="M0 82L66 64 176 105 301 78 360 92V150H0Z" fill="#51499e" />
        <path d="M34 132V78H326V132" fill="#c1bde7" />
        {Array.from({ length: 16 }, (_, i) => (
          <path
            key={i}
            fill="#453882"
            d={"M" + (42 + i * 18) + " 130v-32a5 5 0 0 1 10 0v32Z"}
          />
        ))}
        <path
          fill="#fff1d8"
          d="M100 74L180 33 260 74Z M109 77H251V83H109Z M107 129H253V135H107Z"
        />
        {[118, 141, 164, 187, 210, 233].map((x) => (
          <rect key={x} x={x} y="82" width="10" height="47" fill="#f8ead4" />
        ))}
        <circle cx="180" cy="58" r="8" fill="#715eaa" />
        <path
          fill="#28244c"
          d="M0 150V80Q36 55 51 135H309Q330 52 360 81V150Z"
        />
      </svg>
      {photo && !failed && (
        <>
          <img
            src={photo[1]!}
            loading="lazy"
            alt={photo[0]?.slice(5)}
            referrerPolicy="no-referrer"
            onError={() => fail(true)}
          />
          <div className="credit">
            <a
              href={
                "https://commons.wikimedia.org/wiki/" +
                encodeURIComponent(photo[0]!).replace("%3A", ":")
              }
              target="_blank"
              rel="noreferrer"
            >
              {photo[2]}
            </a>{" "}
            ·{" "}
            <a href={photo[4] || undefined} target="_blank" rel="noreferrer">
              {photo[3]}
            </a>
          </div>
        </>
      )}
    </div>
  );
}
export function University({
  rows,
  stream,
  lang,
}: {
  rows: { name: string; mark: string }[];
  stream: string;
  lang: number;
}) {
  const t = ui[lang];
  const codes = rows.map(
    (r) =>
      subjects.find((s) => s.keys.includes(r.name.trim().toLowerCase()))
        ?.code ?? identity(r.name),
  );
  const [district, D] = useState(""),
    [manual, M] = useState(""),
    [raw, Z] = useState(""),
    [limit, L] = useState(6);
  const programme = manual || initialProgramme(stream, codes);
  const list = compare(district, programme);
  const valid =
    /^[+-]?(?:\d+(?:\.\d{0,4})?|\.\d{1,4})$/.test(raw.trim()) &&
    Number.isFinite(Number(raw));
  const e = estimateLabels[lang],
    base = model(
      codes,
      rows.map((r) => Number(r.mark)),
    ),
    official = valid ? Number(raw) : null;
  const z = official ?? base?.z ?? null;
  const results = rows.map((r) => grade(+r.mark)).join(" · ");
  const nonMain = codes.some((c) => c === "12" || c === "13");
  return (
    <section className="universities">
      <div className="flex items-center gap-3">
        <GraduationCap size={32} />
        <h3>{t[0]}</h3>
      </div>
      <div className="results-line">
        {rows.map((r) => (
          <span key={r.name}>
            {r.name}{" "}
            <strong>
              {r.mark} · {grade(+r.mark)}
            </strong>
            {+r.mark < 35 && (
              <div>
                {t[18]}: {35 - Number(r.mark)}
              </div>
            )}
          </span>
        ))}
      </div>
      {nonMain ? (
        <p role="alert">{t[20]}</p>
      ) : (
        <>
          <div className="uni-fields">
            <label>
              {t[1]}
              <select
                value={district}
                onChange={(e) => {
                  D(e.target.value);
                  L(6);
                }}
              >
                <option value="">{t[5]}</option>
                {[...districts].sort().map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </label>
            <label>
              {t[2]}
              <select
                value={programme}
                onChange={(e) => {
                  M(e.target.value);
                  L(6);
                }}
              >
                <option value="*">{t[4]}</option>
                {programmes.map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {t[3]}
              <input
                type="text"
                placeholder="1.2500"
                maxLength={9}
                value={raw}
                aria-invalid={!!raw && !valid}
                onChange={(e) => Z(e.target.value)}
              />
            </label>
          </div>
          {raw && !valid && <p role="alert">{t[19]}</p>}
          <div className="prediction">
            {base ? (
              <div className="pred-number">
                {e[0]} <b>≈ {base.z.toFixed(2)}</b>
              </div>
            ) : (
              !valid && <p>{e[8]}</p>
            )}
            {valid && (
              <strong>
                {t[21]} · {Number(raw).toFixed(4)}
              </strong>
            )}
            <p>{e[1]}</p>
            <details>
              <summary>{e[5]}</summary>
              <p>{e[6]}</p>
              <a
                href="https://www.doenets.lk/images/resources/STAT/2025ALPOCFinal%20%20EDIT_1775557559480.pdf#page=25"
                target="_blank"
                rel="noreferrer"
              >
                {e[7]} ↗
              </a>
            </details>
          </div>
          <p>{t[14]}</p>
          <p>
            {
              [
                "The programme filter is a starting point. Subject eligibility is not verified.",
                "පාඨමාලාව යෝජනාවක් පමණි. විෂය සුදුසුකම් තහවුරු කර නැත.",
                "பாடநெறி ஒரு பரிந்துரை மட்டுமே. பாடத் தகுதி சரிபார்க்கப்படவில்லை.",
              ][lang]
            }
          </p>
          <div className="uni-links">
            <a
              href="https://www.ugc.ac.lk/downloads/admissions/cutoff_2026/COP_2025_2026-ENGLISH_Final.pdf"
              target="_blank"
              rel="noreferrer"
            >
              {t[16]} ↗
            </a>
            <a
              href="https://www.ugc.ac.lk/downloads/admissions/Handbook_2025_26/student_handbook_english.pdf"
              target="_blank"
              rel="noreferrer"
            >
              {t[17]} ↗
            </a>
            <a
              href="https://github.com/HiranthaSandaruwan/sri-lanka-university-cutoff-marks"
              target="_blank"
              rel="noreferrer"
            >
              {t[22]} · Hirantha Sandaruwan (CC BY 4.0)
            </a>
          </div>
          {district && (
            <>
              <p aria-live="polite">
                {list.length
                  ? district + " · " + list.length + " · " + t[10]
                  : t[12]}
              </p>
              <div className="uni-grid">
                {list.slice(0, limit).map((c) => {
                  const target = plan(base, c.score, official);
                  const delta = z === null ? null : difference(c.score, z);
                  return (
                    <article className="uni-card" key={c.uni + c.title}>
                      <Banner index={c.uni} />
                      <div className="uni-body">
                        <h4>{universities[c.uni]}</h4>
                        <div className="degree">
                          {c.title}
                          {c.apt && " · " + t[15]}
                        </div>
                        <div className="uni-score">
                          {t[6]}
                          <b>{c.score.toFixed(4)}</b>
                        </div>
                        <div>
                          {t[23]} · {results}
                        </div>
                        {z !== null && (
                          <div>
                            {valid ? t[21] : e[0]} ·{" "}
                            {valid ? z.toFixed(4) : "≈ " + z.toFixed(2)}
                          </div>
                        )}
                        {delta !== null && (
                          <div className={delta > 0 ? "delta below" : "delta"}>
                            {delta > 0
                              ? valid
                                ? t[7]
                                : e[10]
                              : delta < 0
                                ? valid
                                  ? t[8]
                                  : e[11]
                                : t[9]}{" "}
                            <b>
                              {valid
                                ? Math.abs(delta).toFixed(4)
                                : "≈ " + Math.abs(delta).toFixed(3)}
                            </b>
                          </div>
                        )}
                        {base && (
                          <div className="marks-plan">
                            {!target ? (
                              e[4]
                            ) : target.total === 0 ? (
                              e[3]
                            ) : (
                              <>
                                <div>
                                  {e[2]} <b>+{target.total}</b>
                                </div>
                                <div className="mt-2">{e[9]}</div>
                                {rows.map((r, i) => (
                                  <div key={r.name} className="plan-row">
                                    <span>{r.name}</span>
                                    <span>
                                      {r.mark} →{" "}
                                      {Number(r.mark) + target.extra[i]}{" "}
                                      <b>(+{target.extra[i]})</b>
                                    </span>
                                  </div>
                                ))}
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
              {limit < list.length && (
                <button className="mt-5" onClick={() => L(limit + 6)}>
                  {t[11]} ({list.length - limit})
                </button>
              )}
            </>
          )}
        </>
      )}
    </section>
  );
}
