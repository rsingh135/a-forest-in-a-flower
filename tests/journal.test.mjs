import test from "node:test";
import assert from "node:assert/strict";
import { Pool } from "../src/pool.ts";
import { snapshot, restore } from "../src/journal.ts";

test("feeding prioritizes the mother over a slightly closer nymph", () => {
  const p = new Pool();
  p.self.z = -0.55;
  p.act();
  assert.equal(p.fed, true);
  assert.equal(p.nearest, "frog");
});

test("a resumed larva remains the same swimmer in the live population", () => {
  const p = new Pool();
  p.seen.add("larva");
  p.switchTo("larva");
  p.time = 510;
  const { pool } = restore(snapshot(p, {}));
  assert.equal(pool.day, 3);
  assert.ok(pool.larvae.includes(pool.self));
  assert.equal(pool.hatchAt, Infinity);
  assert.ok(pool.escape > 0);
});
test("a field journal retains the clearing, photos and scent progress", () => {
  const p = new Pool();
  p.seen.add("bee");
  p.switchTo("bee");
  p.forestAction();
  const photos = { bee: "data:image/jpeg;base64,AA==" };
  const result = restore(snapshot(p, photos));
  assert.equal(result.pool.forest, true);
  assert.equal(result.pool.active, "bee");
  assert.deepEqual([...result.pool.scents], [0]);
  assert.deepEqual(result.photos, photos);
});
test("invalid snapshots are rejected", () => {
  assert.throws(() => restore('{"active":"frog"}'));
});
