import * as T from "three";
import { Pool, chambers } from "./pool";
import { oval } from "./life";

function cluster(
  parent: T.Object3D,
  count: number,
  shape: T.BufferGeometry,
  place: (o: T.Object3D, i: number) => number,
) {
  const mesh = new T.InstancedMesh(
    shape,
    new T.MeshStandardMaterial({ roughness: 0.83 }),
    count,
  );
  const dummy = new T.Object3D();
  for (let i = 0; i < count; i++) {
    const color = place(dummy, i);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
    mesh.setColorAt(i, new T.Color(color));
  }
  parent.add(mesh);
  return mesh;
}

function earth(scene: T.Scene, map: T.Texture) {
  const texture = map.clone();
  texture.repeat.set(1, 1);
  const soil = new T.MeshStandardMaterial({
    color: 0x946244,
    map: texture,
    roughness: 1,
    side: T.DoubleSide,
  });
  const floor = new T.Mesh(new T.CircleGeometry(9, 80), soil);
  floor.rotation.x = -Math.PI / 2;
  const wall = new T.Mesh(new T.CylinderGeometry(5.5, 8, 7, 48, 1, true), soil);
  wall.position.y = 3.4;
  scene.add(floor, wall);
  cluster(scene, 920, new T.DodecahedronGeometry(1, 0), (o, i) => {
    const a = i * 2.4,
      y = Math.random() * 5.7,
      r = 7.7 - y * 0.35;
    o.position.set(r * Math.sin(a), y, r * Math.cos(a));
    o.scale.set(0.36 + Math.random() * 0.58, 0.22 + Math.random() * 0.52, 0.65);
    o.rotation.set(i, i * 0.34, 0);
    return [0x603823, 0x754831, 0x3d231c, 0x452516][i % 4];
  });
  const root = new T.MeshStandardMaterial({ color: 0x8e4f24, roughness: 0.94 });
  for (let i = 0; i < 44; i++) {
    const a = i * 2.4,
      x = Math.sin(a),
      z = Math.cos(a);
    const path = new T.CatmullRomCurve3([
      new T.Vector3(x * 3, 6, z * 3),
      new T.Vector3(x * 5.2, 3.7, z * 5),
      new T.Vector3(x * 5.7 + z * 0.34, 1.25, z * 5.7),
      new T.Vector3(x * 5.42, 0.15, z * 5.4),
      new T.Vector3(x * 4.8, -0.13, z * 4.7),
    ]);
    scene.add(
      new T.Mesh(
        new T.TubeGeometry(path, 24, 0.035 + 0.13 * Math.random(), 6),
        root,
      ),
    );
  }
  const grit = new T.BufferGeometry();
  grit.setAttribute(
    "position",
    new T.Float32BufferAttribute(
      Array.from({ length: 1200 }, () => Math.random() * 12 - 6),
      3,
    ),
  );
  const dust = new T.Points(
    grit,
    new T.PointsMaterial({
      color: 0xffc986,
      size: 0.017,
      opacity: 0.66,
      transparent: true,
    }),
  );
  scene.add(dust);
  return dust;
}
function beds(scene: T.Scene) {
  return chambers.map(({ x, z }, index) => {
    const bed = new T.Group();
    bed.position.set(x, 0, z);
    scene.add(bed);
    oval(bed, 0x3c2314, 0, 0, 0, 1.15, 0.21, 1.1);
    const light = new T.PointLight([0xc0ff80, 0xffdfab, 0xffac66][index], 5, 5);
    light.position.set(0, 1.95, 0);
    bed.add(light);
    if (index === 0) {
      cluster(bed, 80, new T.IcosahedronGeometry(1, 0), (o, i) => {
        const r = Math.sqrt(Math.random());
        o.position.set(
          r * Math.cos(i * 2.4),
          0.19 + (1 - r) * 0.7,
          r * Math.sin(i * 2.4),
        );
        o.scale.set(0.24, 0.036, 0.34);
        o.rotation.set(0.7 * Math.sin(i), i * 2, 0.43 * Math.cos(i));
        return [0x709c25, 0xa6bd2e, 0x3a7720][i % 3];
      });
    } else if (index === 1) {
      cluster(bed, 1400, new T.IcosahedronGeometry(1, 1), (o, i) => {
        const r = Math.sqrt(Math.random()),
          h = (1 - r * r) * 1.1;
        const a = i * 2.4;
        o.position.set(
          r * Math.cos(a),
          0.15 + h * (0.65 + 0.46 * Math.random()),
          r * Math.sin(a),
        );
        o.scale.setScalar(0.032 + Math.random() * 0.082);
        o.rotation.set(i, 0, i);
        return [0xf1dcaa, 0xaa805b, 0xfff0c6, 0xcfbb90][i % 4];
      });
    } else {
      cluster(bed, 72, new T.SphereGeometry(1, 12, 8), (o, i) => {
        const j = Math.floor(i / 6),
          a = j * 2.4,
          r = 0.235 * Math.sqrt(j),
          k = i % 6;
        o.position.set(
          r * Math.cos(a) + 0.063 * (k - 2.5),
          0.24 + (1 - r) * 0.22 + 0.05 * Math.sin(k * 0.8),
          r * Math.sin(a) + 0.12 * Math.cos(k * 0.68),
        );
        o.scale.setScalar(0.076 + 0.024 * Math.sin(k * 0.8));
        return k === 0 ? 0xdcb06f : 0xffefc9;
      });
    }
    return { bed, light };
  });
}
export function garden(
  pool: Pool,
  groundMap: T.Texture,
  ant: T.Group,
  walk: (g: T.Group, t: number, speed: number) => void,
) {
  const scene = new T.Scene();
  scene.background = new T.Color(0x1b100e);
  scene.fog = new T.FogExp2(0x291410, 0.116);
  const dust = earth(scene, groundMap),
    stations = beds(scene);
  const lamp = new T.PointLight(0xffd89c, 6, 5);
  scene.add(new T.HemisphereLight(0xffdbab, 0xc18469, 0.86), lamp);
  const crew = stations.map(({ bed }, i) => {
    const worker = ant.clone();
    worker.scale.setScalar(0.59);
    bed.add(worker);
    worker.position.set(0.72, 0.31, 0);
    worker.rotation.y = i;
    return worker;
  });
  const cargo = oval(ant, 0x8faf32, 0, 0.19, -0.36, 0.105, 0.114, 0.118);
  const shadows = [ant, ...stations.map((s) => s.bed)].map((_, i) => {
    const size = i ? 1.24 : 0.34;
    const s = new T.Mesh(
      new T.CircleGeometry(size, 48),
      new T.MeshBasicMaterial({
        color: 0x140804,
        transparent: true,
        opacity: 0.4,
      }),
    );
    s.rotation.x = -Math.PI / 2;
    scene.add(s);
    return s;
  });
  scene.add(ant);
  const lightShaft = new T.Mesh(
    new T.CylinderGeometry(0.18, 1.4, 7, 36, 1, true),
    new T.MeshBasicMaterial({
      color: 0xffe7ac,
      transparent: true,
      opacity: 0.035,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  );
  lightShaft.position.y = 3.5;
  scene.add(lightShaft);
  return (
    renderer: T.WebGLRenderer,
    camera: T.PerspectiveCamera,
    angle: number,
    tilt: number,
    zoom: number,
  ) => {
    const p = pool.self,
      t = pool.time;
    ant.position.set(p.x, p.y, p.z);
    shadows[0].position.set(p.x, 0.007, p.z);
    ant.rotation.y = -p.yaw;
    walk(
      ant,
      t * 19,
      Math.min(1, Math.hypot(pool.velocity.x, pool.velocity.z) / 2),
    );
    cargo.visible = pool.stage === 1 || pool.stage === 2;
    cargo.material.color.setHex(pool.stage === 1 ? 0x91b533 : 0xffedbb);
    dust.rotation.y = t * 0.038;
    stations.forEach(({ light, bed }, i) => {
      shadows[i + 1].position.set(bed.position.x, 0.006, bed.position.z);
      bed.scale.y =
        i === 0 && pool.stage > 0 ? 0.68 : i === 1 && pool.stage > 1 ? 1.19 : 1;
      light.intensity = i === pool.stage ? 11 + 1.6 * Math.sin(t * 3) : 5;
      const a = t * 0.64 + i * 2;
      crew[i].position.set(0.76 * Math.sin(a), 0.34, 0.76 * Math.cos(a));
      crew[i].rotation.y = -a - Math.PI / 2;
      walk(crew[i], t * 14, 1);
    });
    const h = T.MathUtils.clamp(0.38 + tilt, 0.2, 1.3);
    const d = 2.55 * zoom;
    camera.position.set(
      p.x - Math.sin(angle) * d * Math.cos(h),
      0.3 + d * Math.sin(h),
      p.z + Math.cos(angle) * d * Math.cos(h),
    );
    camera.lookAt(p.x, 0.36, p.z);
    camera.near = Math.max(
      0.04,
      camera.position.distanceTo(ant.position) - 0.8,
    );
    camera.updateProjectionMatrix();
    lamp.position.set(p.x, 1.4, p.z);
    renderer.render(scene, camera);
    camera.near = 0.035;
    camera.updateProjectionMatrix();
  };
}
