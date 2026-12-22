import { test } from "node:test";
import assert from "node:assert/strict";
import {
  compare,
  courses,
  universities,
  districts,
  difference,
  initialProgramme,
} from "./admissions.ts";
test("UGC district coverage, ordering and NQC", () => {
  assert.equal(universities.length, 20);
  assert.equal(districts.length, 25);
  assert.equal(courses.length, 260);
  for (const c of courses) assert.equal(c.z.length, 25);
  const rows = compare("Colombo", "MEDICINE");
  assert.equal(rows.length, 11);
  assert.equal(rows.at(-1).score, 2.2721);
  assert.equal(rows[0].score, 1.8831);
  assert.equal(difference(2.2721, 2), 0.2721);
  assert.equal(difference(2.2721, 2.2721), 0);
  assert.equal(difference(1.8831, 2), -0.1169);
  assert.equal(initialProgramme("science", ["10", "02", "01"]), "ENGINEERING");
  assert.equal(
    initialProgramme("technology", ["67", "66", "20"]),
    "BIOSYSTEMS TECHNOLOGY (BST)",
  );
});
