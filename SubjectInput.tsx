import { useState, useId, useEffect } from "react";
import { suggest, streamNotice } from "./subjects";
export function SubjectInput({
  value,
  label,
  lang,
  stream,
  used,
  onChange,
}: {
  value: string;
  label: string;
  lang: number;
  stream: string;
  used: string[];
  onChange: (s: string) => void;
}) {
  const id = useId(),
    [open, show] = useState(false),
    [active, highlight] = useState(-1);
  const notice = streamNotice(value, stream, lang);
  const options = suggest(value, used, stream),
    visible = open && options.length > 0;
  function choose(i: number) {
    onChange(options[i].names[lang]);
    show(false);
    highlight(-1);
  }
  useEffect(() => {
    if (visible && active < 0) {
      const list = document.getElementById(id + "-list");
      if (list) list.scrollTop = 0;
    }
    if (visible && active >= 0)
      document
        .getElementById(id + "-" + active)
        ?.scrollIntoView({ block: "nearest" });
  }, [active, visible, id, value]);
  return (
    <div className="subject">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        role="combobox"
        aria-describedby={notice ? id + "-notice" : undefined}
        aria-autocomplete="list"
        autoComplete="off"
        aria-expanded={visible}
        aria-controls={visible ? id + "-list" : undefined}
        aria-activedescendant={
          visible && options[active] ? id + "-" + active : undefined
        }
        placeholder={
          ["Type a subject or code", "විෂය හෝ අංකය", "பாடம் அல்லது எண்"][lang]
        }
        maxLength={96}
        value={value}
        onFocus={() => show(true)}
        onClick={() => show(true)}
        onBlur={() => {
          show(false);
          highlight(-1);
        }}
        onChange={(e) => {
          onChange(e.target.value);
          show(true);
          highlight(-1);
        }}
        onKeyDown={(e) => {
          if (e.nativeEvent.isComposing) return;
          if (e.key === "Escape") {
            show(false);
            highlight(-1);
          }
          if (!options.length) return;
          if (["ArrowDown", "ArrowUp"].includes(e.key)) {
            e.preventDefault();
            show(true);
            highlight(
              e.key === "ArrowDown"
                ? (active + 1) % options.length
                : active <= 0
                  ? options.length - 1
                  : active - 1,
            );
          }
          if (visible && (active >= 0 || value.trim()) && e.key === "Enter") {
            e.preventDefault();
            choose(options[active] ? active : 0);
          }
        }}
      />
      {notice && (
        <div role="status" className="subject-notice" id={id + "-notice"}>
          <span aria-hidden="true">⚠</span>
          {notice}
        </div>
      )}
      {visible && (
        <ul id={id + "-list"} role="listbox" aria-label={label}>
          {options.map(({ code, names }, i) => (
            <li
              key={code}
              id={id + "-" + i}
              role="option"
              aria-selected={active === i}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => choose(i)}
            >
              <b>{code}</b>
              <span>
                {names[lang]}
                {lang !== 0 && <small>{names[0]}</small>}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
