import test from "node:test";
import assert from "node:assert/strict";
import { Pool } from "../src/pool.ts";
test("first visit requires contact, returning does not", () => {
  const pool = new Pool();
  assert.equal(pool.switchTo("frog"), false);
  pool.tick(0.95, 0, 1, 0.4);
  pool.act();
  assert.ok(pool.fed);
  assert.ok(pool.switchTo("frog"));
  pool.act();
  pool.tick(1, 0, -1, 0);
  assert.ok(pool.revealed);
  assert.ok(pool.switchTo("tadpole"));
});
test("predation transfers control and replaces the consumed larva", () => {
  const pool = new Pool();
  pool.bodies.tadpole.x = 1.6;
  const old = pool.bodies.larva;
  assert.ok(pool.switchTo("larva"));
  for (let i = 0; i < 600; i++) pool.tick(1 / 60, 0, 0, 0);
  assert.equal(pool.active, "hunter");
  assert.notEqual(pool.bodies.larva, old);
  assert.equal(pool.caught, 1);
});
test("day rolls over and swimming stays in the pool", () => {
  const pool = new Pool();
  for (let i = 0; i < 2401; i++) pool.tick(0.1, 0, 1, -1);
  assert.equal(pool.day, 2);
  assert.ok(pool.self.z >= -2.9 && pool.self.y >= -2.65);
});
