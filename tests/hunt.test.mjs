import { Pool } from "../src/pool.ts";
import test from "node:test";
import assert from "node:assert/strict";
test("strike consumes one individual; another is immediately playable without recapture", () => {
  const p = new Pool();
  p.seen.add("hunter");
  p.switchTo("hunter");
  const victim = p.target,
    others = p.larvae.filter((l) => l !== victim);
  Object.assign(p.self, victim);
  p.act();
  assert.deepEqual(p.larvae, others);
  assert.equal(p.meal, victim);
  assert.equal(p.canFollow, true);
  assert.ok(p.switchTo("larva"));
  assert.ok(others.includes(p.self));
  for (let i = 0; i < 120; i++) p.tick(1 / 60, 0, 0, 0);
  assert.equal(p.active, "larva");
  assert.equal(p.meal, undefined);
});
