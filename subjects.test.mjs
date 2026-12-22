import { test } from "node:test";
import assert from "node:assert/strict";
import { subjects, suggest, identity } from "./subjects.ts";
test("all 64 entries can be found by code and translated names", () => {
  assert.equal(new Set(subjects.map((s) => s.code)).size, 64);
  for (const s of subjects) {
    assert.equal(suggest(s.code, [])[0].code, s.code);
    for (const n of s.names) assert.equal(identity(n), s.code);
  }
});
test("prefixes, aliases and exclusion", () => {
  for (const [q, c] of [
    ["PhY", "01"],
    ["ICT", "20"],
    ["combined maths", "10"],
    ["SFT", "67"],
    ["ජීව විද්‍යාව", "09"],
    ["கணிதம்", "07"],
  ])
    assert.equal(suggest(q, [])[0].code, c);
  assert.equal(
    suggest("phy", ["භෞතික විද්‍යාව"]).some((s) => s.code === "01"),
    false,
  );
  assert.deepEqual(suggest("custom subject", []), []);
});
test("stream ordering keeps every elective searchable", () => {
  for (const [stream, first] of [
    ["commerce", "33"],
    ["technology", "65"],
    ["arts", "71"],
    ["science", "01"],
  ]) {
    const list = suggest("", [], stream);
    assert.equal(list.length, 64);
    assert.equal(list[0].code, first);
    assert.equal(suggest("ICT", [], stream)[0].code, "20");
  }
});
import { parseStreams, latest } from "./report.js";
import { additions, streamName } from "./subjects.ts";
test("report adds new streams and skips aliases and non-stream rows", () => {
  const page =
    "Performance of All Candidates by Subject Stream\n" +
    [
      "Bio Science",
      "Physical Science",
      "Commerce",
      "Arts",
      "Engineering Technology",
      "Bio Systems Technology",
      "Example Studies",
      "None",
    ]
      .map((s, i) => i + 1 + ". " + s + " 100 40 40.00")
      .join("\n");
  assert.deepEqual(additions(parseStreams([page])), ["Example Studies"]);
  assert.equal(streamName("report:Example Studies", 2), "Example Studies");
  assert.throws(() => parseStreams(["Unrecognized report"]));
  assert.throws(() =>
    latest([
      {
        title: { en: "Performance of Candidates A/L 2027" },
        links: [
          {
            link: { en: "https://example.com/images/resources/STAT/test.pdf" },
          },
        ],
      },
    ]),
  );
});
import { streamNotice } from "./subjects.ts";
test("warn per row without rejecting electives or unknown stream mappings", () => {
  for (const term of ["Economics", "econ", "21", "ආර්ථික විද්‍යාව", "பொருளியல்"]) {
    assert.match(streamNotice(term, "technology", 0), /third subject/);
    assert.equal(streamNotice(term, "commerce", 0), "");
  }
  assert.match(streamNotice("Physics", "commerce", 0), /Check your/);
  assert.equal(streamNotice("Physics", "report:Example Studies", 0), "");
  assert.equal(streamNotice("PhySic", "commerce", 0), "");
});
