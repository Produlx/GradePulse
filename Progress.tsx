import { useState } from "react";
import { subjects, identity } from "./subjects";
import { grade, gap } from "./grade";
import { model } from "./estimate";
import { districts, programmes, compare, universities } from "./admissions";
import type { Attempt } from "./main";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
export const words = [
  "Sign in / Sign up|Continue with Google|Sign out|Google sign-in is currently unavailable.|Save on this device only|Cancel|Private cloud history|Weekly|Monthly|Subject progress|Estimated Z-score history|University target|Choose a district|Choose a programme|2025/26 cutoff|Estimated gap|No supported three-subject results yet.|Save and compare your results across devices.|Could not sync. Check your connection and try again.|New test|No published cutoff|Personal best|Target",
  "පිවිසෙන්න / ලියාපදිංචි වන්න|Google සමඟ ඉදිරියට|ඉවත් වන්න|Google පිවිසුම දැනට ලබාගත නොහැක.|මෙම උපාංගයේ පමණක් සුරකින්න|අවලංගු කරන්න|පුද්ගලික ප්‍රතිඵල|සතිපතා|මාසික|විෂය ප්‍රගතිය|ඇස්තමේන්තුගත Z ඉතිහාසය|විශ්වවිද්‍යාල ඉලක්කය|දිස්ත්‍රික්කය|පාඨමාලාව|2025/26 කඩඉම|ඇස්තමේන්තුගත පරතරය|විෂය තුනක ප්‍රතිඵල නැත.|ඔබේ ප්‍රතිඵල සුරකින්න.|සමමුහුර්ත කළ නොහැක. නැවත උත්සාහ කරන්න.|නව පරීක්ෂණය|කඩඉමක් නැත|හොඳම ලකුණු|ඉලක්කය",
  "உள்நுழைய / பதிவு செய்ய|Google மூலம் தொடரவும்|வெளியேறு|Google உள்நுழைவு தற்போது கிடைக்கவில்லை.|இந்தச் சாதனத்தில் மட்டும் சேமி|ரத்துசெய்|தனிப்பட்ட வரலாறு|வாராந்திர|மாதாந்திர|பாட முன்னேற்றம்|மதிப்பிட்ட Z வரலாறு|பல்கலைக்கழக இலக்கு|மாவட்டம்|பாடநெறி|2025/26 வெட்டுப்புள்ளி|மதிப்பிட்ட இடைவெளி|மூன்று பாட முடிவுகள் இல்லை.|உங்கள் முடிவுகளைச் சேமிக்கவும்.|ஒத்திசைக்க முடியவில்லை. மீண்டும் முயலவும்.|புதிய தேர்வு|வெட்டுப்புள்ளி இல்லை|சிறந்த புள்ளி|இலக்கு",
].map((x) => x.split("|"));
export function Trends({
  history,
  lang,
}: {
  history: Attempt[];
  lang: number;
}) {
  const [district, D] = useState(""),
    [course, C] = useState("");
  const w = words[lang];
  const scores = new Map<
    string,
    { name: string; mark: string; target: Attempt["rows"][number]["target"] }[]
  >();
  const points = history
    .flatMap((h) => {
      const codes = h.rows.map((r) => {
        const k =
          subjects.find((s) => s.keys.includes(r.name.trim().toLowerCase()))
            ?.code ?? identity(r.name);
        scores.set(k, [...(scores.get(k) ?? []), r]);
        return k;
      });
      const m = model(
        codes,
        h.rows.map((r) => +r.mark),
      );
      return m
        ? [{ date: new Date(h.date).toLocaleDateString(), z: +m.z.toFixed(3) }]
        : [];
    })
    .reverse();
  const options = course && district ? compare(district, course) : [];
  return (
    <section className="mt-5">
      <h3>{w[9]}</h3>
      {Array.from(scores, ([k, rs]) => {
        const r = rs[0],
          best = Math.max(...rs.map((x) => +x.mark));
        return (
          <div className="my-4" key={k}>
            <b>
              {r.name} · {grade(+r.mark)}
            </b>
            <p>
              {rs
                .slice(0, 5)
                .reverse()
                .map((x) => x.mark)
                .join(" → ")}{" "}
              · {w[21]} {best} · {w[22]} {r.target} (+{gap(+r.mark, r.target)})
            </p>
            <progress className="w-full" max={100} value={r.mark} />
          </div>
        );
      })}
      <h3>{w[10]}</h3>
      {!points.length ? (
        <p>{w[16]}</p>
      ) : (
        <>
          <p>
            {points.at(-1)?.date} · ≈ {points.at(-1)?.z}
          </p>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={points}>
              <XAxis dataKey="date" />
              <YAxis width={45} domain={["auto", "auto"]} />
              <Tooltip />
              <Area dataKey="z" dot stroke="#674cd9" fill="#b9adff" />
            </AreaChart>
          </ResponsiveContainer>
          <h3>{w[11]}</h3>
          {[
            [district, D, districts, w[12]],
            [course, C, programmes, w[13]],
          ].map(([v, f, items, title]) => (
            <label key={String(title)}>
              {String(title)}
              <select
                value={String(v)}
                onChange={(e) => (f as typeof D)(e.target.value)}
              >
                <option value="">—</option>
                {(items as string[]).map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
          ))}
          {district && course && !options.length && <p>{w[20]}</p>}
          {options.map((o) => (
            <p key={o.uni}>
              {universities[o.uni]} · {w[14]} {o.score.toFixed(4)} · {w[15]}{" "}
              {points
                .slice(-4)
                .map((p) => Math.max(0, o.score - p.z).toFixed(3))
                .join(" → ")}
            </p>
          ))}
        </>
      )}
    </section>
  );
}
