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
import { moments, model, plan } from "./estimate.ts";
test("historical grade bands, sample checks and balanced targets", () => {
  const stats = moments([1, 0, 0, 0, 0]);
  assert.equal(stats.mean, 17);
  assert.ok(Math.abs(stats.sd ** 2 - 102) < 1e-10);
  const codes = ["01", "02", "09"];
  const base = model(codes, [75, 70, 65]);
  assert.ok(base);
  assert.equal(model(["01", "01", "09"], base.marks), null);
  assert.equal(model(["11", "02", "09"], base.marks), null);
  assert.equal(model(["x", "02", "09"], base.marks), null);
  assert.equal(plan(base, base.z).total, 0);
  assert.equal(plan(base, 2, 2.1).total, 0);
  assert.equal(plan(base, 9), null);
  for (const cut of [1.8831, 2.2721]) {
    const p = plan(base, cut);
    assert.ok(p.total > 0);
    const achieved = model(
      codes,
      base.marks.map((m, i) => m + p.extra[i]),
    );
    assert.ok(achieved.z >= cut);
    assert.ok(Math.abs(achieved.z - p.projected) < 1e-9);
  }
  assert.deepEqual(plan(model(codes, [100, 34, 99]), -2).extra, [0, 1, 0]);
});
