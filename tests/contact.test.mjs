import test from "node:test";
import assert from "node:assert/strict";
import { Pool, web, webHeight, ground } from "../src/pool.ts";

function move(pool, right, forward, frames = 90) {
  for (let i = 0; i < frames; i++) pool.tick(1 / 60, right, forward, 0);
}
test("a grounded frog cannot run through an ant; trail workers give way", () => {
  const p = new Pool();
  p.seen.add("frog");
  p.switchTo("frog");
  p.act();
  p.travel();
  move(p, 0, 1, 180);
  assert.ok(p.self.z > p.bodies.ant.z + 1);
  Object.assign(p.self, { x: 2, z: 2.5, y: ground(2, 2.5) + 0.35 });
  p.stop();
  for (let i = 0; i < 240; i++) {
    p.tick(1 / 60, 0, 0, 0);
    for (const worker of p.workers)
      assert.ok(Math.hypot(worker.x - p.self.x, worker.z - p.self.z) > 0.86);
  }
});
test("swimmers stop on contact but can pass at distinct depths", () => {
  const p = new Pool();
  Object.assign(p.bodies.hunter, { x: 0, z: 0, y: p.self.y });
  move(p, 0, 1);
  assert.ok(p.self.z >= 1);
  p.bodies.hunter.y = -2.6;
  move(p, 0, 1, 40);
  assert.ok(p.self.z < 0);
});
test("web travel stops at the silk perimeter and faces the direction of movement", () => {
  const p = new Pool();
  p.seen.add("spider");
  p.switchTo("spider");
  move(p, 1, 1);
  assert.ok(Math.hypot(p.self.x - web.x, p.self.y - webHeight) <= 1.521);
  assert.ok(Math.abs(p.self.yaw - Math.PI / 4) < 0.01);
  assert.equal(p.self.z, web.z + 0.15);
});
