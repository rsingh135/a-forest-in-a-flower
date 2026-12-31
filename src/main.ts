import { Pool, animals, ids, aquatic, gap, ground, type Id } from "./pool";
import { snapshot, restore, saveKey, fieldPhoto, observation } from "./journal";
import { habitat } from "./habitat";
import { AudioGuide } from "./audio";

const pool = new Pool(),
  draw = habitat(pool),
  audio = new AudioGuide();
const el = (id: string) => document.getElementById(id)!;
const guide = document.querySelector("dialog")!;
const keys = new Set<string>();
let previous: ReturnType<typeof restore> | undefined;
let photos: Partial<Record<Id, string>> = {};
let capture = false,
  saving = true;
try {
  const text = localStorage.getItem(saveKey);
  if (text) {
    previous = restore(text);
    el("resume").hidden = false;
    el("resume").textContent =
      "Continue · Day " +
      previous.pool.day +
      " · " +
      animals[previous.pool.active].name;
    el("start").textContent = "New expedition";
  }
} catch {
  saving = false;
}
function save() {
  if (!started || !saving) return;
  try {
    localStorage.setItem(saveKey, snapshot(pool, photos));
  } catch {
    saving = false;
  }
}
window.addEventListener("pagehide", save);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) save();
});
el("photo").onclick = () => {
  capture = true;
};
let started = false,
  orbit = 0,
  pitch = 0,
  zoom = 1,
  last = 0,
  captionUntil = 0;
