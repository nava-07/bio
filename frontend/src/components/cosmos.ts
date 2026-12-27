import {
  BufferAttribute,
  BufferGeometry,
  LineSegments,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  WebGLRenderer,
  Mesh,
} from "three";
import type { Appearance } from "./Background3D";
import * as glsl from "./cosmosShaders";

// Keep vertex data immutable. Density changes only the number of vertices drawn.
function buffer(position: number[], seed?: number[]) {
  const g = new BufferGeometry();
  g.setAttribute(
    "position",
    new BufferAttribute(new Float32Array(position), 3),
  );
  if (seed)
    g.setAttribute("seed", new BufferAttribute(new Float32Array(seed), 3));
  return g;
}
function field(count: number) {
  const xyz: number[] = [],
    seed: number[] = [];
  for (let i = 0; i < count; i++) {
    xyz.push(
      Math.random() * 10.8 - 5.4,
      Math.random() * 10.8 - 5.4,
      Math.random() * 4,
    );
    seed.push(Math.random(), Math.random(), Math.random());
  }
  return buffer(xyz, seed);
}
function shell(count: number) {
  const xyz: number[] = [],
    seed: number[] = [],
    lines: number[] = [],
    colors: number[] = [];
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const band = i % 5 === 0 ? i % 3 : -1;
    const h = band < 0 ? Math.random() * 2 - 1 : 0;
    const r =
      band < 0
        ? Math.sqrt(1 - h * h)
        : 1.19 + band * 0.036 + Math.random() * 0.024;
    xyz.push(r * Math.cos(a), r * Math.sin(a), h);
    seed.push(Math.random(), band, Math.random());
  }
  for (let band = 0; band < 3; band++) {
    const r = 1.2 + band * 0.036;
    for (let i = 0; i < 280; i++) {
      for (const j of [i, i + 1]) {
        const a = (j * Math.PI) / 140;
        lines.push(r * Math.cos(a), r * Math.sin(a), 0);
        colors.push(0.52 + 0.26 * Math.cos(a), band, 0.6);
      }
    }
  }
  return [buffer(xyz, seed), buffer(lines, colors)];
}
function constellations() {
  const nodes: number[] = [],
    edges: number[] = [];
  for (const sign of [-1, 1]) {
    const start = nodes.length;
    for (const [x, y] of [
      [0.92, 0.21],
      [0.81, 0.34],
      [0.75, 0.24],
      [0.86, 0.09],
      [0.68, 0.02],
      [0.92, -0.13],
    ]) {
      nodes.push(
        x * sign,
        y * sign + (sign < 0 ? -0.24 : 0.25),
        Math.random() * 6,
      );
    }
    for (const [a, b] of [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 0],
      [2, 4],
      [3, 5],
    ]) {
      for (const i of [a, b])
        edges.push(...nodes.slice(start + i * 3, start + i * 3 + 3));
    }
  }
  return [buffer(nodes), buffer(edges)];
}

