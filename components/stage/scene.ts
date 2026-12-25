import * as T from "three";
import { Font, type FontData } from "three/addons/loaders/FontLoader.js";
import { TextGeometry } from "three/addons/geometries/TextGeometry.js";
import letters from "./letters.json";
import { motionReduced, watchMotion } from "../motion";
import { particlePass } from "./particles";
import { mediaMask } from "./media";
import { portrait } from "./portrait";
import { cartridges, globe, laptop } from "./objects";

const font = new Font(letters as unknown as FontData);
const titles: Record<string, string> = {
  top: "DEV KANSAKAR",
  log: "MY STORY",
  projects: "PROJECTS",
  videos: "VIDEOS",
  gallery: "GALLERY",
  play: "ROCKET RUSH",
  contact: "CONTACT",
};

function lettering(title: string, face: T.Material, side: T.Material) {
  const group = new T.Group();
  const chars = [...title];
  const widths = chars.map(
    (char) =>
      letters.glyphs[char as keyof typeof letters.glyphs].ha /
      letters.resolution,
  );
  const gaps = widths.map((w, i) => w + (chars[i] === " " ? 0.18 : 0.059));
  const length = gaps.reduce((a, b) => a + b, 0);
  const arc = Math.min(1.56, length * 0.238);
  const r = 3.55;
  let cursor = -arc / 2;
  for (const [i, char] of chars.entries()) {
    const advance = (gaps[i] * arc) / length;
    if (char !== " ") {
      const geo = new TextGeometry(char, {
        font,
        size: 1.11,
        depth: 0.24,
        curveSegments: 7,
        bevelEnabled: true,
        bevelThickness: 0.007,
        bevelSize: 0.006,
        bevelSegments: 1,
      });
      geo.translate(-widths[i] * 0.555, 0, 0);
      geo.scale((r * arc) / length / 1.11, 0.845, 1);
      const letter = new T.Mesh(geo, [face, side]);
      const angle = cursor + advance / 2;
      letter.rotation.y = angle * 0.8;
      letter.position.set(r * Math.sin(angle), 0.012, r * Math.cos(angle));
      group.add(letter);
    }
    cursor += advance;
  }
  return group;
}

