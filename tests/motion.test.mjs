import test from "node:test";
import assert from "node:assert/strict";
import { Pool } from "../src/pool.ts";
test("forward tracks the rotated view and coasts to a stop within a body length", () => {
  const p = new Pool();
  for (let i = 0; i < 30; i++) p.tick(1 / 60, 0, 1, 0, Math.PI / 2);
  assert.ok(p.self.x > 0.9 && Math.abs(p.self.z - 1.4) < 0.001);
  const x = p.self.x;
  for (let i = 0; i < 60; i++) p.tick(1 / 60, 0, 0, 0);
  assert.ok(p.self.x - x < 0.15);
});
test("diagonals do not accelerate the swimmer and switching cancels momentum", () => {
  const p = new Pool();
  for (let i = 0; i < 30; i++) p.tick(1 / 60, 1, 1, 0);
  assert.ok(Math.hypot(p.velocity.x, p.velocity.z) <= 2.25);
  assert.ok(p.switchTo("larva"));
  assert.equal(p.velocity.x, 0);
});
