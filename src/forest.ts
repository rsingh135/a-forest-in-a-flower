import * as T from "three";
import { garden } from "./garden";
import { oval } from "./life";
import { frog } from "./amphibians";
import { Pool, ground, leaves, nest, web, flowers, type Site } from "./pool";

function branch(
  parent: T.Object3D,
  mat: T.Material,
  r: number,
  ...points: number[][]
) {
  const path = new T.CatmullRomCurve3(
    points.map(([x, y, z]) => new T.Vector3(x, y, z)),
  );
  parent.add(
    new T.Mesh(new T.TubeGeometry(path, points.length * 3, r, 6), mat),
  );
}
function insect(id: "bee" | "ant" | "spider") {
  const g = new T.Group(),
    bee = id === "bee",
    ant = id === "ant";
  const color = bee ? 0x00896c : ant ? 0x862f11 : 0x251608;
  const chitin = new T.MeshStandardMaterial({ color, roughness: 0.4 });
  const abdomen = oval(g, color, 0, 0.03, 0.21, 0.145, 0.145, 0.216);
  if (bee) abdomen.material.metalness = 0.63;
  oval(g, color, 0, 0, -0.039, 0.132, 0.126, 0.147);
  oval(g, color, 0, 0.01, -0.225, 0.127, 0.11, 0.112);
  const wings = [];
  for (const s of [-1, 1]) {
    oval(g, 0x140c09, s * 0.091, 0.038, -0.269, 0.047, 0.065, 0.043);
    if (ant || bee)
      branch(
        g,
        chitin,
        0.008,
        [s * 0.05, 0.053, -0.276],
        [s * 0.14, 0.15, -0.38],
        [s * 0.19, 0.11, -0.48],
      );
    for (let j = 0; j < (ant || bee ? 3 : 0); j++) {
      const z = (j - (ant || bee ? 1 : 1.5)) * 0.218;
      const leg = new T.Group();
      leg.name = "leg";
      g.add(leg);
      branch(
        leg,
        chitin,
        0.014,
        [0, 0, -0.05],
        [s * 0.18, 0.088, z * 0.42],
        [s * 0.267, 0.04, z * 0.75],
        [s * (ant ? 0.32 : 0.42), -0.136, z],
      );
    }
    if (bee) {
      const wing = oval(
        g,
        0xd4faff,
        s * 0.275,
        0.127,
        0.12,
        0.128,
        0.012,
        0.302,
      );
      wing.rotation.y = s * 0.82;
      wing.material.transparent = true;
      wing.material.opacity = 0.53;
      wings.push(wing);
    }
  }
  if (!ant && !bee)
    for (let j = 0; j < 4; j++)
      oval(g, 0xfcb515, 0, 0.147, 0.09 + j * 0.065, 0.102, 0.031, 0.019);
  return { g, wings };
}
function stride(g: T.Group, phase: number, effort: number) {
  let n = 0;
  for (const leg of g.children) {
    if (leg.name !== "leg") continue;
    const swing = phase + (n % 2) * Math.PI;
    const side = n < 3 ? -1 : 1;
    leg.rotation.y = side * Math.cos(swing) * 0.34 * effort;
    leg.rotation.z = side * Math.max(0, Math.sin(swing)) * 0.26 * effort;
    n++;
  }
}
function canopy(scene: T.Scene, leafMap: T.Texture) {
  const bark = new T.MeshStandardMaterial({
    color: 0x493120,
    bumpMap: leafMap,
    bumpScale: 0.15,
  });
  const vine = new T.MeshStandardMaterial({ color: 0x36481b });
  const blade = new T.PlaneGeometry(1, 1, 6, 12);
  const pos = blade.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const t = pos.getY(i) + 0.5,
      u = pos.getX(i);
    pos.setXYZ(
      i,
      u * Math.pow(Math.sin(Math.PI * t), 0.6),
      t,
      0.38 * t * t + 0.23 * u * u,
    );
  }
  blade.computeVertexNormals();
  const leaves = new T.InstancedMesh(
    blade,
    new T.MeshStandardMaterial({ map: leafMap, side: T.DoubleSide }),
    4000,
  );
  const dummy = new T.Object3D();
  let count = 0;
  for (let i = 0; i < 135; i++) {
    const a = i * 2.4,
      r = 15 + Math.random() * 16,
      x = Math.sin(a) * r,
      z = Math.cos(a) * r;
    if (i < 29) {
      const trunk = new T.Mesh(new T.CylinderGeometry(1, 2, 46, 12), bark);
      trunk.position.set(x, 16, z);
      trunk.rotation.z = 0.08 * Math.sin(i);
      scene.add(trunk);
      branch(
        scene,
        vine,
        0.084,
        [x, 18, z],
        [x * 0.78, 9, z * 0.79],
        [x * 0.86, 0.1, z * 0.86],
      );
      for (let j = 0; j < 4; j++)
        branch(
          scene,
          bark,
          0.52,
          [x, 4, z],
          [x + Math.sin(j * 1.56) * 1.3, 1, z + Math.cos(j * 1.56) * 1.5],
          [x + Math.sin(j * 1.56) * 4, -0.46, z + Math.cos(j * 1.56) * 5],
        );
    }
    for (let j = 0; j < 12; j++) {
      const h = 1 + Math.random() * 7;
      dummy.position.set(x, -0.5, z);
      dummy.rotation.set(0.26 + Math.random() * 0.94, j * 2.4, 0, "YXZ");
      dummy.scale.set(h * 0.36, h, h);
      dummy.updateMatrix();
      leaves.setMatrixAt(count, dummy.matrix);
      leaves.setColorAt(
        count++,
        new T.Color().setHSL(
          0.22 + Math.random() * 0.1,
          0.72,
          0.22 + Math.random() * 0.54,
        ),
      );
    }
  }
  for (let i = 0; i < 290; i++) {
    const x = Math.sin(i * 2.4) * Math.sqrt(i) * 0.9,
      z = Math.cos(i * 2.4) * Math.sqrt(i) * 0.9;
    const h =
      Math.abs(x) < 7 && z > -8
        ? 0.12 + Math.random() * 0.36
        : 0.4 + Math.random() * 1.55;
    for (let j = 0; j < 7; j++) {
      dummy.position.set(x, ground(x, z) - 0.04, z);
      dummy.rotation.set(0.36 + Math.random() * 0.83, j * 2.4 + i, 0, "YXZ");
      dummy.scale.set(h * 0.26, h, h);
      dummy.updateMatrix();
      leaves.setMatrixAt(count, dummy.matrix);
      leaves.setColorAt(
        count++,
        new T.Color().setHSL(
          0.23 + Math.random() * 0.09,
          0.65,
          0.28 + Math.random() * 0.38,
        ),
      );
    }
  }
  leaves.count = count;
  const viewDepth = { value: 0 };
  leaves.material.onBeforeCompile = (shader) => {
    shader.uniforms.viewDepth = viewDepth;
    shader.fragmentShader =
      "uniform float viewDepth;\n" +
      shader.fragmentShader.replace(
        "#include <clipping_planes_fragment>",
        `
    #include <clipping_planes_fragment>
    if(vViewPosition.z < viewDepth) discard;
    `,
      );
  };
  scene.add(leaves);
  return viewDepth;
}
function orchid(parent: T.Scene, site: Site) {
  const g = new T.Group();
  g.position.set(site.x, ground(site.x, site.z), site.z);
  parent.add(g);
  branch(
    g,
    new T.MeshStandardMaterial({ color: 0x627831 }),
    0.043,
    [0, -0.15, 0],
    [0.12, 1, -0.2],
    [0, 2, 0],
  );
  for (let j = 0; j < 5; j++) {
    const a = j * Math.PI * 0.4;
    oval(
      g,
      0xec6396,
      0.43 * Math.sin(a),
      2 + 0.43 * Math.cos(a),
      0,
      0.337,
      0.565,
      0.124,
    ).rotation.z = -a;
    oval(
      g,
      0x446724,
      0.46 * Math.sin(a),
      0.18,
      0.46 * Math.cos(a),
      0.24,
      0.105,
      0.77,
    ).rotation.y = a;
  }
  oval(g, 0xffb632, 0, 1.96, 0.16, 0.187, 0.197, 0.14);
  const geometry = new T.BufferGeometry();
  const pos = new T.Float32BufferAttribute(new Float32Array(18 * 3), 3);
  geometry.setAttribute("position", pos);
  const plume = new T.Points(
    geometry,
    new T.PointsMaterial({
      color: 0xffda70,
      size: 0.046,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  g.add(plume);
  return (t: number, taken: boolean) => {
    plume.visible = !taken;
    if (taken) return;
    for (let i = 0; i < pos.count; i++) {
      const u = (i / pos.count + t * 0.46) % 1;
      pos.setXYZ(
        i,
        Math.sin(i * 7 + t * 2) * (0.05 + u * 0.23),
        2 + u * 0.86,
        0.33 + u * 0.18 * Math.cos(t + i),
      );
    }
    pos.needsUpdate = true;
  };
}
function silk(scene: T.Scene) {
  const net = new T.Group();
  net.position.set(web.x, ground(web.x, web.z) + 2, web.z);
  scene.add(net);
  const thread = new T.LineBasicMaterial({
    color: 0xffffed,
    transparent: true,
    opacity: 0.65,
  });
  const points: T.Vector3[] = [];
  for (let i = 0; i < 24; i++) {
    const a = (i * Math.PI) / 12;
    points.push(
      new T.Vector3(),
      new T.Vector3(2.13 * Math.sin(a), 2.13 * Math.cos(a), 0),
    );
  }
  net.add(
    new T.LineSegments(new T.BufferGeometry().setFromPoints(points), thread),
  );
  const spiral = Array.from(
    { length: 360 },
    (_, i) =>
      new T.Vector3(
        (Math.sin((i * Math.PI) / 12) * i) / 180,
        (Math.cos((i * Math.PI) / 12) * i) / 180,
        0,
      ),
  );
  net.add(new T.Line(new T.BufferGeometry().setFromPoints(spiral), thread));
  const fly = new T.Group();
  net.add(fly);
  oval(fly, 0x173332, 0, 0, 0.04, 0.062, 0.112, 0.06);
  oval(fly, 0x321d18, 0, 0.102, 0.04, 0.063, 0.05, 0.052);
  for (const s of [-1, 1]) {
    oval(fly, 0xb63a24, s * 0.038, 0.114, 0.07, 0.032, 0.03, 0.026);
    const wing = oval(
      fly,
      0xbbe7e7,
      s * 0.082,
      -0.041,
      0.08,
      0.05,
      0.132,
      0.01,
    );
    wing.rotation.z = s * 0.6;
    wing.material.transparent = true;
    wing.material.opacity = 0.64;
  }
  for (const s of [-1, 1]) {
    const x = web.x + s * 2.18;
    branch(
      scene,
      new T.MeshStandardMaterial({ color: 0x52301b }),
      0.115,
      [x, -0.6, -6],
      [x, 2.2, -6],
      [x + s * 0.22, 4.6, -6],
    );
  }
  return { net, fly, spiral };
}
function webFeet(net: T.Group, spiral: T.Vector3[]) {
  const material = new T.MeshStandardMaterial({ color: 0x321d0e });
  const shaft = new T.CylinderGeometry(0.012, 0.02, 1, 6);
  const up = new T.Vector3(0, 1, 0);
  function segment() {
    const mesh = new T.Mesh(shaft, material);
    net.add(mesh);
    const delta = new T.Vector3();
    return (a: T.Vector3, b: T.Vector3) => {
      mesh.position.lerpVectors(a, b, 0.5);
      delta.subVectors(b, a);
      mesh.scale.y = delta.length();
      mesh.quaternion.setFromUnitVectors(up, delta.normalize());
    };
  }
  const feet = Array.from({ length: 8 }, (_, i) => {
    const outer = segment(),
      inner = segment();
    const start = new T.Vector3(),
      tip = new T.Vector3(),
      end = new T.Vector3();
    const hip = new T.Vector3(),
      knee = new T.Vector3(),
      aim = new T.Vector3();
    const side = i < 4 ? -1 : 1,
      index = i % 4;
    let step = 1,
      initialized = false;
    return (center: T.Vector3, heading: number, dt: number, group: number) => {
      const angle = heading + side * (0.67 + index * 0.6);
      const dx = Math.sin(angle),
        dy = Math.cos(angle);
      hip.set(center.x + dx * 0.07, center.y + dy * 0.07, 0.15);
      aim.set(center.x + dx * 0.51, center.y + dy * 0.51, 0);
      if (
        !initialized ||
        (step === 1 && tip.distanceTo(aim) > 0.115 && group === i % 2)
      ) {
        let best = Infinity;
        for (let j = 1; j < spiral.length; j++) {
          const a = spiral[j - 1],
            b = spiral[j],
            x = b.x - a.x,
            y = b.y - a.y;
          const f = T.MathUtils.clamp(
            ((aim.x - a.x) * x + (aim.y - a.y) * y) / (x * x + y * y),
            0,
            1,
          );
          const d = (a.x + x * f - aim.x) ** 2 + (a.y + y * f - aim.y) ** 2;
          if (d < best) {
            best = d;
            end.lerpVectors(a, b, f);
          }
        }
        if (!initialized) {
          tip.copy(end);
          initialized = true;
        } else {
          start.copy(tip);
          step = 0;
        }
      }
      step = Math.min(1, step + dt * 14);
      if (step < 1) {
        tip.lerpVectors(start, end, step);
        tip.z = 0.08 * Math.sin(Math.PI * step);
      } else tip.copy(end);
      knee.lerpVectors(hip, tip, 0.49);
      knee.z = 0.285;
      inner(hip, knee);
      outer(knee, tip);
    };
  });
  return (center: T.Vector3, yaw: number, t: number, dt: number) => {
    for (const foot of feet) foot(center, yaw, dt, Math.floor(t * 11) % 2);
  };
}
export function rainforest(pool: Pool, sky: T.Texture, leaf: T.Texture) {
  const scene = new T.Scene();
  scene.background = scene.environment = sky;
  scene.fog = new T.FogExp2(0xacc698, 0.044);
  const light = new T.DirectionalLight(0xffe8ae, 2.3);
  light.castShadow = true;
  Object.assign(light.shadow.camera, {
    left: -17,
    right: 17,
    top: 17,
    bottom: -17,
  });
  light.shadow.camera.updateProjectionMatrix();
  light.shadow.mapSize.set(2048, 2048);
  light.shadow.normalBias = 0.018;
  light.position.set(-8, 12, 5);
  scene.add(light, new T.HemisphereLight(0xffffde, 0x53683a, 1.55));
  const loader = new T.TextureLoader();
  const map = loader.load(
    new URL("../assets/ground-diff.jpg", import.meta.url).href,
  );
  const normalMap = loader.load(
    new URL("../assets/ground-nor_gl.jpg", import.meta.url).href,
  );
  map.colorSpace = T.SRGBColorSpace;
  for (const tex of [map, normalMap]) {
    tex.wrapS = tex.wrapT = T.RepeatWrapping;
    tex.repeat.set(4, 4);
    tex.anisotropy = 4;
  }
  const plane = new T.PlaneGeometry(64, 64, 240, 240);
  plane.rotateX(-Math.PI / 2);
  const pos = plane.attributes.position;
  for (let i = 0; i < pos.count; i++)
    pos.setY(i, ground(pos.getX(i), pos.getZ(i)));
  plane.computeVertexNormals();
  const shadeColors = [];
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      z = pos.getZ(i);
    const v =
      0.15 +
      0.56 *
        Math.max(
          0,
          Math.sin(x * 1.6 + Math.sin(z * 2)) +
            Math.cos(z + x * 0.7) +
            Math.sin(4 * x + 3 * z) * 0.65,
        ) *
        0.65;
    shadeColors.push(v, v + 0.095, v * 0.78);
  }
  plane.setAttribute("color", new T.Float32BufferAttribute(shadeColors, 3));
  scene.add(
    new T.Mesh(
      plane,
      new T.MeshStandardMaterial({
        map,
        normalMap,
        roughness: 0.83,
        vertexColors: true,
      }),
    ),
  );
  const viewDepth = canopy(scene, leaf);
  const scents = flowers.map((f) => orchid(scene, f));
  const { net, fly, spiral } = silk(scene);
  const stepOnSilk = webFeet(net, spiral);
  const { g: mother, animate } = frog(),
    ant = insect("ant"),
    bee = insect("bee"),
    spider = insect("spider");
  const actors = { frog: mother, ant: ant.g, bee: bee.g, spider: spider.g };
  const fragment = oval(ant.g, 0x92c629, 0, 0.365, -0.31, 0.028, 0.36, 0.26);
  fragment.rotation.z = 0.39;
  for (const g of Object.values(actors)) scene.add(g);
  net.add(spider.g);
  for (let j = 0; j < 6; j++) {
    const a = j * 1.047;
    oval(
      scene,
      0x78a22e,
      leaves.x + 0.23 * Math.sin(a),
      ground(leaves.x, leaves.z) + 0.12,
      leaves.z + 0.23 * Math.cos(a),
      0.42,
      0.08,
      0.88,
    ).rotation.y = a;
  }
  const arch = new T.Group();
  arch.position.set(nest.x, ground(nest.x, nest.z), nest.z);
  arch.rotation.y = -Math.PI / 2 + 0.32;
  arch.scale.setScalar(0.82);
  scene.add(arch);
  const bark = new T.MeshStandardMaterial({
    color: 0x633318,
    bumpMap: map,
    bumpScale: 0.24,
  });
  for (let i = 0; i < 4; i++) {
    const z = 0.08 * i;
    branch(
      arch,
      bark,
      0.135 + i * 0.02,
      [-1.45, -0.25, z],
      [-0.87, 1.15, z],
      [0.04, 1.64 - i * 0.09, z],
      [0.84, 1.27, z],
      [1.32, -0.22, z],
    );
  }
  oval(arch, 0x31180b, 0, 0.18, -0.35, 1.16, 1.29, 0.86);
  oval(arch, 0x0c0805, 0, 0.32, 0.4, 0.64, 0.73, 0.16);
  for (let i = 0; i < 28; i++) {
    const a = (i / 27) * Math.PI;
    oval(
      arch,
      i % 2 ? 0x77472a : 0x492515,
      0.81 * Math.cos(a),
      0.21 + 0.93 * Math.sin(a),
      0.5,
      0.19,
      0.17,
      0.14,
    );
  }
  let chamber: ReturnType<typeof garden> | undefined;
  const workers = pool.workers.map(() => {
    const group = ant.g.clone();
    group.scale.setScalar(0.62);
    scene.add(group);
    return group;
  });
  const dust = new T.BufferGeometry();
  dust.setAttribute(
    "position",
    new T.Float32BufferAttribute(
      Array.from({ length: 3000 }, () => Math.random() * 30 - 15),
      3,
    ),
  );
  const pollen = new T.Points(
    dust,
    new T.PointsMaterial({ size: 0.035, color: 0xffdf92 }),
  );
  scene.add(pollen);
  scene.traverse((o) => {
    if (o instanceof T.Mesh) {
      o.castShadow = o.geometry !== plane && !o.material.transparent;
      o.receiveShadow = true;
    }
  });
  return (
    renderer: T.WebGLRenderer,
    camera: T.PerspectiveCamera,
    a: number,
    tilt: number,
    zoom: number,
    dt: number,
  ) => {
    if (pool.below) {
      chamber ??= garden(pool, map, insect("ant").g, stride);
      chamber(renderer, camera, a, tilt, zoom);
      return;
    }
    ant.g.visible = !pool.underground;
    const t = pool.time,
      p = pool.self,
      id = pool.active;
    for (const key of ["frog", "ant", "bee", "spider"] as const) {
      const g = actors[key],
        b = pool.bodies[key];
      g.position.set(b.x, b.y, b.z);
      g.rotation.y = -b.yaw;
    }
    mother.visible = pool.away;
    const speed = Math.min(
      1,
      Math.hypot(pool.velocity.x, pool.velocity.z) / 2.6,
    );
    animate(t, id === "frog" ? speed : 0, dt, true, pool.jump);
    stride(ant.g, t * 19, id === "ant" ? speed : 0);
    stride(bee.g, t * 9, id === "bee" ? 0.42 : 0.11);
    scents.forEach((update, i) => update(t, pool.scents.has(i)));
    bee.g.position.y += 0.06 * Math.sin(t * 5);
    bee.wings.forEach(
      (w, i) => (w.rotation.z = (i ? 1 : -1) * Math.sin(62 * t) * 0.72),
    );
    const b = pool.bodies.spider;
    spider.g.position.sub(net.position);
    spider.g.rotation.set(Math.PI / 2, 0, -b.yaw, "ZXY");
    stepOnSilk(spider.g.position, b.yaw, t, dt);
    net.rotation.z = pool.pulse * 0.008 * Math.sin(52 * t);
    const prey = pool.prey;
    fly.position.set(prey.x, prey.y + Math.sin(48 * t) * 0.021, 0);
    fly.rotation.z = 0.25 * Math.sin(28 * t);
    fly.visible = pool.nextFly <= t;
    fragment.visible = pool.carried;
    pollen.rotation.y = t * 0.026;
    workers.forEach((g, i) => {
      const { x, y, z } = pool.workers[i];
      g.position.set(x, y, z);
      stride(g, t * 14 + i, 1);
      g.rotation.y = -1.45;
    });
    const d = (id === "frog" ? 3.65 : id === "bee" ? 3.1 : 2.1) * zoom;
    if (id === "spider") {
      const follow = T.MathUtils.clamp((1 - zoom) * 2.8, 0, 1);
      const x = T.MathUtils.lerp(web.x, p.x, follow),
        y = T.MathUtils.lerp(net.position.y, p.y, follow);
      camera.position.set(x, y, web.z + 4.35 * zoom);
      camera.lookAt(x, y, web.z);
    } else {
      const h = Math.max(0.1, 0.34 + tilt);
      const x = p.x - Math.sin(a) * d * Math.cos(h),
        z = p.z + Math.cos(a) * d * Math.cos(h);
      camera.position.set(
        x,
        Math.max(ground(x, z) + 0.34, p.y + d * Math.sin(h)),
        z,
      );
      camera.lookAt(p.x, p.y + 0.18, p.z);
    }
    if (id !== "frog" && mother.visible) {
      const sight = new T.Line3(camera.position, new T.Vector3(p.x, p.y, p.z));
      mother.visible =
        sight
          .closestPointToPoint(mother.position, true, new T.Vector3())
          .distanceTo(mother.position) > 0.82;
    }
    viewDepth.value =
      camera.position.distanceTo(new T.Vector3(p.x, p.y, p.z)) - 0.15;
    const sightline = new T.Line3(
      camera.position,
      new T.Vector3(p.x, p.y, p.z),
    );
    const nearest = sightline.closestPointToPoint(
      arch.position,
      true,
      new T.Vector3(),
    );
    arch.visible =
      nearest.distanceTo(arch.position) > 1.35 ||
      nearest.distanceTo(sightline.end) < 0.14;
    renderer.shadowMap.enabled = true;
    renderer.render(scene, camera);
    renderer.shadowMap.enabled = false;
  };
}
