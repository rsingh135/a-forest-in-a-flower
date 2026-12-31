import { test } from "node:test";
import assert from "node:assert/strict";
import { Pool, nest, leaves, chambers } from "../src/pool.ts";
import { restore, snapshot } from "../src/journal.ts";
test("leaf delivery opens the nest, where planting precedes feeding even after reloading", () => {
  const p = new Pool();
  p.seen.add("ant");
  p.switchTo("ant");
  Object.assign(p.self, nest);
  p.forestAction();
  assert.equal(p.below, false);
  Object.assign(p.self, leaves);
  p.forestAction();
  Object.assign(p.self, nest);
  p.forestAction();
  assert.equal(p.entrance, true);
  p.forestAction();
  assert.ok(p.below);
  Object.assign(p.self, chambers[2]);
  p.forestAction();
  assert.equal(p.stage, 0);
  Object.assign(p.self, chambers[0]);
  p.forestAction();
  const { pool } = restore(snapshot(p, {}));
  assert.equal(pool.stage, 1);
  assert.equal(pool.below, true);
  for (const station of chambers.slice(1)) {
    Object.assign(pool.self, station);
    pool.forestAction();
  }
  assert.equal(pool.tended, 1);
  pool.travel();
  assert.equal(pool.below, false);
  assert.equal(pool.active, "ant");
  assert.equal(pool.entrance, false);
});
