import * as T from "three";

function pigment(base: string, fleck: string, spots: number) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 512, 512);
  let seed = 34;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < spots; i++) {
    const x = rand() * 512,
      y = rand() * 512,
      r = 1 + rand() ** 4 * 8;
    ctx.fillStyle = fleck;
    ctx.globalAlpha = 0.35 + rand() * 0.6;
    for (let j = 0; j < 7; j++) {
      ctx.beginPath();
      ctx.arc(
        x + rand() * r,
        y + rand() * r,
        r * (0.25 + rand() * 0.5),
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
  }
  for (let i = 0; i < 48000; i++) {
    ctx.globalAlpha = rand() * 0.32;
    ctx.fillStyle = i % 4 ? "#1a0e09" : "#ffdf96";
    ctx.fillRect(rand() * 512, rand() * 512, rand() * 2.8, rand() * 2.8);
  }
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.wrapS = map.wrapT = T.RepeatWrapping;
  return new T.MeshStandardMaterial({
    map,
    bumpMap: map,
    bumpScale: 0.008,
    roughness: 0.36,
  });
}
type Section = [number, number, number, number];
function body(parent: T.Group, skin: T.Material, sections: Section[]) {
  const path = new T.CatmullRomCurve3(
    sections.map(([z, y, w]) => new T.Vector3(z, y, w)),
  );
  const heights = new T.CatmullRomCurve3(
    sections.map(([z, , , h]) => new T.Vector3(z, h, 0)),
  );
  const geom = new T.PlaneGeometry(1, 1, 56, 80),
    pos = geom.attributes.position;
  for (let j = 0; j <= 80; j++) {
    const { x: z, y, z: w } = path.getPoint(j / 80),
      h = heights.getPoint(j / 80).y;
    for (let i = 0; i <= 56; i++) {
      const a = (i * Math.PI) / 28;
      pos.setXYZ(j * 57 + i, -Math.sin(a) * w, y - Math.cos(a) * h, z);
    }
  }
  geom.computeVertexNormals();
  parent.add(new T.Mesh(geom, skin));
  return geom;
}
const ball = new T.SphereGeometry(1, 28, 20);
function bead(
  parent: T.Group,
  mat: T.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h = w,
  d = w,
) {
  const mesh = new T.Mesh(ball, mat);
  parent.add(mesh);
  mesh.scale.set(w, h, d);
  mesh.position.set(x, y, z);
  return mesh;
}
const pupil = new T.MeshStandardMaterial({
  color: 0x070708,
  roughness: 0.09,
  envMapIntensity: 2.5,
});
const iris = new T.MeshStandardMaterial({ color: 0x97713b, roughness: 0.2 });
const gleam = new T.MeshBasicMaterial({ color: 0xe7f6fc });
function eye(
  g: T.Group,
  s: number,
  x: number,
  y: number,
  z: number,
  r: number,
) {
  const socket = new T.Group();
  socket.position.set(s * x, y, z);
  socket.rotation.y = -s * 0.89;
  g.add(socket);
  bead(socket, pupil, 0, 0, 0, r);
  bead(socket, iris, 0, 0, -0.48 * r, r * 0.9, r * 0.9, 0.55 * r);
  bead(socket, pupil, 0, 0, -0.61 * r, r * 0.86, r * 0.8, r * 0.55);
  bead(
    socket,
    gleam,
    -0.23 * r,
    0.36 * r,
    -1.08 * r,
    r * 0.12,
    r * 0.075,
    r * 0.04,
  );
}
type Joint = [number, number, number, number];
function tube(g: T.Group, skin: T.Material, points: Joint[]) {
  const path = new T.CatmullRomCurve3(
    points.map(([x, y, z]) => new T.Vector3(x, y, z)),
  );
  const n = points.length * 5;
  const geom = new T.TubeGeometry(path, n, 1, 12, false);
  const pos = geom.attributes.position;
  for (let i = 0; i <= n; i++) {
    const t = path.getUtoTmapping(i / n, 0),
      p = path.getPoint(t);
    const k = t * (points.length - 1),
      idx = Math.min(points.length - 2, Math.floor(k));
    const r = T.MathUtils.lerp(points[idx][3], points[idx + 1][3], k - idx);
    for (let j = 0; j <= 12; j++) {
      const a = i * 13 + j;
      const v = new T.Vector3()
        .fromBufferAttribute(pos, a)
        .sub(p)
        .multiplyScalar(r)
        .add(p);
      pos.setXYZ(a, v.x, v.y, v.z);
    }
  }
  g.add(new T.Mesh(geom, skin));
}
export function frog() {
  const g = new T.Group(),
    tail = new T.Group();
  const red = pigment("#f13310", "#390b09", 370);
  const blue = pigment("#33498b", "#080f25", 1150);
  const lip = new T.MeshStandardMaterial({ color: 0x661907 });
  body(g, red, [
    [-0.89, 0.095, 0, 0],
    [-0.84, 0.1, 0.19, 0.088],
    [-0.72, 0.125, 0.322, 0.16],
    [-0.52, 0.14, 0.374, 0.204],
    [-0.36, 0.099, 0.345, 0.213],
    [-0.13, 0.035, 0.34, 0.25],
    [0.12, 0, 0.361, 0.273],
    [0.36, -0.013, 0.294, 0.203],
    [0.56, -0.046, 0.173, 0.109],
    [0.64, -0.07, 0, 0],
  ]);
  const throat = bead(g, red, 0, 0.012, -0.512, 0.285, 0.116, 0.27);
  const legs: T.Group[] = [];
  const arms: T.Group[] = [];
  let phase = 0;
  for (const s of [-1, 1]) {
    const side = new T.Group();
    side.scale.x = s;
    g.add(side);
    bead(side, red, 0.257, 0.226, -0.558, 0.144, 0.152, 0.184);
    eye(g, s, 0.305, 0.248, -0.633, 0.096);
    bead(side, lip, 0.119, 0.2, -0.797, 0.018, 0.011, 0.025);
    tube(side, lip, [
      [0, 0.072, -0.89, 0.006],
      [0.18, 0.062, -0.844, 0.007],
      [0.299, 0.046, -0.724, 0.007],
      [0.348, 0.04, -0.52, 0.003],
    ]);
    const hind = new T.Group();
    hind.position.set(0.172, -0.04, 0.34);
    side.add(hind);
    legs.push(hind);
    tube(hind, blue, [
      [0, 0, 0, 0.099],
      [0.19, 0.015, -0.117, 0.153],
      [0.303, -0.026, -0.26, 0.116],
      [0.38, -0.075, -0.235, 0.081],
      [0.37, -0.137, -0.055, 0.095],
      [0.22, -0.203, 0.238, 0.049],
      [0.17, -0.242, 0.299, 0.042],
      [0.26, -0.293, 0.128, 0.051],
      [0.37, -0.313, 0.019, 0.039],
    ]);
    const arm = new T.Group();
    arm.position.set(0.263, 0.036, -0.345);
    arms.push(arm);
    side.add(arm);
    const forearm = new T.Group();
    forearm.position.copy(arm.position).negate();
    arm.add(forearm);
    tube(forearm, blue, [
      [0.263, 0.036, -0.345, 0.072],
      [0.4, -0.024, -0.241, 0.085],
      [0.487, -0.092, -0.177, 0.057],
      [0.524, -0.173, -0.299, 0.062],
      [0.521, -0.274, -0.487, 0.038],
      [0.54, -0.307, -0.533, 0.04],
    ]);
    for (const back of [false, true]) {
      const foot = new T.Group();
      foot.position.set(0.54, -0.31, back ? 0.36 : -0.53);
      if (back) {
        foot.position.sub(hind.position);
        hind.add(foot);
      } else forearm.add(foot);
      const count = back ? 5 : 4;
      for (let j = 0; j < count; j++) {
        const angle = (j - (count - 1) / 2) * 0.44 + 0.26;
        const l = 0.26 - 0.032 * Math.abs(j - 2);
        const x = Math.sin(angle) * l,
          z = -Math.cos(angle) * l;
        tube(foot, blue, [
          [0, 0, 0, 0.027],
          [x * 0.42, -0.022, z * 0.44, 0.017],
          [x * 0.84, -0.02, z * 0.82, 0.011],
          [x, -0.029, z, 0.012],
        ]);
        bead(foot, blue, x, -0.03, z, 0.024, 0.012, 0.029);
      }
    }
  }
  return {
    g,
    tail,
    animate(t: number, speed: number, dt: number, land = false, jump = 0) {
      throat.scale.y = 0.117 + 0.014 * Math.sin(t * 5);
      phase += dt * (land ? 15 : 9) * speed;
      const air = Math.sin((Math.PI * jump) / 0.72);
      for (const [i, leg] of legs.entries()) {
        const cycle = phase + (land ? i * Math.PI : 0);
        const kick = land
          ? 0.47 * Math.cos(cycle)
          : 0.58 + 0.52 * Math.sin(cycle);
        leg.rotation.y = -kick * speed - air * 0.95;
        leg.rotation.z =
          speed * 0.24 * Math.max(0, Math.sin(cycle)) + air * 0.27;
        arms[i].rotation.y = kick * speed * 0.7 + air * 0.53;
        arms[i].rotation.z =
          speed * 0.26 * Math.max(0, -Math.sin(cycle)) + air * 0.49;
      }
    },
  };
}
export function tadpole() {
  const g = new T.Group(),
    tail = new T.Group();
  const skin = pigment("#493831", "#d7af6c", 1280);
  const core = body(g, skin, [
    [-0.435, 0, 0, 0],
    [-0.39, 0.01, 0.141, 0.088],
    [-0.29, 0.01, 0.203, 0.144],
    [-0.125, 0, 0.221, 0.164],
    [0.015, -0.012, 0.191, 0.143],
    [0.146, 0, 0.106, 0.084],
    [0.32, 0.012, 0.067, 0.067],
    [0.7, 0.015, 0.029, 0.033],
    [1.05, 0.04, 0, 0],
  ]);
  const membrane = pigment("#cead77", "#583615", 640);
  membrane.transparent = true;
  membrane.opacity = 0.42;
  membrane.depthWrite = false;
  const fin = body(g, membrane, [
    [0.016, 0.025, 0, 0],
    [0.18, 0.015, 0.008, 0.133],
    [0.4, 0.016, 0.008, 0.161],
    [0.7, 0.018, 0.007, 0.141],
    [0.94, 0.02, 0.004, 0.085],
    [1.1, 0.045, 0, 0],
  ]);
  for (const s of [-1, 1]) eye(g, s, 0.146, 0.092, -0.26, 0.048);
  const surfaces = [core, fin].map((mesh) => ({
    pos: mesh.attributes.position,
    base: mesh.attributes.position.array.slice(),
  }));
  let phase = 0;
  return {
    g,
    tail,
    animate(t: number, speed: number, dt: number) {
      phase += dt * (5 + speed * 13);
      for (const { pos, base } of surfaces) {
        for (let j = 0; j < pos.count; j += 57) {
          const z = Math.max(0, base[j * 3 + 2]);
          const wave =
            z ** 1.6 * (0.097 + 0.245 * speed) * Math.sin(phase - z * 4);
          for (let i = j; i < j + 57; i++) pos.setX(i, base[i * 3] + wave);
        }
        pos.needsUpdate = true;
      }
      g.rotation.z = 0.025 * Math.sin(t * 3);
    },
  };
}