export function createStage(
  canvas: HTMLCanvasElement,
  rig: HTMLElement,
  photo: HTMLImageElement,
  ids: string[],
) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "high-performance",
  });
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(35, 1, 0.1, 80);
  camera.position.set(0, 0, 16);
  const plate = new T.Group();
  plate.position.y = -1.02;
  plate.rotation.x = 0.155;
  scene.add(plate);
  const face = new T.MeshBasicMaterial(),
    side = new T.MeshStandardMaterial({ roughness: 0.54 });
  const surface = new T.MeshBasicMaterial(),
    rim = new T.MeshStandardMaterial({ metalness: 0.15, roughness: 0.5 });
  const cylinder = new T.Mesh(new T.CylinderGeometry(4.24, 4.24, 0.255, 160), [
    rim,
    surface,
    rim,
  ]);
  cylinder.position.y = -0.131;
  plate.add(cylinder);
  for (const radius of [4.234, 4.18, 2.85, 2.83, 2.72]) {
    const disc = new T.Mesh(
      new T.RingGeometry(radius - 0.008, radius, 192),
      new T.MeshBasicMaterial({
        color: 0x939393,
        transparent: true,
        opacity: radius > 4 ? 0.65 : 0.36,
      }),
    );
    disc.rotation.x = -Math.PI / 2;
    plate.add(disc);
  }
  const base = new T.Group();
  base.add(...plate.children);
  plate.add(base);
  const type = ids.map((id) => lettering(titles[id], face, side));
  plate.add(...type);
  const sun = new T.DirectionalLight("#fffbed", 2.5);
  sun.position.set(-4, 5, 4);
  const fill = new T.DirectionalLight("#e5eaff", 1.14);
  fill.position.set(5, 3, -2);
  scene.add(new T.AmbientLight("#ffffff", 0.98), sun, fill);
  const cloud = portrait(photo);
  const props: Record<string, T.Object3D> = {
    top: cloud,
    log: laptop(),
    projects: cartridges(),
    contact: globe(),
  };
  scene.add(...Object.values(props));
  const lid = props.log.getObjectByName("screen")!;
  const particles = particlePass(renderer);
  const media = mediaMask();
  const handheld = document.querySelector<HTMLElement>("#play .exhibit");
  let reduced = motionReduced();
  let unit = 1,
    viewY = 0,
    last = 0,
    frame = 0,
    entered = 0,
    arrival = 0,
    current = -1,
    previous = -1,
    rotating = false,
    spin = 1,
    forming = false;
  let x = 0,
    y = 0,
    px = 0,
    py = 0;
  let prior = -1,
    theme = "";
  const uniforms = cloud.material.uniforms;
  function resize() {
    const b = rig.getBoundingClientRect(),
      w = canvas.clientWidth,
      h = canvas.clientHeight;
    unit = b.width / 10;
    viewY = b.top + b.height / 2;
    const pixelRatio = Math.min(devicePixelRatio, 2, 1900 / w);
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(w, h, false);
    camera.fov = T.MathUtils.radToDeg(2 * Math.atan(h / (32 * unit)));
    camera.aspect = w / h;
    camera.setViewOffset(w, h, 0, h / 2 - viewY, w, h);
    camera.updateProjectionMatrix();
    uniforms.size.value = unit * 0.0145 * pixelRatio;
    prior = -1;
    media.clear();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(rig);
  observer.observe(canvas);
  resize();
  function pointer(e: PointerEvent) {
    if (reduced || e.pointerType !== "mouse") return;
    px = e.clientX / innerWidth - 0.5;
    py = e.clientY / innerHeight - 0.5;
    uniforms.cursor.value.set(
      (e.clientX - innerWidth / 2) / unit,
      (viewY - e.clientY) / unit,
    );
  }
  function leave() {
    px = py = 0;
    uniforms.cursor.value.set(-5, -5);
  }
  document.addEventListener("pointermove", pointer);
  document.addEventListener("pointerleave", leave);

  function draw(now: number) {
    frame = requestAnimationFrame(draw);
    const progress = Number(rig.dataset.position || 0);
    const index = Number(rig.dataset.index ?? Math.round(progress));
    const id = ids[index];
    const nextTheme = document.documentElement.dataset.theme;
    const night = nextTheme === "dark";
    if (
      document.querySelector("dialog[open]") ||
      (progress === prior &&
        index === current &&
        !rotating &&
        nextTheme === theme &&
        (reduced ||
          (!forming &&
            !props[id] &&
            Math.abs(x - px) < 0.002 &&
            Math.abs(y - py) < 0.002) ||
          (!forming && now - last < 32)))
    )
      return;
    if (!entered) entered = now;
    const time = reduced ? 0 : (now - entered) / 1000;
    if (index !== current) {
      previous = current;
      spin = index > current ? 1 : -1;
      current = index;
      arrival = now;
    }
    // Preserve enough time for a full assembly even on instant timeline
    // jumps. Native scrolling can pull the object apart again at any time.
    const repeat = rig.dataset.repeat === "true";
    const age = now - arrival;
    const elapsed = age / (repeat ? 290 : arrival === entered ? 1180 : 780);
    const turn =
      reduced || previous < 0 ? 1 : Math.min(1, age / (repeat ? 460 : 940));
    rotating = turn < 1;
    const angle = 1 - (1 - turn) ** 3;
    const remaining = reduced ? 0 : 1 - T.MathUtils.smoothstep(elapsed, 0, 1);
    const diff = reduced ? 0 : T.MathUtils.clamp(progress - index, -0.5, 0.5);
    const transition = Math.min(1, Math.abs(diff) * 2);
    const out = Math.max(
      remaining,
      T.MathUtils.smoothstep(transition, 0.025, 0.96),
    );
    const firstReveal = !repeat && !reduced;
    const reveal = firstReveal ? 1 - T.MathUtils.smootherstep(age, 0, 900) : 0;
    const scatter = firstReveal ? out : out * 0.24;
    forming = out > 0.001 || reveal > 0;
    const dt = 1 - Math.exp(-Math.min(80, now - last) * 0.008);
    x += (px - x) * dt;
    y += (py - y) * dt;
    last = now;
    prior = progress;
    if (theme !== nextTheme) {
      theme = nextTheme || "dark";
      face.color.set(night ? "#efefef" : "#191919");
      side.color.set(night ? "#595959" : "#818181");
      surface.color.set(night ? "#191919" : "#e4e4e4");
      rim.color.set(night ? "#414141" : "#b8b8b8");
      uniforms.night.value = night ? 1 : 0;
    }
    plate.rotation.x = 0.156 + y * 0.015;

    plate.rotation.y = x * 0.018;
    for (const [i, word] of type.entries()) {
      word.visible = i === index || (i === previous && rotating);
      if (!word.visible) continue;
      // The words share the curved front of the turntable. Each letter
      // sinks at the edge as the following word rises into place.
      word.rotation.y = spin * (i === index ? 1 - angle : -angle) * 2.22;
      for (const letter of word.children) {
        const azimuth =
          word.rotation.y + Math.atan2(letter.position.x, letter.position.z);
        const lift = 1 - T.MathUtils.smoothstep(Math.abs(azimuth), 0.79, 1.46);
        letter.visible = lift > 0.002;
        letter.scale.y = Math.max(0.001, lift);
        letter.scale.x = letter.scale.z = Math.min(1, lift * 3);
      }
    }
    for (const [key, item] of Object.entries(props)) {
      item.visible = key === id;
      if (!item.visible) continue;
      if (key === "top") {
        cloud.scale.setScalar(unit < 63 ? 1.1 : 1);
        cloud.rotation.y = Math.sin(time * 0.56) * 0.028 + x * 0.14;
        cloud.rotation.x = y * 0.11;
        uniforms.time.value = time;
        uniforms.fade.value = scatter;
      } else {
        item.scale.setScalar((key === "contact" ? 1 : 0.93) - out * 0.09);
        item.rotation.y =
          (key === "contact" ? time * 0.16 : 0.17 * Math.sin(time * 0.56)) +
          x * 0.35 -
          diff * 0.45;
        item.rotation.x = 0.12 + y * 0.14;
        item.position.y = 0.26 + 0.036 * Math.sin(time * 1.1);
        if (key === "log") {
          lid.rotation.x = -0.17 + reveal * 1.58;
        } else if (key === "projects") {
          item.children.forEach((shell, i) => {
            shell.position.x = (i - 1) * 0.62 * (1 - reveal);
            shell.rotation.z = (1 - i) * 0.32 * (1 - reveal) + 0.06;
            shell.position.y =
              0.48 - (2 - i) * 0.07 - reveal * (0.2 + i * 0.09);
          });
        } else if (key === "contact") {
          item.rotation.y += spin * reveal * 1.1;
          item.position.y += 0.53;
          item.rotation.z = -0.37;
        }
      }
    }
    const exhibit = id === "play" && forming ? handheld : null;
    // The console assembles on entry. A small scroll must not scrub its
    // reveal in reverse or repeatedly replace the live screen with particles.
    const mediaAmount = exhibit && firstReveal ? remaining : 0;
    media.update(mediaAmount > 0 ? exhibit : null, mediaAmount, unit, viewY);
    const sculpture = id !== "top" && !!props[id];
    if (sculpture) {
      plate.visible = false;
      particles.capture(scene, true);
      props[id].visible = false;
      plate.visible = true;
    }
    const titleEntrance = forming && previous < 0;
    if (titleEntrance) {
      base.visible = false;
      cloud.visible = false;
      particles.capture(scene);
      base.visible = true;
      cloud.visible = id === "top";
      type[index].visible = false;
    }
    renderer.render(scene, camera);
    if (titleEntrance || sculpture || (exhibit && mediaAmount > 0))
      particles.draw(
        titleEntrance ? out : sculpture ? scatter : mediaAmount,
        unit,
        viewY,
        night,
        spin,
        exhibit && mediaAmount > 0 ? media.texture : null,
        sculpture,
        titleEntrance,
      );
    if (!canvas.dataset.ready) canvas.dataset.ready = "true";
  }
  function reset() {
    reduced = motionReduced();
    prior = -1;
    leave();
  }
  const unwatch = watchMotion(reset);
  frame = requestAnimationFrame(draw);
  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    unwatch();
    document.removeEventListener("pointermove", pointer);
    document.removeEventListener("pointerleave", leave);
    const materials = new Set<T.Material>();
    scene.traverse((node) => {
      if (
        node instanceof T.Mesh ||
        node instanceof T.Line ||
        node instanceof T.Points
      ) {
        node.geometry.dispose();
        for (const mat of [node.material].flat()) materials.add(mat);
      }
    });
    for (const m of materials) {
      if ("map" in m && m.map instanceof T.Texture) m.map.dispose();
      m.dispose();
    }
    particles.dispose();
    media.dispose();
    renderer.dispose();
    delete canvas.dataset.ready;
  };
}
