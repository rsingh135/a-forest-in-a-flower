import * as T from "three";
import type { Id } from "./pool";
const sphere = new T.SphereGeometry(1, 24, 16);
const detail = new T.SphereGeometry(1, 9, 6);
export function oval(
  parent: T.Object3D,
  color: number,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
) {
  const o = new T.Mesh(
    Math.max(w, h, d) < 0.15 ? detail : sphere,
    new T.MeshStandardMaterial({ color, roughness: 0.29 }),
  );
  o.position.set(x, y, z);
  o.scale.set(w, h, d);
  parent.add(o);
  return o;
}
function limb(g: T.Group, color: number, r: number, ...points: number[][]) {
  const path = new T.CatmullRomCurve3(
    points.map(([x, y, z]) => new T.Vector3(x, y, z)),
  );
  g.add(
    new T.Mesh(
      new T.TubeGeometry(path, 10, r, 6),
      new T.MeshStandardMaterial({ color }),
    ),
  );
}
export function creature(id: Id) {
  const g = new T.Group(),
    tail = new T.Group();
  g.add(tail);
  const black = 0x161013,
    red = 0xeb3213,
    blue = 0x233977;
  if (id === "frog") {
    oval(g, red, 0, 0, 0, 0.44, 0.33, 0.67);
    oval(g, red, 0, 0.09, -0.46, 0.47, 0.31, 0.39);
    for (let i = 0; i < 85; i++) {
      const a = i * 2.4,
        b = Math.sin(i * 45) * 1.2;
      oval(
        g,
        0x681e10,
        0.43 * Math.sin(b) * Math.cos(a),
        0.33 * Math.cos(b),
        0.66 * Math.sin(b) * Math.sin(a),
        0.022,
        0.012,
        0.023,
      );
    }
    for (const s of [-1, 1]) {
      oval(g, red, s * 0.31, 0.24, -0.57, 0.18, 0.17, 0.19);
      oval(g, black, s * 0.36, 0.28, -0.63, 0.139, 0.139, 0.14);
      oval(g, 0xffffff, s * 0.41, 0.36, -0.72, 0.029, 0.029, 0.029);
      oval(g, red, s * 0.4, -0.07, 0.37, 0.22, 0.22, 0.44).rotation.y =
        s * 0.56;
      limb(
        g,
        blue,
        0.095,
        [s * 0.45, 0, 0.5],
        [s * 0.68, -0.18, 0.18],
        [s * 0.57, -0.23, 0.79],
      );
      limb(
        g,
        blue,
        0.071,
        [s * 0.33, 0.04, -0.35],
        [s * 0.63, -0.13, -0.26],
        [s * 0.57, -0.3, -0.62],
      );
      for (const z of [-0.6, 0.8])
        for (let j = -1; j <= 1; j++) {
          const x = s * (0.58 + j * 0.14),
            end = z + (z > 0 ? 0.27 : -0.21);
          limb(g, blue, 0.022, [s * 0.57, -0.29, z], [x, -0.32, end]);
          oval(g, 0x5667a4, x, -0.32, end, 0.043, 0.023, 0.044);
        }
    }
  } else if (id === "tadpole") {
    oval(g, 0x423527, 0, 0, -0.08, 0.23, 0.18, 0.34);
    for (const s of [-1, 1])
      oval(g, black, s * 0.166, 0.075, -0.231, 0.061, 0.061, 0.065);
    const muscle = new T.Mesh(
      new T.CylinderGeometry(0.012, 0.117, 0.86, 20),
      new T.MeshStandardMaterial({ color: 0x5a4929 }),
    );
    muscle.rotation.x = Math.PI / 2;
    muscle.position.z = 0.54;
    tail.add(muscle);
    const fin = oval(tail, 0xdaa862, 0, 0.02, 0.53, 0.016, 0.157, 0.48);
    fin.material.transparent = true;
    fin.material.opacity = 0.42;
  } else if (id === "larva") {
    oval(g, 0x865229, 0, -0.25, 0, 0.11, 0.127, 0.11);
    oval(g, 0x4c3318, 0, -0.38, -0.04, 0.083, 0.083, 0.087);
    for (let j = 0; j < 9; j++) {
      const r = 0.069 - j * 0.004;
      oval(
        tail,
        0xb79851,
        0,
        j * 0.068 - 0.16,
        Math.sin(j * 0.42) * 0.1,
        r,
        0.063,
        r,
      );
    }
    for (const s of [-1, 1])
      limb(g, black, 0.006, [0, -0.39, -0.04], [s * 0.13, -0.52, -0.14]);
  } else {
    oval(g, 0x806330, 0, 0, -0.31, 0.21, 0.12, 0.19);
    for (let j = 0; j < 10; j++) {
      const r = 0.13 - 0.009 * j;
      oval(tail, 0x735829, 0, 0, j * 0.103 - 0.15, r, r * 0.82, 0.105);
    }
    for (const s of [-1, 1]) {
      oval(g, 0x221907, s * 0.17, 0.05, -0.36, 0.078, 0.078, 0.078);
      for (let j = -1; j <= 1; j++)
        limb(
          g,
          0x8a5928,
          0.017,
          [0, 0, 0],
          [s * 0.25, 0.095, j * 0.21],
          [s * 0.44, -0.13, j * 0.36],
        );
    }
    for (let i = -1; i <= 1; i++)
      oval(tail, 0x99803c, 0.09 * i, 0, 0.95, 0.045, 0.08, 0.22).rotation.y =
        i * 0.35;
  }
  return { g, tail };
}