function speak(text: string) {
  el("caption").textContent = text;
  captionUntil = pool.time + 8;
  audio.narrate(text);
}
function enter(id: Id) {
  const fresh = !pool.seen.has(id);
  if (!pool.switchTo(id)) return;
  orbit = pool.self.yaw;
  pitch = 0;
  keys.clear();
  guide.close();
  if (fresh) speak(animals[id].fact);
  else el("caption").textContent = "";
  audio.setAir(!pool.below && (pool.forest || (id === "frog" && pool.outside)));
  save();
}
function travel() {
  if (!pool.forest && !(pool.active === "frog" && pool.outside)) return;
  const leaving = pool.below;
  pool.travel();
  audio.setAir(true);
  save();
  el("reveal").hidden = true;
  keys.clear();
  pitch = 0;
  zoom = 1;
  orbit = pool.self.yaw;
  speak(
    leaving
      ? "Back at the root arch. Follow the trail to the clearing."
      : pool.forest
        ? "At the foot of the tree, leafcutters carry fresh leaves home. Approach one to follow its trail."
        : "Back at the nursery. Press Space to slip into the pool.",
  );
}
el("travel").onclick = travel;
function act() {
  if (pool.forest) {
    const before = pool.below;
    const stage = pool.stage,
      carried = pool.carried;
    const note = pool.forestAction();
    if (stage !== pool.stage || carried !== pool.carried)
      audio.workers(0, 0, true);
    if (before !== pool.below) {
      orbit = pool.self.yaw;
      pitch = 0;
      zoom = 1;
      keys.clear();
      audio.setAir(!pool.below);
      canvas.animate([{ opacity: 0.08 }, { opacity: 1 }], { duration: 540 });
    }
    if (note) speak(note);
    save();
    return;
  }
  const { revealed, fed, caught } = pool;
  pool.act();
  if (pool.caught > caught)
    speak(
      pool.larvae.length
        ? "Caught and eaten. Follow another larva with Q."
        : "The pool is quiet. Watch for a new hatchling.",
    );
  if (pool.active === "frog") {
    keys.clear();
    orbit = Math.PI;
    pitch = 0;
    zoom = 1;
  }
  if (pool.fed && !fed) speak(animals.tadpole.fact);
  save();
  if (pool.active === "frog") {
    audio.setAir(pool.outside);
    if (!revealed) {
      el("reveal").hidden = false;
      speak(
        "This pond is held between the leaves of a bromeliad. An entire world, cradled high above the forest floor.",
      );
      setTimeout(() => (el("reveal").hidden = true), 6000);
    }
  }
}
function notebook() {
  if (guide.open) {
    guide.close();
    return;
  }
  keys.clear();
  pool.stop();
  save();
  el("summary").textContent =
    Object.keys(photos).length +
    " / 7 photographs · " +
    (saving
      ? "Saved in this browser"
      : "Session only — browser storage unavailable");
  el("count").textContent =
    `${aquatic.filter((id) => pool.seen.has(id)).length} of 4 pool forms · ${pool.seen.size} of 7 total · Day ${pool.day}`;
  el("entries").replaceChildren();
  for (const id of ids) {
    const article = document.createElement("article");
    if (pool.seen.has(id)) {
      const btn = document.createElement("button");
      btn.textContent = id === pool.active ? "Current" : "Return";
      if (id === "larva" && !pool.larvae.length) {
        btn.disabled = true;
        btn.textContent = "Awaiting hatch";
      }
      btn.onclick = () => enter(id);
      const title = document.createElement("b");
      title.textContent = animals[id].name;
      const note = document.createElement("small");
      note.textContent = observation(pool, id);
      const copy = document.createElement("div");
      copy.append(title, note, animals[id].fact);
      const photo = photos[id];
      if (photo) {
        const link = document.createElement("a");
        link.href = photo;
        link.download = id + ".jpg";
        link.title = "Download photograph";
        const img = new Image();
        img.src = photo;
        img.alt = animals[id].name + " field photograph";
        link.append(img);
        article.append(link);
      }
      article.append(copy, btn);
    } else {
      article.className = "unseen";
      article.textContent = {
        tadpole: "",
        frog: "Look for red toes at the waterline.",
        larva: "Look for a breathing tube at the surface.",
        hunter: "Search the depths for an ambush hunter.",
        ant: "Follow the trail of moving leaves.",
        bee: "Look in front of a pink orchid.",
        spider: "Find silk strung between two stems.",
      }[id];
    }
    el("entries").append(article);
  }
  const rest = document.createElement("button");
  rest.textContent = "Rest until next morning";
  rest.onclick = () => {
    pool.time = pool.day * 240;
    save();
    guide.close();
  };
  el("entries").append(rest);
  guide.showModal();
}
el("resume").onclick = () => {
  if (!previous) return;
  Object.assign(pool, previous.pool);
  photos = previous.photos;
  started = true;
  el("opening").hidden = true;
  orbit = pool.self.yaw;
  audio.start();
  audio.setAir(
    !pool.below && (pool.forest || (pool.active === "frog" && pool.outside)),
  );
};
el("start").onclick = () => {
  if (
    previous &&
    !confirm("Start over? This replaces your saved expedition and photographs.")
  )
    return;
  started = true;
  pool.time = 0;
  el("opening").hidden = true;
  audio.start();
  speak(
    "Here, beneath the rain, a tadpole waits. The red frog at the surface is its mother.",
  );
};
el("book").onclick = el("close").onclick = notebook;
el("sound").onclick = () => {
  audio.toggle();
  el("sound").textContent = audio.enabled ? "Sound on" : "Sound off";
};
el("swap").onclick = () => {
  if (pool.close) enter(pool.nearest);
};
el("act").onclick = act;
el("follow").onclick = () => enter("larva");
window.onkeydown = (e) => {
  if (!started || e.repeat) return;
  if (e.code === "KeyG") return notebook();
  if (guide.open) return;
  if (e.code === "KeyP") {
    capture = true;
    return;
  }
  if (e.code === "KeyF") return travel();
  if (e.code.startsWith("Arrow")) e.preventDefault();
  if (e.code === "KeyR") {
    orbit = pool.self.yaw;
    pitch = 0;
    zoom = 1;
  }
  if (e.code === "Space") {
    e.preventDefault();
    act();
  }
  if (e.code === "KeyE" && pool.close) enter(pool.nearest);
  if (e.code === "KeyQ" && pool.canFollow) enter("larva");
  keys.add(e.code);
};
window.onkeyup = (e) => keys.delete(e.code);
window.onblur = () => {
  keys.clear();
  pool.stop();
};
const canvas = document.querySelector("canvas")!;
canvas.onpointerdown = (e) => canvas.setPointerCapture(e.pointerId);
canvas.onpointermove = (e) => {
  if (!canvas.hasPointerCapture(e.pointerId)) return;
  orbit += e.movementX * 0.006;
  pitch = Math.max(-0.45, Math.min(0.95, pitch + e.movementY * 0.004));
};
canvas.onwheel = (e) => {
  e.preventDefault();
  zoom = Math.max(0.65, Math.min(1.45, zoom * Math.exp(e.deltaY * 0.001)));
};
const axis = (a: string, b: string) =>
  Number(keys.has(a)) - Number(keys.has(b));
