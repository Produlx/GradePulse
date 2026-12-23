import { Winter } from "./Winter";
import { Profile } from "./Profile";
import { CloudFriend, Greeting } from "./CloudFriend";
import { Trends, words } from "./Progress";
import {
  db,
  put,
  remove,
  readAll,
  start,
  googleAvailable,
  login,
  recover,
} from "./cloud";
import { Sky } from "./Sky";
import { downloadCard } from "./resultCard";
import { University } from "./University";
import { SubjectInput } from "./SubjectInput";
import {
  identity,
  streams,
  additions,
  streamName,
  chooseStream,
  streamLabel,
} from "./subjects";
import "./subject.css";
import { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { motion } from "motion/react";
import { get, set } from "idb-keyval";
import {
  AreaChart,
  Area,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import {
  Activity,
  Calculator,
  ChartSpline,
  Timer,
  Moon,
  Sun,
  Plus,
  X,
  Download,
  Bookmark,
  Trash2,
} from "lucide-react";
import { grade, gap, goals, markInput } from "./grade";
import { labels } from "./labels";
import "./style.css";
const blank = () => ({ name: "", mark: "", target: "A" as keyof typeof goals });
type Row = ReturnType<typeof blank>;
export type Attempt = Result;
type Result = { stream?: string; rows: Row[]; date: number; avg: number };
const languages = ["en", "si", "ta"];
function pref(key: string, initial = "") {
  try {
    return localStorage.getItem(key) ?? initial;
  } catch {
    return initial;
  }
}
function remember(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {}
}
function day(d: Date) {
  return new Date(+d - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
}
function App() {
  const [lang, L] = useState(+pref("language", "0")),
    [dark, D] = useState(pref("dark") === "true"),
    [page, P] = useState(0);
  const [rows, R] = useState([blank()]),
    [history, H] = useState<Result[]>([]),
    [ready, Ready] = useState(false),
    [error, E] = useState(false),
    [busy, B] = useState(false);
  const [extra, setExtra] = useState<string[]>(() => {
    try {
      return additions(JSON.parse(pref("extra-streams", "[]")));
    } catch {
      return [];
    }
  });
  const [reportYear, setReportYear] = useState<number | null>(null);
  useEffect(() => {
    fetch("/api/streams", {
      cache: "no-store",
      signal: AbortSignal.timeout(23000),
    })
      .then(async (response) => {
        if (!response.ok) throw Error();
        const data = await response.json();
        if (!Array.isArray(data.names) || !Number.isInteger(data.year))
          throw Error();
        const merged = additions([...extra, ...data.names]);
        remember("extra-streams", JSON.stringify(merged));
        setExtra(merged);
        setReportYear(data.year);
      })
      .catch(() => setReportYear(0));
  }, []);
  const [stream, setStream] = useState("");
  const [exam, Exam] = useState(pref("exam")),
    [left, T] = useState(1500),
    [end, End] = useState(0);
  const t = labels[lang],
    today = day(new Date());
  useEffect(() => {
    document.documentElement.lang = languages[lang];
    remember("language", String(lang));
    remember("dark", String(dark));
    remember("exam", exam);
  }, [lang, dark, exam]);
  const [user, U] = useState(""),
    [google, G] = useState<boolean | null>(null),
    [prompting, Q] = useState<Result | null | false>(false),
    [weekly, W] = useState(false);
  const w = words[lang];
  const [greeting, greet] = useState<"welcome" | "bye" | null>(null);
  useEffect(() => {
    if (sessionStorage.getItem("gp.bye")) {
      sessionStorage.removeItem("gp.bye");
      greet("bye");
    }
  }, []);
  useEffect(() => {
    if (!greeting) return;
    const timer = setTimeout(() => greet(null), 2800);
    return () => clearTimeout(timer);
  }, [greeting]);
  useEffect(() => {
    googleAvailable()
      .then(G)
      .catch(() => G(false));
    let active = true;
    start()
      .then(async ({ user: id, returning }) => {
        if (!active) return;
        U(id);
        const { data } = db.auth.onAuthStateChange((event, session) => {
          if (
            event === "SIGNED_OUT" ||
            (event === "SIGNED_IN" && session?.user.id !== id)
          ) {
            if (event === "SIGNED_OUT" && id)
              sessionStorage.setItem("gp.bye", "1");
            location.replace("/");
          }
        });
        unsubscribe = () => data.subscription.unsubscribe();
        if (returning) {
          P(1);
          greet("welcome");
        }
        const attempts = id
          ? await readAll(id)
          : await get<Result[]>("results");
        if (active) {
          H(attempts ?? []);
          Ready(true);
        }
      })
      .catch(() => {
        E(true);
        const a = recover();
        if (a) {
          R(a.rows);
          setStream(a.stream ?? "");
        }
      });
    let unsubscribe = () => {};
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);
  async function enter() {
    try {
      await login(prompting || undefined);
    } catch {
      E(true);
      Q(false);
    }
  }
  useEffect(() => {
    if (!end) return;
    const tick = () => {
      const n = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      T(n);
      if (!n) End(0);
    };
    tick();
    const timer = setInterval(tick, 250);
    return () => clearInterval(timer);
  }, [end]);
  async function save(data: Result[]) {
    B(true);
    try {
      if (user) {
        if (data.length > history.length) await put(user, data[0]);
        else {
          const h = history.find((x) => !data.includes(x));
          if (h) await remove(user, h.date);
        }
      } else await set("results", data);
      H(data);
      E(false);
      P(1);
    } catch {
      E(true);
    } finally {
      B(false);
    }
  }
  const valid = (r: Row) =>
    r.mark !== "" &&
    Number.isInteger(+r.mark) &&
    +r.mark >= 0 &&
    +r.mark <= 100;
  const complete = !!stream && rows.every(valid),
    ok =
      complete &&
      rows.every((r) => r.name.trim()) &&
      new Set(rows.map((r) => identity(r.name))).size === rows.length;
  const avg = rows.reduce((sum, r) => sum + Number(r.mark), 0) / rows.length;
  const sorted = [...(history[0]?.rows ?? [])].sort(
    (a, b) => +b.mark - +a.mark,
  );
  const monthly = new Map<string, number[]>();
  for (const h of [...history].reverse()) {
    const d = new Date(h.date);
    if (weekly) d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    const month = day(d).slice(0, weekly ? 10 : 7);
    monthly.set(month, [...(monthly.get(month) ?? []), h.avg]);
  }
  const data = Array.from(monthly, ([month, a]) => ({
    month,
    value: +(a.reduce((s, n) => s + n, 0) / a.length).toFixed(1),
  }));
  function download() {
    downloadCard(rows, streamName(stream, lang) ?? "", lang);
  }
  return (
    <div className={dark ? "app dark" : "app"}>
      <Sky />
      {greeting && <Greeting lang={lang} bye={greeting === "bye"} />}
      <header>
        <div className="wrap flex items-center justify-between gap-2">
          <strong className="flex items-center gap-2">
            <Activity className="logo" />
            GradePulse
          </strong>
          <div className="flex gap-2">
            <select
              aria-label="Language"
              value={lang}
              onChange={(e) => L(+e.target.value)}
            >
              {["English", "සිංහල", "தமிழ்"].map((s, i) => (
                <option key={s} value={i}>
                  {s}
                </option>
              ))}
            </select>
            <button aria-label={t[34]} onClick={() => D(!dark)}>
              {dark ? <Sun /> : <Moon />}
            </button>
            {user && (
              <Profile
                user={user}
                count={history.length}
                lang={lang}
                progress={() => P(1)}
                onError={() => E(true)}
              />
            )}
          </div>
        </div>
      </header>
      <Winter lang={lang} />
      <main className="wrap">
        <nav>
          {[Calculator, ChartSpline, Timer].map((Icon, i) => (
            <button key={i} aria-pressed={page === i} onClick={() => P(i)}>
              <Icon />
              {t[i]}
            </button>
          ))}
        </nav>
        <div className="flex flex-wrap gap-2 justify-end mb-4">
          {!user && (
            <button
              onClick={() => {
                Q(null);
                if (google !== false) return;
                G(null);
                googleAvailable()
                  .then(G)
                  .catch(() => G(false));
              }}
            >
              {w[0]}
            </button>
          )}
          {page === 1 && (
            <button
              onClick={() => {
                R([blank()]);
                P(0);
              }}
            >
              {w[19]}
            </button>
          )}
        </div>
        {error && (
          <p role="alert">
            {w[18]} <button onClick={() => location.reload()}>↻</button>
          </p>
        )}
        {prompting !== false && (
          <dialog
            className="account"
            aria-label={w[0]}
            ref={(node) => {
              if (node && !node.open) node.showModal();
            }}
            onCancel={() => Q(false)}
          >
            <CloudFriend />
            <small>GradePulse</small>
            <h3>{w[0]}</h3>
            <p>{w[17]}</p>
            <a
              className="underline text-sm"
              href="/privacy.html"
              target="_blank"
              rel="noreferrer"
            >
              Privacy
            </a>
            {google === null ? (
              <p role="status">
                {
                  [
                    "Connecting to Google…",
                    "Google වෙත සම්බන්ධ වෙමින්…",
                    "Google உடன் இணைக்கிறது…",
                  ][lang]
                }
              </p>
            ) : google ? (
              <button className="primary" onClick={enter}>
                {w[1]}
              </button>
            ) : (
              <p>{w[3]}</p>
            )}
            {prompting && google === false && (
              <button
                onClick={() => {
                  save([prompting, ...history]);
                  Q(false);
                }}
              >
                {w[4]}
              </button>
            )}
            <button onClick={() => Q(false)}>{w[5]}</button>
          </dialog>
        )}
        <motion.div
          key={page}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <small>SRI LANKA &nbsp; / &nbsp; GCE A/L</small>
          <h1>{t[[3, 15, 2][page]]}</h1>
          {page === 0 ? (
            <>
              <p>{t[4]}</p>
              <div className="layout">
                <section>
                  <label className="stream-choice">
                    {streamLabel[lang]}
                    <select
                      required
                      value={stream}
                      onChange={(e) => setStream(e.target.value)}
                    >
                      <option disabled value="">
                        {chooseStream[lang]}
                      </option>
                      {[
                        ...streams,
                        ...extra.map((n) => ({
                          id: "report:" + n,
                          names: [n, n, n],
                        })),
                      ].map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.names[lang]}
                        </option>
                      ))}
                    </select>
                  </label>
                  <a
                    className="block text-sm mb-3 underline"
                    href="https://www.doenets.lk/statistics"
                    target="_blank"
                    rel="noreferrer"
                  >
                    {reportYear === null
                      ? [
                          "Checking streams…",
                          "විෂය ධාරා පරීක්ෂා කරමින්…",
                          "பிரிவுகள் சரிபார்க்கப்படுகின்றன…",
                        ][lang]
                      : reportYear
                        ? ["Exam report", "විභාග වාර්තාව", "பரீட்சை அறிக்கை"][lang] +
                          " · " +
                          reportYear
                        : [
                            "Using saved streams",
                            "සුරැකි විෂය ධාරා",
                            "சேமித்த பிரிவுகள்",
                          ][lang]}
                  </a>
                  <fieldset
                    disabled={!stream}
                    className="min-w-0 disabled:opacity-50"
                  >
                    {rows.map((r, i) => {
                      function change(p: Partial<Row>) {
                        R(rows.map((x, j) => (j === i ? { ...x, ...p } : x)));
                      }
                      const n = +r.mark,
                        next = Object.values(goals)
                          .reverse()
                          .find((x) => x > n);
                      return (
                        <article key={i}>
                          <div className="inputs">
                            <SubjectInput
                              stream={stream}
                              label={t[5] + " " + (i + 1)}
                              value={r.name}
                              lang={lang}
                              used={rows
                                .filter((x) => x !== r)
                                .map((x) => x.name)}
                              onChange={(name) => change({ name })}
                            />
                            <label>
                              {t[6]}
                              <input
                                type="number"
                                inputMode="numeric"
                                min="0"
                                max="100"
                                placeholder="0–100"
                                value={r.mark}
                                onKeyDown={(e) => {
                                  if (
                                    !e.ctrlKey &&
                                    !e.metaKey &&
                                    ["e", "E", "-", "+", ".", ","].includes(
                                      e.key,
                                    )
                                  )
                                    e.preventDefault();
                                }}
                                onPaste={(e) => {
                                  if (
                                    !/^\d+$/.test(
                                      e.clipboardData.getData("text").trim(),
                                    )
                                  )
                                    e.preventDefault();
                                }}
                                onChange={(e) => {
                                  const field = e.currentTarget;
                                  const mark = markInput(field.value, r.mark);
                                  if (
                                    field.value !== mark ||
                                    field.validity.badInput
                                  )
                                    field.value = mark;
                                  change({ mark });
                                }}
                              />
                            </label>
                            <label>
                              {t[7]}
                              <select
                                value={r.target}
                                onChange={(e) =>
                                  change({
                                    target: e.target.value as Row["target"],
                                  })
                                }
                              >
                                {Object.keys(goals).map((g) => (
                                  <option key={g}>{g}</option>
                                ))}
                              </select>
                            </label>
                            {rows.length > 1 && (
                              <button
                                aria-label={t[33]}
                                onClick={() => R(rows.filter((x) => x !== r))}
                              >
                                <X />
                              </button>
                            )}
                          </div>
                          {valid(r) && (
                            <div className="mt-4">
                              <div className="track">
                                <motion.div animate={{ width: n + "%" }} />
                              </div>
                              <p>
                                {gap(n, r.target)
                                  ? gap(n, r.target) + " " + t[14]
                                  : t[13]}{" "}
                                {next &&
                                  " · " +
                                    t[35] +
                                    " " +
                                    grade(next) +
                                    " (+" +
                                    (next - n) +
                                    ")"}
                              </p>
                            </div>
                          )}
                        </article>
                      );
                    })}
                    {rows.length < 3 && (
                      <button onClick={() => R([...rows, blank()])}>
                        <Plus />
                        {t[8]}
                      </button>
                    )}
                    <p>{t[12]}</p>
                  </fieldset>
                </section>
                <aside>
                  <div className="hero">
                    <b>
                      {t[38]}
                      {stream && " · " + streamName(stream, lang)}
                    </b>
                    <motion.h2
                      aria-live="polite"
                      key={avg}
                      initial={{ opacity: 0.6 }}
                      animate={{ opacity: 1 }}
                    >
                      {complete ? avg.toFixed(1) + "%" : "—"}
                    </motion.h2>
                    {t[11]}
                    {rows.map((r, i) => (
                      <div className="result" key={i}>
                        <span>{r.name || t[5] + " " + (i + 1)}</span>
                        <b>{valid(r) ? grade(+r.mark) : "–"}</b>
                      </div>
                    ))}
                    {complete && (
                      <div className="mt-4">
                        {rows.every((r) => !gap(+r.mark, r.target))
                          ? t[37]
                          : t[36]}
                      </div>
                    )}
                  </div>
                  <button
                    className="primary"
                    disabled={!ok || busy || !ready}
                    onClick={() =>
                      user
                        ? save([
                            { stream, rows, date: Date.now(), avg },
                            ...history,
                          ])
                        : Q({ stream, rows, date: Date.now(), avg })
                    }
                  >
                    <Bookmark />
                    {t[9]}
                  </button>
                  <button disabled={!ok} onClick={download}>
                    <Download />
                    {t[10]}
                  </button>
                </aside>
              </div>
              {ok && rows.length === 3 && (
                <University rows={rows} stream={stream} lang={lang} />
              )}
            </>
          ) : page === 1 ? (
            history.length ? (
              <>
                <p>{user ? w[6] : t[30]}</p>
                <section>
                  <div className="flex flex-wrap justify-between gap-5">
                    <div>
                      {t[16]}
                      <h3>
                        {Math.max(...history.map((h) => h.avg)).toFixed(1)}%
                      </h3>
                    </div>
                    {sorted.length > 1 &&
                      (sorted[0].mark === sorted.at(-1)?.mark ? (
                        <b>{t[41]}</b>
                      ) : (
                        [0, 1].map((i) => (
                          <div key={i}>
                            {t[17 + i]}
                            <h3>
                              {sorted
                                .filter(
                                  (r) =>
                                    +r.mark ===
                                    +sorted[i ? sorted.length - 1 : 0].mark,
                                )
                                .map((r) => r.name)
                                .join(", ")}
                            </h3>
                          </div>
                        ))
                      ))}
                  </div>
                  <div className="flex gap-2 mt-8">
                    {[false, true].map((v) => (
                      <button
                        key={String(v)}
                        aria-pressed={weekly === v}
                        className={weekly === v ? "primary" : ""}
                        onClick={() => W(v)}
                      >
                        {v ? w[7] : w[8]}
                      </button>
                    ))}
                  </div>
                  <ResponsiveContainer width="100%" height={220}>
                    <AreaChart data={data}>
                      <XAxis dataKey="month" />
                      <YAxis domain={[0, 100]} width={36} />
                      <Tooltip contentStyle={{ color: "#251967" }} />
                      <Area
                        name={t[11]}
                        dataKey="value"
                        stroke="#8875ff"
                        fill="#9885ff"
                        dot
                        strokeWidth={3}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </section>
                <Trends history={history} lang={lang} />
                <h3 className="my-5">{t[21]}</h3>
                {history.map((h) => (
                  <section key={h.date} className="mb-3">
                    {h.stream && <b>{streamName(h.stream, lang)}</b>}
                    <div className="flex items-center justify-between">
                      <b>
                        {new Date(h.date).toLocaleString(languages[lang])} ·{" "}
                        {h.avg.toFixed(1)}%
                      </b>
                      <button
                        disabled={busy}
                        aria-label={t[39]}
                        onClick={() =>
                          confirm(t[22]) && save(history.filter((x) => x !== h))
                        }
                      >
                        <Trash2 />
                      </button>
                    </div>
                    {h.rows.map((r) => (
                      <p key={r.name}>
                        {r.name} · {r.mark} / 100 · {grade(+r.mark)} →{" "}
                        {r.target}
                      </p>
                    ))}
                  </section>
                ))}
              </>
            ) : (
              <section>{t[19]}</section>
            )
          ) : (
            <div className="layout">
              <section>
                <h3>{t[23]}</h3>
                <label>
                  {t[32]}
                  <input
                    type="date"
                    min={today}
                    value={exam}
                    onChange={(e) => Exam(e.target.value)}
                  />
                </label>
                {exam && (
                  <h3>
                    {exam < today
                      ? t[40]
                      : t[24] +
                        " · " +
                        Math.round(
                          (Date.parse(exam) - Date.parse(today)) / 86400000,
                        )}
                  </h3>
                )}
              </section>
              <div className="hero">
                <b>{t[25]}</b>
                <h2>
                  {String(Math.floor(left / 60)).padStart(2, "0")}:
                  {String(left % 60).padStart(2, "0")}
                </h2>
                {!left && t[29]}
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() =>
                      End(end ? 0 : Date.now() + (left || 1500) * 1000)
                    }
                  >
                    {end ? t[27] : t[26]}
                  </button>
                  <button
                    onClick={() => {
                      End(0);
                      T(1500);
                    }}
                  >
                    {t[28]}
                  </button>
                </div>
              </div>
            </div>
          )}
        </motion.div>
        <footer className="mt-8 text-center text-sm">
          <a className="underline" href="/privacy.html">
            GradePulse · Privacy
          </a>
          <p className="mt-2">
            © {new Date().getFullYear()} GradePulse. All rights reserved.
          </p>
          <p className="mt-1">
            Powered by <strong>Dulsath Withanage</strong>
          </p>
        </footer>
      </main>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
if (import.meta.env.PROD && "serviceWorker" in navigator)
  navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" });
