export const animals = {
  tadpole: {
    name: "Tadpole",
    action: "Quiver",
    fact: "A strawberry poison frog tadpole vibrates when its mother visits. She feeds it unfertilized eggs.",
  },
  frog: {
    name: "Strawberry poison frog",
    action: "Climb out",
    fact: "A mother carries her tadpoles to little pools, then returns to feed them individually.",
  },
  larva: {
    name: "Mosquito larva",
    action: "Dive",
    fact: "Many mosquito larvae breathe through a siphon at the surface. A sharp flick takes them out of danger.",
  },
  hunter: {
    name: "Damselfly nymph",
    action: "Strike",
    fact: "A hinged lower lip shoots forward to seize prey. Some helicopter damselflies grow up in bromeliads.",
  },
};
export type Id = keyof typeof animals;
export const ids = Object.keys(animals) as Id[];
function at(x: number, y: number, z: number, yaw = 0) {
  return { x, y, z, yaw };
}
export type Body = ReturnType<typeof at>;
export function distance(a: Body, b: Body) {
  return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
}
export class Pool {
  bodies = {
    tadpole: at(0, -1.35, 1.4),
    frog: at(0, -0.13, -1.8, Math.PI),
    larva: at(1.6, -0.43, 0.1),
    hunter: at(-1.65, -1.45, -0.35),
  };
  active: Id = "tadpole";
  seen = new Set<Id>(["tadpole"]);
  time = 0;
  fed = false;
  revealed = false;
  outside = false;
  caught = 0;
  dive = 0;
  strike = 0;
  quiver = 0;
  velocity = { x: 0, y: 0, z: 0 };
  stop() {
    this.velocity = { x: 0, y: 0, z: 0 };
  }
  get growth() {
    return Math.min(1, (this.day - 1) / 35);
  }
  get day() {
    return Math.floor(this.time / 240) + 1;
  }
  get self() {
    return this.bodies[this.active];
  }
  get nearest() {
    return ids
      .filter((k) => k !== this.active)
      .sort(
        (a, b) =>
          distance(this.self, this.bodies[a]) -
          distance(this.self, this.bodies[b]),
      )[0];
  }
  get close() {
    return distance(this.self, this.bodies[this.nearest]) < 2.1;
  }
  switchTo(id: Id) {
    if (!this.seen.has(id) && distance(this.self, this.bodies[id]) >= 2.1)
      return false;
    this.stop();
    this.active = id;
    this.seen.add(id);
    return true;
  }
  eat() {
    this.caught++;
    if (this.active === "larva") this.switchTo("hunter");
    this.bodies.larva = at(this.bodies.hunter.x > 0 ? -2 : 2, -0.42, 1);
    this.dive = 0;
  }
  act() {
    switch (this.active) {
      case "tadpole":
        this.quiver = 0.65;
        if (distance(this.self, this.bodies.frog) < 2.1) this.fed = true;
        break;
      case "frog":
        this.outside = !this.outside;
        this.stop();
        this.revealed = true;
        break;
      case "larva":
        this.dive = 2;
        break;
      case "hunter":
        this.strike = 0.4;
        if (distance(this.self, this.bodies.larva) < 1.35) this.eat();
    }
  }
  tick(
    dt: number,
    right: number,
    forward: number,
    vertical: number,
    camera = 0,
  ) {
    this.time += dt;
    this.quiver = Math.max(0, this.quiver - dt);
    this.dive = Math.max(0, this.dive - dt);
    this.strike = Math.max(0, this.strike - dt);
    const { hunter, larva, frog } = this.bodies;
    const p = this.self;
    const perch = p === frog && this.outside;
    const v = this.velocity;
    const sin = Math.sin(camera),
      cos = Math.cos(camera);
    const speed =
      (perch ? 0.85 : p === hunter ? 1.65 : 2.25) /
      Math.max(1, Math.hypot(right, forward));
    const x = (right * cos + forward * sin) * speed,
      z = (right * sin - forward * cos) * speed;
    const ease = 1 - Math.exp(-dt * 17);
    v.x += (x - v.x) * ease;
    v.z += (z - v.z) * ease;
    v.y += ((p === frog || p === larva ? 0 : vertical * 1.65) - v.y) * ease;
    if (right || forward) {
      const diff = Math.atan2(x, -z) - p.yaw;
      p.yaw +=
        Math.atan2(Math.sin(diff), Math.cos(diff)) * (1 - Math.exp(-dt * 13));
    }
    p.x += v.x * dt;
    p.z += v.z * dt;
    p.y = Math.max(-2.6, Math.min(p === frog ? 2 : -0.38, p.y + v.y * dt));
    if (perch) {
      const pull = 1 - Math.exp(-dt * 5);
      p.x += (Math.max(-0.48, Math.min(0.48, p.x)) - p.x) * pull;
      p.z += (Math.max(-5.25, Math.min(-3.65, p.z)) - p.z) * pull;
    } else {
      const scale = Math.max(
        1,
        Math.hypot(p.x, p.z) / (p === frog ? 2.35 : 2.85),
      );
      p.x /= scale;
      p.z /= scale;
    }
    frog.y += ((this.outside ? 1.2 : -0.13) - frog.y) * Math.min(1, dt * 3);
    larva.y +=
      ((this.dive > 0 ? -2.35 : -0.42) - larva.y) * Math.min(1, dt * 3);
    if (this.active === "larva") {
      const d = distance(hunter, larva);
      if (d < 0.82) {
        this.eat();
        return;
      }
      hunter.yaw = Math.atan2(larva.x - hunter.x, hunter.z - larva.z);
      for (const axis of ["x", "z", "y"] as const)
        hunter[axis] += ((larva[axis] - hunter[axis]) * dt * 0.48) / d;
    }
  }
}