function frame(now: number) {
  const dt = Math.min(0.12, (now - last) / 1000);
  last = now;
  if (!guide.open) {
    if (started) {
      const before = pool.active,
        seconds = pool.time;
      const steps = Math.ceil(dt * 60);
      const pace = keys.has("ShiftLeft") || keys.has("ShiftRight") ? 0.32 : 1;
      orbit += axis("ArrowRight", "ArrowLeft") * dt * 1.9;
      for (let i = 0; i < steps; i++)
        pool.tick(
          dt / steps,
          axis("KeyD", "KeyA") * pace,
          axis("KeyW", "KeyS") * pace,
          axis("ArrowUp", "ArrowDown") * pace,
          orbit,
        );
      if (!pool.forest && Math.floor(seconds / 2) !== Math.floor(pool.time / 2))
        audio.drop();
      if (Math.floor(seconds / 5) !== Math.floor(pool.time / 5)) save();
      if (pool.active !== before) {
        orbit = pool.self.yaw;
        keys.clear();
        speak("Caught. You are now the hunter. " + animals.hunter.fact);
      }
      if (pool.time > captionUntil) el("caption").textContent = "";
      const id = pool.active;
      const goals = {
        tadpole: pool.fed
          ? pool.seen.has("frog")
            ? "Explore the pool · G to revisit the mother"
            : "Switch to the mother frog"
          : "Swim to the red frog and quiver",
        frog: pool.outside
          ? "Look down into your nursery"
          : "Climb into the sunlight",
        larva: "Dive away from the damselfly",
        hunter: !pool.larvae.length
          ? "Watch for a new hatchling"
          : pool.canStrike
            ? "Strike with Space or switch with E"
            : "Rise toward a larva at the surface",
      };
      el("day").textContent =
        `Day ${pool.day}  /  ${pool.below ? "Fungus garden" : pool.forest ? "Forest floor" : pool.time % 240 < 120 ? "Morning" : "Afternoon"}`;
      el("name").textContent = animals[id].name;
      el("travel").hidden = !(pool.forest || (id === "frog" && pool.outside));
      el("travel").textContent = pool.below
        ? "F · Leave nest"
        : pool.forest
          ? "F · Back to nursery"
          : "F · Explore rainforest";
      if (pool.forest) {
        const [goal, target] = pool.lead;
        const dir =
          Math.atan2(target.x - pool.self.x, pool.self.z - target.z) - orbit;
        const arrow = ["↑", "↗", "→", "↘", "↓", "↙", "←", "↖"][
          ((Math.round((dir * 4) / Math.PI) % 8) + 8) % 8
        ];
        const distance = gap(pool.self, target);
        if (pool.below && pool.stage < 3) audio.workers(dir, distance);
        const altitude = pool.self.y - ground(target.x, target.z) - 2;
        const near = id === "bee" && pool.scents.size < 3 && distance < 2;
        el("lead").textContent = pool.below
          ? pool.stage === 3
            ? goal
            : distance <= 1.95
              ? "Space · " + pool.antAction
              : goal + "  " + arrow
          : pool.entrance
            ? "Space · Follow the leaf underground"
            : near
              ? Math.abs(altitude) >= 1.6
                ? altitude > 0
                  ? "↓ Descend to the petals"
                  : "↑ Rise to the petals"
                : "Space · Gather this orchid’s scent"
              : id === "spider"
                ? pool.nextFly > pool.time
                  ? "Fly caught · Wait for another vibration"
                  : "WASD · Climb toward the fly, then press Space"
                : goal +
                  (target === pool.self
                    ? ""
                    : distance < 1.5
                      ? " · Here"
                      : "  " + arrow);
      } else
        el("lead").textContent =
          id === "frog" && pool.outside
            ? "Press F to descend to the forest floor"
            : goals[id as keyof typeof goals];
      el("swap").hidden = !pool.close;
      el("follow").hidden = !pool.canFollow;
      el("swap").textContent =
        `E  ·  Become ${animals[pool.nearest].name.toLowerCase()}`;
      const action = pool.forest
        ? id === "frog"
          ? "Hop"
          : id === "ant"
            ? pool.antAction
            : animals[id].action
        : id === "frog" && pool.outside
          ? "Return to water"
          : animals[id].action;
      el("act").textContent = "Space  ·  " + action;
    } else pool.time = now * 0.001;
    draw(dt, orbit, pitch, zoom);
    if (started && capture) {
      capture = false;
      photos[pool.active] = fieldPhoto(canvas);
      save();
      canvas.animate([{ opacity: 0.45 }, { opacity: 1 }], { duration: 210 });
      el("caption").textContent = "Photograph added to the field guide · G";
      captionUntil = pool.time + 2.2;
    }
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
