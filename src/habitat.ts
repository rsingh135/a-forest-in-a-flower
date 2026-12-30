import * as T from "three";
import { creature, oval } from "./life";
import { Pool, aquatic as ids } from "./pool";
import { rainforest } from "./forest";
function foliage() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 1024;
  const ctx = c.getContext("2d")!;
  const grad = ctx.createLinearGradient(0, 0, 512, 0);
  ["#435c13", "#a7bb37", "#627c16", "#bdd450", "#334a18"].forEach((color, i) =>
    grad.addColorStop(i / 4, color),
  );
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 1024);
  for (let i = 0; i < 600; i++) {
    ctx.fillStyle = `rgba(27,48,3,${Math.random() * 0.27})`;
    ctx.fillRect(Math.random() * 512, 0, Math.random() * 3, 1024);
  }
  for (let i = 0; i < 8000; i++) {
    ctx.fillStyle = `rgba(231,239,129,${Math.random() * 0.3})`;
    ctx.fillRect(
      Math.random() * 512,
      Math.random() * 1024,
      2,
      Math.random() * 8,
    );
  }
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}
function rosette(scene: T.Scene) {
  const map = foliage();
  for (let i = 0; i < 41; i++) {
    const inner = i < 12;
    const geo = new T.PlaneGeometry(1, 1, 14, 32),
      pos = geo.attributes.position;
    const length = inner ? 5 + Math.random() * 2 : 10 + Math.random() * 8;
    for (let j = 0; j < pos.count; j++) {
      const u = pos.getX(j) * 2,
        v = pos.getY(j) + 0.5;
      const width = (inner ? 1.46 : 2.6) * Math.pow(1 - v ** 4, 0.55);
      const radius = inner ? 3.27 + v ** 4 * 4 : 2 + length * v;
      const h = inner
        ? -4 + length * v + Math.sin(v * 3) * 1.4
        : -3 + Math.sin(v * 2.7) * length * 0.55 - 3 * v * v;
      pos.setXYZ(j, u * width, h + u * u * 0.36, radius - u * u * 0.21);
    }
    geo.computeVertexNormals();
    const leaf = new T.Mesh(
      geo,
      new T.MeshStandardMaterial({
        map,
        side: T.DoubleSide,
        roughness: 0.46,
        color: new T.Color().setHSL(
          0.19 + Math.random() * 0.11,
          0.56,
          0.45 + Math.random() * 0.35,
        ),
      }),
    );
    leaf.rotation.y = inner ? (i * Math.PI) / 6 : i * 2.4;
    scene.add(leaf);
  }
}
export function habitat(pool: Pool) {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(60, 1, 0.035, 100);
  const renderer = new T.WebGLRenderer({ antialias: true });
  document.body.prepend(renderer.domElement);
  renderer.toneMapping = T.ACESFilmicToneMapping;
  const forest = new T.TextureLoader().load(
    new URL("../assets/forest.jpg", import.meta.url).href,
  );
  forest.mapping = T.EquirectangularReflectionMapping;
  forest.colorSpace = T.SRGBColorSpace;
  scene.background = forest;
  scene.environment = forest;
  scene.environmentIntensity = 0.48;
  const fog = new T.FogExp2(0x17645a, 0.24);
  const sun = new T.DirectionalLight(0xffedbb, 3.4);
  sun.position.set(4, 9, -4);
  scene.add(sun, new T.HemisphereLight(0xfffacf, 0x1f4239, 1.15));
  rosette(scene);
  const perch = oval(scene, 0x859a27, 0, 0.74, -5.35, 1.1, 0.14, 2.19);
  perch.material.map = foliage();
  oval(scene, 0x422910, 0, -3.6, 0, 5, 0.57, 5);
  for (let i = 0; i < 75; i++) {
    const a = i * 2.4,
      r = Math.random() * 3.3;
    oval(
      scene,
      i % 2 ? 0x82622b : 0x524322,
      Math.sin(a) * r,
      -3.04,
      Math.cos(a) * r,
      0.12,
      0.08,
      0.43,
    ).rotation.y = Math.random() * 6;
  }
  const surface = new T.Mesh(
    new T.PlaneGeometry(7.6, 7.6, 80, 80),
    new T.MeshPhysicalMaterial({
      side: T.DoubleSide,
      color: 0x89e9cc,
      transparent: true,
      opacity: 0.39,
      roughness: 0.14,
      metalness: 0.4,
      depthWrite: false,
    }),
  );
  surface.rotation.x = -Math.PI / 2;
  const clock = { value: 0 };
  surface.material.onBeforeCompile = (shader) => {
    shader.uniforms.clock = clock;
    shader.vertexShader =
      "uniform float clock;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `
      #include <begin_vertex>
      transformed.z += .024*sin(position.x*5.+clock)*cos(position.y*6.-clock);
    `,
      );
    shader.fragmentShader =
      "uniform float clock;\n" +
      shader.fragmentShader.replace(
        "#include <normal_fragment_maps>",
        `
      #include <normal_fragment_maps>
      vec2 p = vViewPosition.xy;
      normal=normalize(normal + .08*vec3(sin(p.x*11.+clock)*cos(p.y*7.),cos(p.y*15.+clock),0.));
    `,
      );
  };
  const cut = { value: 0 };
  scene.traverse((obj) => {
    if (!(obj instanceof T.Mesh) || obj === surface) return;
    obj.material.onBeforeCompile = (
      shader: T.WebGLProgramParametersWithUniforms,
    ) => {
      shader.uniforms.clock = clock;
      shader.uniforms.cut = cut;
      shader.vertexShader =
        "varying vec3 world;\n" +
        shader.vertexShader.replace(
          "#include <worldpos_vertex>",
          `
        #include <worldpos_vertex>
        world=(modelMatrix*vec4(transformed,1.)).xyz;
      `,
        );
      shader.fragmentShader =
        "varying vec3 world; uniform float clock; uniform float cut;\n" +
        shader.fragmentShader.replace(
          "#include <opaque_fragment>",
          `
        if(vViewPosition.z<cut && length(world.xz)>3.0) discard;
        vec2 uvw=world.xz+world.y*.61;
        float t=clock*.47;
        float lines=sin(uvw.x*4.+sin(uvw.y*3.+t))+cos(uvw.y*4.+sin(uvw.x*3.-t))+sin(dot(uvw,vec2(4.,3.))+t);
        float caustic=pow(max(0.,1.-abs(lines)*.47),6.);
        outgoingLight*=mix(vec3(.42, .68, .59)+vec3(.83,1.,.68)*caustic,vec3(1.),smoothstep(-2.8,.2,world.y));
        #include <opaque_fragment>
      `,
        );
    };
  });
  scene.add(surface);
  const ripple = new T.Mesh(
    new T.RingGeometry(0.98, 1, 96),
    new T.MeshBasicMaterial({
      color: 0xeeffed,
      transparent: true,
      side: T.DoubleSide,
    }),
  );
  ripple.rotation.x = -Math.PI / 2;
  ripple.position.set(0.6, 0.005, -0.6);
  scene.add(ripple);
  const dust = new T.BufferGeometry();
  dust.setAttribute(
    "position",
    new T.Float32BufferAttribute(
      Array.from({ length: 4500 }, () => Math.random() * 8 - 4),
      3,
    ),
  );
  const particles = new T.Points(
    dust,
    new T.PointsMaterial({
      color: 0xfff7b2,
      size: 0.018,
      opacity: 0.56,
      transparent: true,
    }),
  );
  scene.add(particles);
  const models = ids.map(creature);
  const swimmers = [
    models[ids.indexOf("larva")],
    creature("larva"),
    creature("larva"),
    creature("larva"),
  ];
  for (const m of swimmers.slice(1)) scene.add(m.g);
  for (const m of models) scene.add(m.g);
  const egg = oval(scene, 0xffdb90, 0, -0.55, -1.45, 0.12, 0.12, 0.12);
  const resize = () => {
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.65));
    renderer.setSize(innerWidth, innerHeight);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
  };
  resize();
  window.addEventListener("resize", resize);
  let rise = 0,
    wideUntil = 0,
    wasOut = false;
  let angle = 0,
    tilt = 0,
    scale = 1;
  const focus = new T.Vector3(0, -1.35, 1.4);
  let woods: ReturnType<typeof rainforest> | undefined;
  return (dt: number, orbit: number, pitch: number, zoom: number) => {
    const t = pool.time,
      p = pool.self;
    const out = pool.active === "frog" && pool.outside;
    clock.value = t;
    if (out && !wasOut) wideUntil = t + 5;
    wasOut = out;
    rise = T.MathUtils.damp(rise, out && t < wideUntil ? 1 : 0, 2, dt);
    angle +=
      Math.atan2(Math.sin(orbit - angle), Math.cos(orbit - angle)) *
      (1 - Math.exp(-dt * 23));
    tilt = T.MathUtils.damp(tilt, pitch, 20, dt);
    scale = T.MathUtils.damp(scale, zoom, 16, dt);
    const a = angle;
    if (pool.forest) {
      woods ??= rainforest(pool, forest, foliage());
      woods(renderer, camera, a, tilt, scale, dt);
      return;
    }
    const frog = pool.active === "frog";
    const b = (frog ? 2.55 : 1.82) * scale * Math.cos(tilt) + rise * 12;
    focus.lerp(
      new T.Vector3(p.x, p.y, p.z + rise * 3.65),
      1 - Math.exp(-dt * 15),
    );
    camera.position.set(
      focus.x - b * Math.sin(a),
      Math.max(
        -2.91,
        focus.y + (frog ? 0.84 : 0.44) * scale + Math.sin(tilt) * b + rise * 8,
      ),
      focus.z + b * Math.cos(a),
    );
    if (!frog && rise < 0.05)
      camera.position.y = Math.min(-0.18, camera.position.y);
    cut.value =
      rise > 0.25 ? 0 : camera.position.distanceTo(focus) - (out ? 0.7 : 0.04);
    camera.lookAt(
      focus.x + 0.12 * Math.sin(a),
      focus.y + 0.085,
      focus.z - 0.12 * Math.cos(a),
    );
    const submerged = camera.position.y < 0;
    scene.fog = submerged ? fog : null;
    particles.visible = submerged;
    particles.rotation.y = t * 0.045;
    scene.backgroundIntensity = submerged ? 0.08 : 1.25;
    sun.intensity = 2.4 + 1.6 * Math.cos((t * Math.PI) / 120);
    egg.visible = pool.fed;
    ripple.scale.setScalar(0.03 + (t % 2));
    ripple.material.opacity = (2 - (t % 2)) * 0.25;
    surface.position.y = 0.018 * Math.sin(t * 4);
    models.forEach(({ g, tail }, i) => {
      const id = ids[i],
        body = pool.bodies[id];
      g.visible = id !== "frog" || !pool.away;
      g.position.set(body.x, body.y + 0.024 * Math.sin(t * 3 + i), body.z);
      g.rotation.y = -body.yaw;
      const model = models[i];
      const v = pool.velocity;
      const effort =
        id === pool.active
          ? Math.min(1, Math.hypot(v.x, v.y, v.z) / 2)
          : id === "hunter" && pool.active === "larva" && !pool.escape
            ? 0.5
            : 0;
      if ("animate" in model)
        model.animate(t, effort, dt, id === "frog" && pool.outside);
      if (id === "tadpole") {
        g.rotation.x = id === pool.active ? v.y * 0.26 : 0;
        g.scale.setScalar(0.83 + 0.35 * pool.growth);
        if (pool.quiver > 0) g.rotation.y += 0.16 * Math.sin(t * 58);
      }
      tail.rotation.y = Math.sin(t * 9 + i) * 0.26;
      if (id === "hunter")
        g.translateZ(-0.42 * Math.sin((Math.PI * pool.strike) / 0.46));
    });
    swimmers.forEach(({ g, tail }, i) => {
      const l = i === 3 ? pool.meal : pool.larvae[i];
      g.visible = !!l;
      if (!l) return;
      const phase = i * 2 + t * 4;
      const wriggle =
        l === p &&
        (pool.dive > 0 || Math.hypot(pool.velocity.x, pool.velocity.z) > 0.2);
      g.position.set(l.x, l.y, l.z);
      g.rotation.set(0, -l.yaw, 0);
      tail.rotation.set(
        0.07 * Math.sin(phase),
        0,
        (wriggle ? 0.93 : 0.13) * Math.sin(phase * (wriggle ? 4 : 1)),
      );
      if (l === pool.meal) {
        const h = pool.bodies.hunter,
          progress = 1 - pool.strike / 0.46;
        g.position.lerp(
          new T.Vector3(
            h.x + 0.4 * Math.sin(h.yaw),
            h.y,
            h.z - 0.4 * Math.cos(h.yaw),
          ),
          progress,
        );
        g.scale.setScalar(1 - progress);
      }
    });
    renderer.render(scene, camera);
  };
}
