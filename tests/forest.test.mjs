import test from "node:test";
import assert from "node:assert/strict";
import { Pool, ground, leaves, nest, web, flowers } from "../src/pool.ts";
function descend() {
  const p = new Pool();
  p.tick(0.95, 0, 1, 0.4);
  assert.ok(p.switchTo("frog"));
  p.act();
  p.travel();
  assert.ok(p.forest);
  return p;
}
test("descend, approach the ant, deliver a leaf, return and revisit", () => {
  const p = descend();
  assert.equal(p.switchTo("ant"), false);
  for (let i = 0; i < 60; i++) p.tick(1 / 60, 0, 1, 0);
  assert.ok(p.switchTo("ant"));
  Object.assign(p.self, leaves);
  p.forestAction();
  assert.ok(p.carried);
  Object.assign(p.self, nest);
  p.forestAction();
  assert.equal(p.deliveries, 1);
  p.travel();
  assert.equal(p.forest, false);
  assert.equal(p.active, "frog");
  assert.ok(p.switchTo("ant"));
  assert.equal(p.forest, true);
  assert.equal(p.range("frog"), Infinity);
});
test("orchids are unique and a caught fly cannot be caught twice", () => {
  const p = descend();
  Object.assign(p.self, p.bodies.bee);
  assert.ok(p.switchTo("bee"));
  for (const f of flowers) {
    Object.assign(p.self, f, { y: ground(f.x, f.z) + 2 });
    p.forestAction();
    p.forestAction();
  }
  assert.equal(p.scents.size, 3);
  Object.assign(p.self, p.bodies.spider);
  assert.ok(p.switchTo("spider"));
  p.self.x = web.x + 1.1;
  p.self.y += 0.65;
  p.forestAction();
  p.forestAction();
  assert.equal(p.flies, 1);
});
