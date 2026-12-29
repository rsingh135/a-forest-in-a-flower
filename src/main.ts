import { Pool, animals, ids, aquatic, gap, type Id } from "./pool";
import { habitat } from "./habitat";
import { AudioGuide } from "./audio";

const pool = new Pool(),
  draw = habitat(pool),
  audio = new AudioGuide();
const el = (id: string) => document.getElementById(id)!;
const guide = document.querySelector("dialog")!;
const keys = new Set<string>();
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
  audio.setAir(pool.forest || (id === "frog" && pool.outside));
}
function travel() {
  if (!pool.forest && !(pool.active === "frog" && pool.outside)) return;
  pool.travel();
  el("reveal").hidden = true;
  keys.clear();
  pitch = 0;
  zoom = 1;
  orbit = pool.self.yaw;
  speak(
    pool.forest
      ? "At the foot of the tree, leafcutters carry fresh leaves home. Approach one to follow its trail."
      : "Back at the nursery. Press Space to slip into the pool.",
  );
}
el("travel").onclick = travel;
function act() {
  if (pool.forest) {
    const note = pool.forestAction();
    if (note) speak(note);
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
      article.append(
        btn,
        title,
        document.createElement("br"),
        animals[id].fact,
      );
    } else article.textContent = "Not yet observed";
    el("entries").append(article);
  }
  const rest = document.createElement("button");
  rest.textContent = "Rest until next morning";
  rest.onclick = () => {
    pool.time = pool.day * 240;
    guide.close();
  };
  el("entries").append(rest);
  guide.showModal();
}
el("start").onclick = () => {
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
      orbit += axis("ArrowRight", "ArrowLeft") * dt * 1.9;
      for (let i = 0; i < steps; i++)
        pool.tick(
          dt / steps,
          axis("KeyD", "KeyA"),
          axis("KeyW", "KeyS"),
          axis("ArrowUp", "ArrowDown"),
          orbit,
        );
      if (Math.floor(seconds / 2) !== Math.floor(pool.time / 2)) audio.drop();
      if (pool.active !== before) {
        orbit = pool.self.yaw;
        keys.clear();
        speak("Caught. You are now the hunter. " + animals.hunter.fact);
      }
      if (pool.time > captionUntil) el("caption").textContent = "";
      const id = pool.active;
      const goals = {
        tadpole: pool.fed
          ? "Switch to the mother frog"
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
        `Day ${pool.day}  /  ${pool.time % 240 < 120 ? "Morning" : "Afternoon"}`;
      el("name").textContent = animals[id].name;
      el("travel").hidden = !(pool.forest || (id === "frog" && pool.outside));
      el("travel").textContent = pool.forest
        ? "F · Back to nursery"
        : "F · Explore rainforest";
      if (pool.forest) {
        const [goal, target] = pool.lead;
        const dir =
          Math.atan2(target.x - pool.self.x, pool.self.z - target.z) - orbit;
        const arrow = ["↑", "↗", "→", "↘", "↓", "↙", "←", "↖"][
          ((Math.round((dir * 4) / Math.PI) % 8) + 8) % 8
        ];
        el("lead").textContent =
          id === "spider"
            ? pool.nextFly > pool.time
              ? "Fly caught · Wait for another vibration"
              : "WASD · Climb toward the fly, then press Space"
            : goal + "  " + (gap(pool.self, target) < 1.5 ? "· Here" : arrow);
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
          : id === "ant" && pool.carried
            ? "Deliver leaf"
            : animals[id].action
        : id === "frog" && pool.outside
          ? "Return to water"
          : animals[id].action;
      el("act").textContent = "Space  ·  " + action;
    } else pool.time = now * 0.001;
    draw(dt, orbit, pitch, zoom);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
