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
  ant: {
    name: "Leafcutter ant",
    action: "Cut a leaf",
    fact: "Leafcutters feed a fungus deep in their nest with pieces of fresh leaves. The fungus feeds the colony.",
  },
  bee: {
    name: "Orchid bee",
    action: "Collect scent",
    fact: "Male orchid bees collect fragrant compounds and store them in pockets on their hind legs.",
  },
  spider: {
    name: "Orb-weaver",
    action: "Feel the silk",
    fact: "An orb-weaver senses struggling prey through vibrations in the radial threads of its web.",
  },
};
export type Id = keyof typeof animals;
export const ids = Object.keys(animals) as Id[];
export const aquatic = ids.filter(
  (id) => !["ant", "bee", "spider"].includes(id),
);
export const ground = (x: number, z: number) =>
  0.42 * Math.sin(x * 0.39) * Math.cos(z * 0.46) +
  0.21 * Math.sin(z * 0.81 + x * 0.23);
export const leaves = { x: -4, z: 3 },
  nest = { x: 6, z: 2 },
  web = { x: 5, z: -6 };
export const flowers = [
  { x: -5, z: -2 },
  { x: -9, z: -8 },
  { x: 2, z: -10 },
];
export type Site = { x: number; z: number };
export const gap = (a: Site, b: Site) => Math.hypot(a.x - b.x, a.z - b.z);
function at(x: number, y: number, z: number, yaw = 0) {
  return { x, y, z, yaw };
}
export type Body = ReturnType<typeof at>;
const size: Record<Id, [number, number]> = {
  frog: [0.85, 0.38],
  tadpole: [0.43, 0.2],
  larva: [0.26, 0.47],
  hunter: [0.64, 0.19],
  ant: [0.4, 0.19],
  bee: [0.46, 0.25],
  spider: [0.48, 0.46],
};
export const webHeight = ground(web.x, web.z) + 2;
export const chambers = [
  {
    x: -3.3,
    z: 0.45,
    label: "Shred the leaf",
    clue: "Find the pile of green cuttings",
  },
  {
    x: 0,
    z: -3.4,
    label: "Plant the pulp",
    clue: "Bring the pulp to the pale fungus garden",
  },
  {
    x: 3.3,
    z: 0.45,
    label: "Feed the brood",
    clue: "Carry fungus to the nursery under the roots",
  },
] as const;
export const hatch = { x: 0, z: 4.25 };
export function distance(a: Body, b: Body) {
  return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
}
export class Pool {
  bodies = {
    tadpole: at(0, -1.35, 1.4),
    frog: at(0, -0.13, -1.8, Math.PI),
    larva: at(1.6, -0.43, 0.1),
    hunter: at(-1.65, -1.45, -0.35),
    ant: at(0, ground(0, 5) + 0.14, 5),
    bee: at(
      flowers[0].x,
      ground(flowers[0].x, flowers[0].z) + 2,
      flowers[0].z + 1.4,
    ),
    spider: at(web.x, webHeight, web.z + 0.15),
  };
  active: Id = "tadpole";
  workers = Array.from({ length: 10 }, () => at(0, 0, 0));
  private contacts(p: Body, id: Id) {
    const [width, height] = size[id];
    const climbing = id === "spider";
    const separate = (b: Body, other: Id) => {
      if (b === p) return;
      const r = width + size[other][0],
        h = height + size[other][1];
      const dx = (p.x - b.x) / r,
        dy = (p.y - b.y) / h,
        dz = (p.z - b.z) / r;
      if (dx * dx + dy * dy + dz * dz >= 1) return;
      const offset = climbing ? dz : dy;
      const radius = Math.sqrt(1 - offset * offset);
      const len = Math.hypot(dx, climbing ? dy : dz);
      const nx = len ? dx / len : 1,
        ny = len ? (climbing ? dy : dz) / len : 0;
      p.x = b.x + r * radius * nx;
      if (climbing) p.y = b.y + h * radius * ny;
      else p.z = b.z + r * radius * ny;
      if (p === this.self) {
        const v = this.velocity;
        const nz = climbing ? -ny : ny;
        const inward = Math.min(0, v.x * nx + v.z * nz);
        v.x -= nx * inward;
        v.z -= nz * inward;
      }
    };
    for (const other of ids) {
      if (other === "ant" && this.underground) continue;
      if (this.inForest(other) !== this.forest) continue;
      if (other === "larva") {
        for (const l of this.larvae) separate(l, other);
      } else separate(this.bodies[other], other);
    }
    if (climbing && this.time >= this.nextFly) {
      const { x, y } = this.prey;
      const dx = p.x - web.x - x,
        dy = p.y - webHeight - y;
      const d = Math.hypot(dx, dy);
      if (d < 0.38) {
        p.x = web.x + x + (d ? (0.38 * dx) / d : -0.38);
        p.y = webHeight + y + (d ? (0.38 * dy) / d : 0);
      }
    }
  }
  private march() {
    this.workers.forEach((w, i) => {
      const f = (this.time * 0.056 + i / this.workers.length) % 1;
      w.x = leaves.x + 10 * f;
      const lane = 3 - f + 0.21 * Math.sin(f * 9);
      w.z = lane;
      for (const id of ["frog", "ant", "bee"] as const) {
        if (!this.inForest(id)) continue;
        const b = this.bodies[id],
          r = size[id][0] + 0.34;
        if (Math.abs(b.y - ground(w.x, lane)) > size[id][1] + 0.33) continue;
        const dx = Math.abs(b.x - w.x);
        if (dx < r * 1.5 && Math.abs(w.z - b.z) < r) {
          const gap = r * Math.cos((dx * Math.PI) / (3 * r));
          if (Math.abs(w.z - b.z) < gap) w.z = b.z + (b.z > 2.5 ? -gap : gap);
        }
      }
      w.y = ground(w.x, w.z) + 0.1;
    });
  }
  seen = new Set<Id>(["tadpole"]);
  time = 0;
  fed = false;
  revealed = false;
  outside = false;
  away = false;
  jump = 0;
  carried = false;
  deliveries = 0;
  tended = 0;
  stage = 0;
  underground = false;
  gardener = at(0, 0.14, 3.9);
  get below() {
    return this.active === "ant" && this.underground;
  }
  get entrance() {
    return (
      this.active === "ant" &&
      !this.below &&
      !this.carried &&
      this.deliveries > this.tended &&
      gap(this.self, nest) < 1.65
    );
  }
  get antAction() {
    if (this.below) return chambers[this.stage]?.label ?? "Leave garden";
    return this.entrance
      ? "Enter nest"
      : this.carried
        ? "Deliver leaf"
        : "Cut a leaf";
  }
  surface() {
    this.underground = false;
    this.stop();
    Object.assign(
      this.bodies.ant,
      at(
        nest.x - 1.1,
        ground(nest.x - 1.1, nest.z) + 0.14,
        nest.z,
        -Math.PI / 2,
      ),
    );
  }
  scents = new Set<number>();
  flies = 0;
  nextFly = 0;
  pulse = 0;
  inForest(id: Id) {
    return id === "frog" ? this.away : !aquatic.includes(id);
  }
  get forest() {
    return this.inForest(this.active);
  }
  travel() {
    if (this.below) {
      this.surface();
      return;
    }
    if (this.forest) {
      this.switchTo("frog");
      Object.assign(this.self, at(0, 1.2, -4, Math.PI));
      this.away = false;
    } else if (this.active === "frog" && this.outside) {
      this.away = true;
      Object.assign(this.self, at(0, ground(0, 9) + 0.35, 9));
    }
    this.stop();
    this.jump = 0;
  }
  get lead(): [string, Site] {
    if (this.below) {
      const station = chambers[this.stage];
      return station
        ? [station.clue, station]
        : ["Garden tended · F to return to daylight", hatch];
    }
    if (this.active === "ant" && !this.carried && this.deliveries > this.tended)
      return ["Where do the leaves go? Follow the trail into the nest", nest];
    if (this.active === "ant" && (this.carried || !this.deliveries))
      return this.carried
        ? ["Carry the leaf to the nest", nest]
        : ["Cut a piece from the green leaf", leaves];
    if (this.active === "bee" && this.scents.size < flowers.length)
      return [
        "Collect orchid scent · " + this.scents.size + "/3",
        flowers
          .filter((_, i) => !this.scents.has(i))
          .sort((a, b) => gap(a, this.self) - gap(b, this.self))[0],
      ];
    if (this.active === "spider")
      return [
        "Follow the vibrating strand",
        { x: web.x + this.prey.x, z: web.z },
      ];
    for (const id of ["ant", "bee", "spider"] as const)
      if (!this.seen.has(id))
        return ["Find the " + animals[id].name.toLowerCase(), this.bodies[id]];
    if (!this.deliveries) return ["Help the leafcutters", this.bodies.ant];
    if (this.scents.size < 3)
      return ["Finish the orchid perfume", this.bodies.bee];
    if (!this.flies) return ["Investigate the web", this.bodies.spider];
    return ["Clearing explored · F to return to the nursery", this.self];
  }
  get prey() {
    const angle = Math.PI / 6 + this.flies * 2.4;
    const r = 1.27 + 0.16 * Math.sin(this.flies * 4);
    return { x: r * Math.cos(angle), y: r * Math.sin(angle) };
  }
  forestAction() {
    const p = this.self;
    if (this.active === "frog") {
      if (!this.jump) this.jump = 0.72;
      return "";
    }
    if (this.active === "ant") {
      if (this.below) {
        const station = chambers[this.stage];
        if (!station) {
          this.surface();
          return "Back on the trail. Look for the orchids beyond the nest.";
        }
        if (gap(p, station) > 1.95) return station.clue + ".";
        this.stage++;
        if (this.stage === 1)
          return "Smaller workers chew the leaves into pulp. Take a piece to the cream-colored garden.";
        if (this.stage === 2)
          return "The fungus grows on fresh pulp. Take some of the older growth to the larvae.";
        this.tended++;
        return "The larvae eat the fungus. The leaf you carried was food for their food.";
      }
      if (this.entrance) {
        this.underground = true;
        if (this.stage === 3) this.stage = 0;
        this.stop();
        Object.assign(this.gardener, at(0, 0.14, 3.9));
        return "Below the trail, smaller workers take over. What happens to the leaf now?";
      }
      if (gap(p, this.carried ? nest : leaves) > 1.6)
        return (
          "Move closer to the " + (this.carried ? "nest." : "fallen leaf.")
        );
      this.carried = !this.carried;
      if (this.carried)
        return "The fragment is almost as big as you. Carry it to the nest.";
      this.deliveries++;
      return "The leaf disappears below ground. Press Space to follow it.";
    }
    if (this.active === "bee") {
      const i = flowers.findIndex(
        (f) => gap(f, p) < 2 && Math.abs(p.y - ground(f.x, f.z) - 2) < 1.6,
      );
      if (i < 0) return "Fly close to the flower at petal height.";
      if (this.scents.has(i)) return "You already have this scent.";
      this.scents.add(i);
      return this.scents.size === 3
        ? "Three orchids, three scents. Your perfume is complete."
        : "Scent collected. The next orchid smells different.";
    }
    if (this.nextFly > this.time)
      return "The web is still. Wait for another visitor.";
    this.pulse = 1.5;
    if (
      Math.hypot(p.x - web.x - this.prey.x, p.y - webHeight - this.prey.y) <
      0.65
    ) {
      this.flies++;
      this.nextFly = this.time + 12;
      return "Fly caught. The radial threads carried its movements to your feet.";
    }
    return (
      "A fly is struggling on the " +
      (this.prey.y > 0 ? "upper " : "lower ") +
      (this.prey.x > 0 ? "right" : "left") +
      ". Move along the silk."
    );
  }
  caught = 0;
  larvae = [
    this.bodies.larva,
    at(-1.85, -0.42, 1.56, 1.2),
    at(0.68, -0.42, -2.27, -1),
  ];
  meal?: Body;
  hatchAt = Infinity;
  escape = 0;
  get target() {
    return this.larvae.reduce(
      (best, next) =>
        distance(this.self, next) < distance(this.self, best) ? next : best,
      this.larvae[0],
    );
  }
  get canStrike() {
    return (
      this.active === "hunter" &&
      this.larvae.length > 0 &&
      distance(this.self, this.target) < 1.35
    );
  }
  get canFollow() {
    return (
      this.active === "hunter" &&
      this.larvae.length > 0 &&
      (this.seen.has("larva") || distance(this.self, this.target) < 2.1)
    );
  }
  range(id: Id) {
    if (this.below || (id === "ant" && this.underground)) return Infinity;
    if (this.inForest(id) !== this.forest) return Infinity;
    if (id === "larva")
      return this.larvae.length ? distance(this.self, this.target) : Infinity;
    return distance(this.self, this.bodies[id]);
  }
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
    return this.below ? this.gardener : this.bodies[this.active];
  }
  get nearest() {
    if (
      this.active === "tadpole" &&
      this.fed &&
      !this.seen.has("frog") &&
      this.range("frog") < 2.1
    )
      return "frog";
    if (this.active === "hunter" && this.range("larva") < 2.1) return "larva";
    return ids
      .filter((k) => k !== this.active)
      .sort((a, b) => this.range(a) - this.range(b))[0];
  }
  get close() {
    return this.range(this.nearest) < (this.forest ? 3 : 2.1);
  }
  switchTo(id: Id) {
    if (!this.seen.has(id) && this.range(id) >= (this.forest ? 3 : 2.1))
      return false;
    if (id === "larva") {
      if (!this.larvae.length) return false;
      this.bodies.larva = this.target;
      this.escape = 2.5;
    }
    this.stop();
    this.active = id;
    this.seen.add(id);
    return true;
  }
  eat() {
    const prey = this.active === "larva" ? this.self : this.target;
    if (!prey) return;
    this.meal = prey;
    this.strike = 0.46;
    this.seen.add("larva");
    this.larvae = this.larvae.filter((l) => l !== prey);
    this.hatchAt = Math.min(this.hatchAt, this.time + 18);
    this.caught++;
    if (this.active === "larva") this.switchTo("hunter");
    this.bodies.larva = this.target ?? at(0, -0.42, 0);
    this.self.yaw = Math.atan2(prey.x - this.self.x, this.self.z - prey.z);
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
        if (this.strike > 0) return;
        if (this.canStrike) this.eat();
        else this.strike = 0.3;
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
    this.jump = Math.max(0, this.jump - dt);
    this.pulse = Math.max(0, this.pulse - dt);
    this.quiver = Math.max(0, this.quiver - dt);
    this.dive = Math.max(0, this.dive - dt);
    this.strike = Math.max(0, this.strike - dt);
    if (!this.strike) this.meal = undefined;
    this.escape = Math.max(0, this.escape - dt);
    if (this.time >= this.hatchAt) {
      const a = this.time * 2.4;
      this.larvae.push(at(2.52 * Math.sin(a), -0.42, 2.52 * Math.cos(a), a));
      this.hatchAt = this.larvae.length < 3 ? this.time + 18 : Infinity;
      if (this.active !== "larva") this.bodies.larva = this.target;
    }
    const { hunter, larva, frog } = this.bodies;
    const p = this.self;
    const perch = p === frog && this.outside && !this.away;
    const v = this.velocity;
    if (this.active === "spider") {
      camera = 0;
      forward = Math.max(-1, Math.min(1, forward + vertical));
    }
    const sin = Math.sin(camera),
      cos = Math.cos(camera);
    const speed =
      (this.forest
        ? this.active === "bee"
          ? 5
          : this.active === "spider"
            ? 1.55
            : this.jump
              ? 6
              : 3
        : perch
          ? 0.85
          : p === hunter
            ? 1.65
            : 2.25) / Math.max(1, Math.hypot(right, forward));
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
    if (this.active !== "spider") p.z += v.z * dt;
    if (this.forest) {
      if (this.below) {
        const r = Math.max(1, Math.hypot(p.x, p.z) / 4.95);
        p.x /= r;
        p.z /= r;
        for (const s of chambers) {
          const d = gap(p, s);
          if (d < 1.19) {
            p.x = s.x + (d ? ((p.x - s.x) * 1.19) / d : 1.19);
            p.z = s.z + (d ? ((p.z - s.z) * 1.19) / d : 0);
          }
        }
        return;
      }
      p.x = Math.max(-13, Math.min(13, p.x));
      p.z = Math.max(-13, Math.min(13, p.z));
      const floor = ground(p.x, p.z);
      if (this.active === "spider") {
        p.y -= v.z * dt;
      } else if (this.active === "bee")
        p.y = Math.max(floor + 0.35, Math.min(10, p.y + v.y * dt * 1.9));
      else
        p.y =
          floor +
          (p === frog
            ? 0.35 + Math.sin((Math.PI * this.jump) / 0.72) * 1.7
            : 0.14);
      this.contacts(p, this.active);
      const radius = p === frog ? 1.85 : 1.38;
      const d = gap(p, nest);
      if (d < radius && p.y < ground(nest.x, nest.z) + 1.7) {
        p.x = nest.x + (d ? (radius * (p.x - nest.x)) / d : -radius);
        p.z = nest.z + (d ? (radius * (p.z - nest.z)) / d : 0);
      }
      if (this.active === "spider") {
        const bound = Math.max(
          1,
          Math.hypot(p.x - web.x, p.y - webHeight) / 1.52,
        );
        p.x = web.x + (p.x - web.x) / bound;
        p.y = webHeight + (p.y - webHeight) / bound;
      }
      this.march();
      return;
    }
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
    if (!this.away)
      frog.y += ((this.outside ? 1.2 : -0.13) - frog.y) * Math.min(1, dt * 3);
    for (const l of this.larvae)
      l.y +=
        ((l === larva && this.dive > 0 ? -2.35 : -0.42) - l.y) *
        Math.min(1, dt * 3);
    this.contacts(p, this.active);
    if (this.active === "larva" && !this.escape) {
      const d = distance(hunter, larva);
      if (d < 0.94) {
        this.eat();
        return;
      }
      hunter.yaw = Math.atan2(larva.x - hunter.x, hunter.z - larva.z);
      for (const axis of ["x", "z", "y"] as const)
        hunter[axis] += ((larva[axis] - hunter[axis]) * dt * 0.48) / d;
      this.contacts(hunter, "hunter");
    }
  }
}
