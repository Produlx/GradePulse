import { test } from "node:test";
import assert from "node:assert/strict";
import { grade, gap } from "./grade.ts";
test("A/L grade boundaries with W for failure", () =>
  [0, 34, 35, 49, 50, 52, 54, 64, 65, 74, 75, 100].forEach((n, i) =>
    assert.equal(grade(n), "WWSSCCCCBBAA"[i]),
  ));
test("invalid input", () =>
  [-1, 101, NaN, 1.5].forEach((n) => assert.throws(() => grade(n))));
test("targets", () => {
  assert.equal(gap(49, "C"), 1);
  assert.equal(gap(50, "C"), 0);
  assert.equal(gap(68, "A"), 7);
  assert.equal(gap(80, "B"), 0);
});
import { markInput } from "./grade.ts";
test("mark fields cap at 100, reject non-integers and allow clearing", () => {
  for (const v of ["101", "999", "1000", "100"])
    assert.equal(markInput(v, "100"), "100");
  for (const v of ["-5", "3.5", "1e2"]) assert.equal(markInput(v, "42"), "42");
  for (const v of ["0", "99", ""]) assert.equal(markInput(v, "100"), v);
});
