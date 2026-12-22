import test from "node:test";
import assert from "node:assert/strict";
import { startRun, jump, step } from "./runner.ts";
test("ground gift and tree collision", () => {
  const r = startRun();
  for (let i = 0; i < 360; i++) step(r, 1 / 90);
  assert.equal(r.score, 1);
  assert.ok(r.out);
});
test("jump clears tree and collects high gift, then snowman stops Santa", () => {
  const r = startRun();
  for (let i = 0; i < 500; i++) {
    if (i === 170) jump(r);
    step(r, 1 / 90);
    if (i === 190) {
      const v = r.vy;
      jump(r);
      assert.equal(r.vy, v);
    }
  }
  assert.equal(r.score, 3);
  assert.ok(r.out);
  assert.ok(r.travel > 850);
});
