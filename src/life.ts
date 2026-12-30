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
    const amber = 0x956128;
    const shell = oval(g, 0xbd9653, 0, -0.235, -0.05, 0.106, 0.119, 0.135);
    shell.material.transparent = true;
    shell.material.opacity = 0.75;
    oval(g, 0x694523, 0, -0.235, -0.05, 0.068, 0.096, 0.096);
    oval(g, 0x8a5220, 0, -0.347, -0.137, 0.094, 0.084, 0.097);
    for (const s of [-1, 1]) {
      oval(g, black, 0.074 * s, -0.34, -0.18, 0.024, 0.027, 0.023);
      limb(
        g,
        amber,
        0.005,
        [s * 0.047, -0.361, -0.192],
        [s * 0.115, -0.37, -0.254],
        [s * 0.15, -0.404, -0.294],
      );
      for (let j = 0; j < 11; j++) {
        limb(
          g,
          0x654829,
          0.002,
          [s * 0.032, -0.39, -0.194],
          [s * (0.018 + j * 0.009), -0.472, -0.244 - j * 0.006],
        );
        limb(
          g,
          amber,
          0.0016,
          [s * 0.079, -0.222, -0.05],
          [s * 0.21, -0.303 + j * 0.016, -0.17 + j * 0.023],
        );
      }
    }
    tail.position.set(0, -0.15, 0.012);
    for (let j = 0; j < 8; j++) {
      const r = 0.061 - 0.0038 * j,
        y = 0.059 * j,
        z = 0.12 * Math.sin(j * 0.31),
        bend = 0.58 * Math.cos(j * 0.31);
      const section = oval(tail, 0xcba764, 0, y, z, r, 0.051, r);
      section.rotation.x = bend;
      section.material.transparent = true;
      section.material.opacity = 0.61;
      oval(tail, 0x755021, 0, y, z, r * 0.47, 0.05, r * 0.52).rotation.x = bend;
      oval(
        tail,
        0x65432a,
        0,
        y + 0.027,
        z + 0.024 * bend,
        r * 0.91,
        0.008,
        r * 0.91,
      ).rotation.x = bend;
      for (const s of [-1, 1])
        for (let k = -1; k <= 1; k++)
          limb(
            tail,
            amber,
            0.0018,
            [s * r * 0.7, y, z],
            [s * (r + 0.085), y + 0.03 * k, z + 0.028 * k],
          );
    }
    limb(
      tail,
      0x48301f,
      0.018,
      [0, 0.418, 0.097],
      [0, 0.491, 0.139],
      [0, 0.573, 0.166],
    );
    for (const s of [-1, 1])
      for (let j = 0; j < 2; j++)
        oval(
          tail,
          0xae9057,
          s * 0.022,
          0.468,
          0.053 - 0.026 * j,
          0.012,
          0.067,
          0.011,
        ).rotation.x = -0.68;
  } else {
    const legs: T.Group[] = [];
    oval(g, 0x806330, 0, 0, -0.31, 0.21, 0.12, 0.19);
    for (let j = 0; j < 10; j++) {
      const r = 0.13 - 0.009 * j;
      oval(tail, 0x735829, 0, 0, j * 0.103 - 0.15, r, r * 0.82, 0.105);
    }
    for (const s of [-1, 1]) {
      oval(g, 0x221907, s * 0.17, 0.05, -0.36, 0.078, 0.078, 0.078);
      for (let j = -1; j <= 1; j++) {
        const leg = new T.Group();
        legs.push(leg);
        g.add(leg);
        limb(
          leg,
          0x8a5928,
          0.017,
          [0, 0, 0],
          [s * 0.25, 0.095, j * 0.21],
          [s * 0.44, -0.13, j * 0.36],
        );
      }
    }
    for (let i = -1; i <= 1; i++)
      oval(tail, 0x99803c, 0.09 * i, 0, 0.95, 0.045, 0.08, 0.22).rotation.y =
        i * 0.35;
    return {
      g,
      tail,
      animate(t: number, speed: number) {
        legs.forEach((leg, i) => {
          const s = i < 3 ? -1 : 1,
            cycle = t * 11 + i * Math.PI;
          leg.rotation.y = s * 0.38 * Math.sin(cycle) * speed;
          leg.rotation.z = s * 0.24 * Math.cos(cycle) * speed;
        });
      },
    };
  }
  return { g, tail };
}
