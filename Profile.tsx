import { useEffect, useRef, useState, useId } from "react";
import {
  ChevronDown,
  CircleUserRound,
  ChartSpline,
  LogOut,
  X,
  Sparkles,
} from "lucide-react";
import { db } from "./cloud";
import "./profile.css";
const copy = [
  ["My profile", "My progress", "Log out", "Close", "Saved results", "Student"],
  ["මගේ පැතිකඩ", "මගේ ප්‍රගතිය", "ඉවත් වන්න", "වසන්න", "සුරැකි ප්‍රතිඵල", "ශිෂ්‍ය"],
  [
    "என் சுயவிவரம்",
    "என் முன்னேற்றம்",
    "வெளியேறு",
    "மூடு",
    "சேமித்த முடிவுகள்",
    "மாணவர்",
  ],
];
export function Profile({
  user,
  lang,
  count,
  progress,
  onError,
}: {
  user: string;
  lang: number;
  count: number;
  progress: () => void;
  onError: () => void;
}) {
  const t = copy[lang],
    id = useId();
  const root = useRef<HTMLDivElement>(null),
    trigger = useRef<HTMLButtonElement>(null),
    dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false),
    [failed, fail] = useState(false),
    [leaving, leave] = useState(false);
  const [person, setPerson] = useState({ name: "", photo: "", email: "" });
  useEffect(() => {
    const { data } = db.auth.onAuthStateChange((_, s) => {
      if (s?.user.id !== user) return;
      const m = s.user.user_metadata || {};
      const name =
        [m.full_name, m.name].find((v) => typeof v === "string" && v.trim()) ||
        "";
      const photo =
        [m.avatar_url, m.picture].find(
          (v) =>
            typeof v === "string" &&
            /^https:\/\/[a-z0-9-]+\.googleusercontent\.com\//i.test(v),
        ) || "";
      setPerson({ name, photo, email: s.user.email || "" });
    });
    return () => data.subscription.unsubscribe();
  }, [user]);
  useEffect(() => {
    if (!open) return;
    function outside(e: Event) {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    }
    function key(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", key);
    };
  }, [open]);
  const name = person.name || person.email.split("@")[0] || t[5];
  const avatar = (
    <span className="portrait" aria-hidden="true">
      {person.photo && !failed ? (
        <img
          src={person.photo}
          alt=""
          referrerPolicy="no-referrer"
          onError={() => fail(true)}
        />
      ) : (
        Array.from(name)[0]?.toUpperCase()
      )}
    </span>
  );
  async function logout() {
    leave(true);
    try {
      const { error } = await db.auth.signOut({ scope: "local" });
      if (error) throw error;
    } catch {
      leave(false);
      setOpen(false);
      onError();
    }
  }
  return (
    <div className="profile" ref={root}>
      <button
        className="profile-toggle"
        ref={trigger}
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={() => setOpen(!open)}
      >
        {avatar}
        <span>{name}</span>
        <ChevronDown />
      </button>
      {open && (
        <div id={id} className="profile-pop">
          <div className="profile-top">
            {avatar}
            <b>{name}</b>
            <Sparkles size={20} />
          </div>
          <button
            onClick={() => {
              setOpen(false);
              dialog.current?.showModal();
            }}
          >
            <CircleUserRound />
            {t[0]}
          </button>
          <button
            onClick={() => {
              setOpen(false);
              progress();
              window.scrollTo(0, 0);
            }}
          >
            <ChartSpline />
            {t[1]}
          </button>
          <button disabled={leaving} onClick={logout}>
            <LogOut />
            {t[2]}
          </button>
        </div>
      )}
      <dialog
        ref={dialog}
        className="account profile-detail"
        aria-label={t[0]}
        onClose={() => trigger.current?.focus()}
      >
        <button
          className="profile-close"
          aria-label={t[3]}
          onClick={() => dialog.current?.close()}
        >
          <X />
        </button>
        <small>{t[0]}</small>
        {avatar}
        <h3>{name}</h3>
        <p>{person.email}</p>
        <p>
          {t[4]} · {count}
        </p>
        <button
          className="primary"
          onClick={() => {
            dialog.current?.close();
            progress();
            window.scrollTo(0, 0);
          }}
        >
          {t[1]}
        </button>
      </dialog>
    </div>
  );
}
