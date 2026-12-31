import { Pool, ids, type Id, type Body } from "./pool.ts";

type Photos = Partial<Record<Id, string>>;
export const saveKey = "flower.expedition.v1";
export function snapshot(pool: Pool, photos: Photos) {
  const {
    active,
    bodies,
    time,
    outside,
    away,
    fed,
    carried,
    deliveries,
    flies,
    caught,
    revealed,
    larvae,
    hatchAt,
    nextFly,
  } = pool;
  return JSON.stringify({
    gardener: pool.gardener,
    underground: pool.underground,
    tended: pool.tended,
    stage: pool.stage,
    active,
    bodies,
    time,
    outside,
    away,
    fed,
    carried,
    deliveries,
    flies,
    caught,
    revealed,
    larvae,
    hatchAt,
    nextFly,
    selected: larvae.indexOf(bodies.larva),
    seen: [...pool.seen],
    scents: [...pool.scents],
    photos,
  });
}

export function restore(text: string) {
  const saved = JSON.parse(text);
  const valid = (p: Body) => p && [p.x, p.y, p.z, p.yaw].every(Number.isFinite);
  if (
    !ids.includes(saved.active) ||
    !ids.every((k) => valid(saved.bodies[k])) ||
    !Number.isFinite(saved.time) ||
    !Array.isArray(saved.larvae) ||
    !saved.larvae.every(valid) ||
    !Array.isArray(saved.seen) ||
    !saved.seen.includes(saved.active) ||
    (saved.active === "larva" && !saved.larvae[saved.selected])
  )
    throw new Error("Invalid expedition");
  const pool = new Pool();
  pool.bodies = saved.bodies;
  if (valid(saved.gardener)) {
    pool.gardener = saved.gardener;
    pool.underground = saved.underground === true;
    pool.tended = saved.tended;
    pool.stage = saved.stage;
  }
  pool.larvae = saved.larvae;
  pool.bodies.larva =
    pool.larvae[saved.selected] ?? pool.larvae[0] ?? pool.bodies.larva;
  pool.active = saved.active;
  pool.seen = new Set(ids.filter((id) => saved.seen.includes(id)));
  pool.scents = new Set([0, 1, 2].filter((i) => saved.scents.includes(i)));
  for (const key of ["outside", "away", "fed", "carried", "revealed"] as const)
    pool[key] = saved[key] === true;
  for (const key of [
    "time",
    "deliveries",
    "flies",
    "caught",
    "nextFly",
  ] as const)
    if (Number.isFinite(saved[key])) pool[key] = saved[key];
  pool.hatchAt = saved.hatchAt ?? Infinity;
  if (pool.active === "larva") pool.escape = 3;
  const photos: Photos = {};
  for (const id of ids)
    if (
      typeof saved.photos?.[id] === "string" &&
      saved.photos[id].startsWith("data:image/jpeg;base64,")
    )
      photos[id] = saved.photos[id];
  return { pool, photos };
}

export function fieldPhoto(source: HTMLCanvasElement) {
  const image = document.createElement("canvas");
  image.width = 720;
  image.height = 450;
  const scale = Math.max(
    image.width / source.width,
    image.height / source.height,
  );
  const w = source.width * scale,
    h = source.height * scale;
  image
    .getContext("2d")!
    .drawImage(source, (image.width - w) / 2, (image.height - h) / 2, w, h);
  return image.toDataURL("image/jpeg", 0.86);
}
export function observation(pool: Pool, id: Id) {
  return {
    tadpole: pool.fed
      ? "Begging signal observed"
      : "Quiver near the mother frog",
    frog: pool.revealed ? "Nursery found" : "Climb out of the pool",
    larva: pool.caught
      ? "Predation observed"
      : "Evade the nymph or follow a capture",
    hunter: `${pool.caught} larvae caught`,
    ant: `${pool.deliveries} leaf deliveries · ${pool.tended} broods fed`,
    bee: `${pool.scents.size} of 3 scents collected`,
    spider: `${pool.flies} flies caught`,
  }[id];
}
