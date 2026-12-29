import { frog, tadpole } from "./amphibians";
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
  if (id === "frog") return frog();
  if (id === "tadpole") return tadpole();
  const black = 0x161013;
  if (id === "larva") {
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