export function mountCosmos(
  host: HTMLElement,
  settings: () => Appearance,
  quality: string,
  mini: boolean,
  ready: (v: boolean) => void,
) {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("webgl2", {
    alpha: true,
    antialias: false,
    depth: false,
    powerPreference: "low-power",
  });
  if (!context) {
    ready(false);
    return;
  }
  const renderer = new WebGLRenderer({
    canvas,
    context,
    alpha: true,
    antialias: false,
    depth: false,
  });
  renderer.setClearColor(0, 0);
  host.append(canvas);
  const scene = new Scene(),
    camera = new PerspectiveCamera(90, 1, 0.1, 10);
  const u = {
    clock: { value: 0 },
    travel: { value: 0 },
    scroll: { value: 0 },
    pixel: { value: 1 },
    viewport: { value: new Vector2() },
    gaze: { value: new Vector2() },
    accent: { value: new Vector3() },
    strength: { value: 1 },
    warmth: { value: 0 },
    lightMode: { value: 0 },
    connections: { value: 0 },
    radius: { value: 0 },
    center: { value: new Vector2() },
    angle: { value: 0 },
    energy: { value: 1 },
    trail: { value: 0 },
    head: { value: new Vector2() },
    tail: { value: new Vector2() },
  };
  const objects: (Points | LineSegments | Mesh)[] = [];
  function add(
    geometry: BufferGeometry,
    vertexShader: string,
    fragmentShader: string,
    type: "line" | "plane" | "points" = "points",
  ) {
    const material = new ShaderMaterial({
      uniforms: u,
      vertexShader,
      fragmentShader,
      transparent: true,
      depthTest: false,
      depthWrite: false,
    });
    const obj =
      type === "line"
        ? new LineSegments(geometry, material)
        : type === "plane"
          ? new Mesh(geometry, material)
          : new Points(geometry, material);
    obj.frustumCulled = false;
    obj.renderOrder = objects.length;
    scene.add(obj);
    objects.push(obj);
    return obj;
  }
  const coarse = matchMedia("(pointer:coarse)").matches;
  const low =
    quality === "Low Performance" || navigator.hardwareConcurrency <= 4;
  const full = quality === "Full Experience" && !coarse && !low && !mini;
  const limit = low ? 1500 : full ? 8500 : coarse || mini ? 2100 : 5200;
  const stars = add(field(limit), glsl.stars, glsl.pointLight);
  const [dots, lines] = shell(
    low ? 800 : full ? 6800 : coarse || mini ? 1800 : 3800,
  );
  const particles = add(dots, glsl.sphere, glsl.pointLight);
  const rings = add(lines, glsl.sphere, glsl.filament, "line");
  const [nodes, edges] = constellations();
  const links = add(edges, glsl.network, glsl.filament, "line");
  const pins = add(nodes, glsl.network, glsl.pointLight);
  const meteor = add(
    new PlaneGeometry(),
    glsl.meteorVertex,
    glsl.meteorFragment,
    "plane",
  );
  const root = host.closest("main");
  const sections = mini
    ? []
    : Array.from(root?.querySelectorAll(".wrap > section") || []);
  const pointer = new Vector2(),
    origin = new Vector2(),
    velocity = new Vector2();
  let width = 1,
    height = 1,
    scale = 1,
    section = "home",
    visible = true,
    lost = false,
    raf = 0,
    last = 0,
    nextFrame = 0,
    first = true;
  let skill = 0,
    light = 0,
    theme = "",
    accent = "";
  let untilMeteor = 0.35 + Math.random() * 0.4,
    elapsed = 2,
    duration = 1;
  let samples = 0,
    slow = 0;
  const mist = host.querySelector<HTMLElement>(".mist")!;
  function layout() {
    if (mini) return;
    section = "home";
    for (const element of sections) {
      if (element.getBoundingClientRect().top > height * 0.42) break;
      section = element.id;
    }
    u.scroll.value = window.scrollY;
  }
  function resize() {
    width = Math.max(1, host.clientWidth);
    height = Math.max(1, host.clientHeight);
    const cap = low ? 0.85 : full ? 1.65 : coarse ? 1.1 : 1.25;
    const ratio =
      Math.min(
        devicePixelRatio,
        cap,
        Math.sqrt((full ? 4e6 : 2.3e6) / (width * height)),
      ) * scale;
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    u.pixel.value = ratio;
    u.viewport.value.set(width, height);
    u.center.value.set(width * (mini ? 0.5 : 0.93), height * (mini ? 0.5 : 0.48));
    u.radius.value = Math.min(width, height) * (mini ? 0.36 : 0.34);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    layout();
  }
  function move(e: PointerEvent) {
    const rect = mini ? host.getBoundingClientRect() : null;
    const x = (e.clientX - (rect?.left || 0)) / width,
      y = (e.clientY - (rect?.top || 0)) / height;
    if (x < 0 || x > 1 || y < 0 || y > 1) return;
    const weight = e.pointerType === "touch" ? 0.36 : 1;
    pointer.set((x * 2 - 1) * weight, (1 - y * 2) * weight);
  }
  function resetPointer() {
    pointer.set(0, 0);
  }
  function shoot(dt: number, frequency: number) {
    if (frequency === 0) {
      meteor.visible = false;
      elapsed = duration;
      return;
    }
    untilMeteor -= (dt * frequency) / 60;
    if (untilMeteor <= 0) {
      untilMeteor = 0.62 + Math.random() * 0.76;
      const angle = 0.33 + Math.random() * 0.43;
      const distance = Math.min(width * 0.65, 290 + Math.random() * 400);
      const side = Math.random() < 0.7 ? 1 : -1;
      origin.set(
        width *
          (side === 1
            ? 0.08 + Math.random() * 0.55
            : 0.92 - Math.random() * 0.55),
        height * (0.62 + Math.random() * 0.38),
      );
      velocity.set(
        side * Math.cos(angle) * distance,
        -Math.sin(angle) * distance,
      );
      u.tail.value.copy(velocity).multiplyScalar(-0.25 - Math.random() * 0.22);
      duration = 1.1 + Math.random() * 0.8;
      elapsed = 0;
    }
    elapsed += dt;
    meteor.visible = elapsed < duration;
    if (!meteor.visible) return;
    const t = elapsed / duration;
    u.head.value.copy(origin).addScaledVector(velocity, t);
    u.trail.value = Math.sin(Math.PI * t) * (1 - light * 0.55) * 0.91;
  }
  function draw(now: number) {
    raf = requestAnimationFrame(draw);
    // Carry fractional frame time across refreshes (including 90/120/144 Hz).
    if (now + 1 < nextFrame) return;
    const ms = last ? now - last : 16;
    const period = 1000 / (low || mini ? 30 : 60);
    nextFrame = Math.max(now, nextFrame + period);
    if (!last || ms > period * 2) nextFrame = now + period;
    last = now;
    const dt = Math.min(0.065, ms / 1000);
    if (!low && !mini && scale > 0.65) {
      if (ms > 24) slow++;
      if (++samples >= 120) {
        if (slow > 42) {
          scale *= 0.8;
          resize();
        }
        samples = slow = 0;
      }
    }
    const s = settings();
    const current = document.documentElement.classList.contains("light")
      ? "light"
      : "dark";
    if (theme !== current || accent !== s.accentColor) {
      theme = current;
      accent = s.accentColor;
      const rgb = parseInt(accent.slice(1), 16);
      u.accent.value
        .set(rgb >> 16, (rgb >> 8) & 255, rgb & 255)
        .divideScalar(255);
      if (first) light = Number(theme === "light");
    }
    const ease = 1 - Math.exp(-dt * 3.4);
    light += (Number(theme === "light") - light) * ease;
    u.lightMode.value = light;
    const skills = section === "skills";
    const gold = ["achievements", "hackathons", "certifications"].includes(
      section,
    );
    // Keep the whole sky moving consistently as section accents change.
    skill += (Number(skills) - skill) * ease;
    u.warmth.value += (Number(gold) - u.warmth.value) * ease;
    u.clock.value += dt;
    u.travel.value += (dt * s.starSpeed * (1 + 0.28 * light)) / 100;
    u.gaze.value.x +=
      ((pointer.x * s.interaction) / 100 - u.gaze.value.x) * ease;
    u.gaze.value.y +=
      ((pointer.y * s.interaction) / 100 - u.gaze.value.y) * ease;
    u.strength.value = (s.starBrightness / 100) * (1 + 0.08 * light);
    const target =
      (((width * height) / (full ? 640 : low ? 1400 : 900) + 65) *
        s.starDensity) /
      100;
    stars.geometry.setDrawRange(0, Math.min(limit, Math.round(target * scale)));
    u.connections.value = s.constellations
      ? (0.17 + skill * 0.42) *
        (0.73 + 0.27 * Math.cos(u.clock.value * 0.3))
      : 0;
    pins.visible = links.visible = u.connections.value > 0;
    u.angle.value += (dt * 0.11 * s.rotationSpeed) / 100;
    u.energy.value = (mini ? 1 : skill * 0.31) * (1 - light * 0.36);
    particles.visible = rings.visible =
      s.sphere && (mini || (section !== "home" && skill > 0.01));
    shoot(dt, s.shootingStarsPerMinute);
    if (s.nebulaOpacity > 0)
      mist.style.transform = `translate3d(${u.gaze.value.x * 18 + Math.sin(u.clock.value * 0.048) * 24}px,${-u.gaze.value.y * 12 + Math.cos(u.clock.value * 0.063) * 16}px,0)`;
    if (host.dataset.section !== section) host.dataset.section = section;
    renderer.render(scene, camera);
    if (first) {
      ready(true);
      first = false;
    }
  }
  function schedule() {
    cancelAnimationFrame(raf);
    last = nextFrame = 0;
    if (visible && !lost && !document.hidden) raf = requestAnimationFrame(draw);
  }
  function lose(e: Event) {
    e.preventDefault();
    lost = true;
    ready(false);
    schedule();
  }
  function restore() {
    lost = false;
    first = true;
    resize();
    schedule();
  }
  const size = new ResizeObserver(resize);
  size.observe(host);
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  });
  observer.observe(host);
  const events = new AbortController(),
    options = { signal: events.signal, passive: true };
  window.addEventListener("scroll", layout, options);
  window.addEventListener("pointermove", move, options);
  window.addEventListener(
    "pointerup",
    (e) => {
      if (e.pointerType === "touch") resetPointer();
    },
    options,
  );
  window.addEventListener("blur", resetPointer, options);
  document.addEventListener("visibilitychange", schedule, options);
  canvas.addEventListener("webglcontextlost", lose, { signal: events.signal });
  canvas.addEventListener("webglcontextrestored", restore, options);
  resize();
  schedule();
  return () => {
    visible = false;
    cancelAnimationFrame(raf);
    events.abort();
    observer.disconnect();
    size.disconnect();
    for (const obj of objects) {
      obj.geometry.dispose();
      (obj.material as ShaderMaterial).dispose();
    }
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
    mist.style.transform = "";
  };
}
