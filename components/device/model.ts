import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { makeDisplay, surface, type Key } from "./display";

function texture(canvas: HTMLCanvasElement) {
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

// Bake small recesses and ambient shadows into the plastic instead of
// running a post-processing pass on every frame.
function faceplate() {
  const c = surface(1020, 1200);
  c.fillStyle = "#fff";
  c.fillRect(0, 0, 1020, 1200);
  const inset = (
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
    color: string,
    blur = 10,
  ) => {
    c.save();
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.shadowColor = "#13131399";
    c.shadowOffsetY = 6;
    c.shadowBlur = blur;
    c.fillStyle = color;
    c.fill();
    c.shadowColor = "transparent";
    c.strokeStyle = "#ffffffaa";
    c.lineWidth = 4;
    c.stroke();
    c.clip();
    c.shadowColor = "#0c0300";
    c.shadowOffsetY = 10;
    c.shadowBlur = 12;
    c.lineWidth = 10;
    c.strokeStyle = "#383838";
    c.stroke();
    c.restore();
  };
  inset(69, 57, 882, 538, 60, "#130f0d");
  for (const x of [71, 527]) inset(x, 760, 422, 373, 56, "#141414", 25);
  for (let i = 0; i < 3; i++) inset(391, 621 + i * 40, 238, 24, 12, "#282828");
  for (const x of [61, 959])
    for (const y of [78, 610, 1120]) {
      c.save();
      c.translate(x, y);
      c.rotate(0.42 + x + y);
      const metal = c.createLinearGradient(-22, -17, 20, 19);
      ["#725c49", "#fffdf9", "#ad9d90", "#726455", "#f3e2cd"].forEach((v, i) =>
        metal.addColorStop(i / 4, v),
      );
      c.beginPath();
      c.arc(0, 0, 21, 0, Math.PI * 2);
      c.strokeStyle = "#745039";
      c.lineWidth = 6;
      c.stroke();
      c.fillStyle = metal;
      c.fill();
      c.fillStyle = "#312422";
      c.fillRect(-14, -4, 28, 8);
      c.fillRect(-4, -14, 8, 28);
      c.restore();
    }
  c.font = "1000 76px Arial, sans-serif";
  c.fillStyle = "#fff";
  c.fillText("DK", 160, 702);
  c.fillStyle = "#666666";
  c.fillText("DK", 159, 697);
  c.fillStyle = "#d2d2d2";
  c.fillText("DK", 158, 690);
  inset(815, 640, 48, 48, 24, "#d56213");
  return texture(c.canvas);
}

function capLabel(title: string, color: string, background: string) {
  const c = surface(512, 448);
  c.fillStyle = background;
  c.fillRect(0, 0, 512, 448);
  c.fillStyle = color;
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.font = "900 120px Inter Variable, Arial, sans-serif";
  c.fillText(title, 256, 232);
  return texture(c.canvas);
}

function plastic(color: string, noise: T.Texture, map?: T.Texture) {
  return new T.MeshStandardMaterial({
    color,
    map: map ?? null,
    roughness: 0.52,
    bumpMap: noise,
    bumpScale: 0.04,
  });
}

export function createDevice(
  canvas: HTMLCanvasElement,
  buildTarget: HTMLElement,
  playTarget: HTMLElement,
) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  const scene = new T.Scene(),
    body = new T.Group();
  scene.add(body);
  body.rotation.set(0.22, -0.39, -0.14);
  const camera = new T.PerspectiveCamera(24, 1, 0.1, 50);
  camera.position.z = 15;
  const light = (
    x: number,
    y: number,
    z: number,
    color: string,
    intensity: number,
  ) => {
    const source = new T.DirectionalLight(color, intensity);
    source.position.set(x, y, z);
    scene.add(source);
  };
  scene.add(new T.HemisphereLight(0xffffff, 0x949494, 1.46));
  light(-4, 6, 4, "#ffffff", 2.35);
  light(4, 2, -2, "#ffffff", 0.64);
  light(-1, -1, 5, "#ffffff", 0.85);
  light(-3, 4, -2, "#ffffff", 2.5);
  const noiseCanvas = surface(768, 768);
  const pixels = noiseCanvas.createImageData(768, 768);
  for (let i = 0; i < pixels.data.length; i += 4) {
    const v = Math.random() * 255;
    pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = v;
    pixels.data[i + 3] = 255;
  }
  noiseCanvas.putImageData(pixels, 0, 0);
  const noise = new T.CanvasTexture(noiseCanvas.canvas);
  const box = (
    w: number,
    h: number,
    d: number,
    r: number,
    z: number,
    mat: T.MeshStandardMaterial,
    x = 0,
    y = 0,
  ) => {
    const obj = new T.Mesh(new RoundedBoxGeometry(w, h, d, 7, r), mat);
    if (mat.map) {
      // The printed artwork is on the +Z face only.
      const uv = obj.geometry.attributes.uv;
      for (const { start, count, materialIndex } of obj.geometry.groups) {
        if (materialIndex === 4) continue;
        for (let j = start; j < start + count; j++) uv.setXY(j, 0.5, 0.992);
      }
    }
    obj.position.set(x, y, z);
    body.add(obj);
    return obj;
  };
  box(4.22, 4.97, 0.91, 0.29, -0.31, plastic("#808080", noise));
  box(4.21, 4.96, 0.58, 0.27, -0.035, plastic("#282828", noise));
  const shell = plastic("#eaeaea", noise, faceplate());
  box(4.25, 5, 0.65, 0.285, 0.18, shell);
  const display = makeDisplay();
  const map = texture(display.canvas);
  map.magFilter = T.NearestFilter;
  map.minFilter = T.LinearFilter;
  map.generateMipmaps = false;
  const frame = box(
    3.52,
    2.09,
    0.24,
    0.12,
    0.4,
    new T.MeshStandardMaterial({ color: "#171621", roughness: 0.19 }),
    0,
    1.16,
  );
  const glass = new T.Shape();
  const w = 3.39,
    h = 1.96,
    r = 0.122;
  glass.absarc(w / 2 - r, h / 2 - r, r, 0, Math.PI / 2);
  glass.absarc(-w / 2 + r, h / 2 - r, r, Math.PI / 2, Math.PI);
  glass.absarc(-w / 2 + r, -h / 2 + r, r, Math.PI, Math.PI * 1.5);
  glass.absarc(w / 2 - r, -h / 2 + r, r, Math.PI * 1.5, 2 * Math.PI);
  const panel = new T.ShapeGeometry(glass);
  const uv = panel.attributes.uv;
  for (let i = 0; i < uv.count; i++)
    uv.setXY(i, uv.getX(i) / w + 0.5, uv.getY(i) / h + 0.5);
  const glassInk = new T.MeshBasicMaterial({ map });
  glassInk.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <map_fragment>",
      `
      #include <map_fragment>
      float gray = dot(diffuseColor.rgb,vec3(.25,.64,.11));
      float warm = smoothstep(.05,.35,diffuseColor.r-diffuseColor.b);
      diffuseColor.rgb = mix(vec3(gray),diffuseColor.rgb,warm);
    `,
    );
  };
  const screen = new T.Mesh(panel, glassInk);
  screen.position.copy(frame.position);
  screen.position.z = 0.523;
  body.add(screen);
  const led = new T.Mesh(
    new T.SphereGeometry(0.075),
    new T.MeshBasicMaterial({ color: "#fffacc" }),
  );
  led.position.set(1.37, -0.27, 0.513);
  body.add(led);
  const halo = surface(96, 96);
  const fill = halo.createRadialGradient(48, 48, 1, 48, 48, 47);
  fill.addColorStop(0, "#ffffff");
  fill.addColorStop(0.24, "#ffad11db");
  fill.addColorStop(1, "#ff6a0000");
  halo.fillStyle = fill;
  halo.fillRect(0, 0, 96, 96);
  const glow = new T.Sprite(
    new T.SpriteMaterial({
      map: texture(halo.canvas),
      transparent: true,
      depthWrite: false,
    }),
  );
  glow.position.copy(led.position);
  glow.position.z += 0.08;
  glow.scale.setScalar(0.65);
  body.add(glow);

  const cap = (x: number, color: string, label: string, ink: string) => {
    return box(
      1.58,
      1.37,
      0.52,
      0.14,
      0.589,
      plastic("#ffffff", noise, capLabel(label, ink, color)),
      x,
      -1.44,
    );
  };
  const left = cap(-0.95, "#333333", "BUILD", "#fff"),
    right = cap(0.95, "#f57836", "PLAY", "#191728");
  let x = 0,
    y = 0,
    hover: Key | null = null,
    press: Key | null = null,
    start = -1;
  let playing = false;
  let raf = 0,
    visible = false,
    powerOn = 0,
    bootDuration = 0,
    last = 0,
    first = 0,
    until = 0;
  // Project the button faces onto the canvas so taps follow the moving keys.
  // The static poster uses the resting positions from CSS.
  const center = new T.Vector3(),
    edge = new T.Vector3(),
    top = new T.Vector3();
  function alignTarget(
    cap: T.Mesh,
    target: HTMLElement,
    left: number,
    upper: number,
  ) {
    const project = (point: T.Vector3, x: number, y: number) =>
      point.set(x, y, 0.26).applyMatrix4(cap.matrixWorld).project(camera);
    project(center, 0, 0);
    project(edge, 0.79, 0);
    project(top, 0, 0.685);
    const x = ((center.x + 1) / 2 - left - 0.13) / 0.26;
    const y = ((1 - center.y) / 2 - upper - 0.115) / 0.23;
    const a = (edge.x - center.x) / 0.26,
      b = (center.y - edge.y) / 0.26;
    const c = (center.x - top.x) / 0.23,
      d = (top.y - center.y) / 0.23;
    target.style.transform = `translate(${x * 100}%,${y * 100}%) matrix(${a},${b},${c},${d},0,0)`;
  }
  const resize = () => {
    const size = Math.min(
      1500,
      Math.ceil(canvas.clientWidth * Math.min(devicePixelRatio, 2)),
    );
    if (size) renderer.setSize(size, size, false);
  };
  function draw(now: number) {
    raf = 0;
    if (playing || !visible || document.hidden) return;
    if (!first) first = now;
    const t = (now - first) * 0.001;
    const elapsed = now - start;
    const progress = press ? T.MathUtils.clamp(elapsed / 570, 0, 1) : 0;
    const zoom = Math.sin(progress * Math.PI) ** 2;

    const smooth = 1 - Math.exp(-Math.min(60, now - last) / 95);
    const speed = press || now < until ? 60 : 24;
    if (now - last >= 1000 / speed - 1 || !last) {
      body.rotation.x +=
        ((0.22 + y * 0.075) * (1 - zoom) - body.rotation.x) * smooth;
      body.rotation.y +=
        ((-0.39 + x * 0.09) * (1 - zoom) - body.rotation.y) * smooth;
      body.rotation.z += (-0.14 * (1 - zoom) - body.rotation.z) * smooth;
      body.position.y = -0.1 * zoom;
      body.position.x = 0.16;
      camera.position.z = 15.25 - 1.1 * zoom;
      for (const [key, obj] of [
        ["projects", left],
        ["game", right],
      ] as const) {
        const depth =
          press === key
            ? 0.245 * Math.sin(Math.min(1, progress * 2) * Math.PI)
            : hover === key
              ? 0.065
              : 0;
        obj.position.z += (0.589 - depth - obj.position.z) * smooth;
      }
      shell.color.set(
        document.documentElement.dataset.theme === "dark"
          ? "#999999"
          : "#dbdbdb",
      );
      const power = T.MathUtils.clamp((now - powerOn) / bootDuration, 0, 1);
      display.draw(t, press || hover, power);
      map.needsUpdate = true;
      glow.scale.setScalar(0.43 + 0.046 * Math.sin(t * 3));
      renderer.render(scene, camera);
      alignTarget(left, buildTarget, 0.21, 0.59);
      alignTarget(right, playTarget, 0.48, 0.65);
      last = now;
      if (!canvas.dataset.ready) canvas.dataset.ready = "true";
      if (progress === 1) press = null;
    }
    raf = requestAnimationFrame(draw);
  }
  const wake = () => {
    if (!raf && visible && !document.hidden) raf = requestAnimationFrame(draw);
  };
  // The fixed canvas intersects the viewport even when the chapter is hidden.
  const chapter = canvas.closest(".chapter")!;
  function syncChapter() {
    visible = chapter.hasAttribute("data-current");
    if (!visible) return;
    const revisit = chapter.hasAttribute("data-repeat");
    powerOn = performance.now() + (revisit ? 0 : 440);
    bootDuration = revisit ? 310 : 610;
    until = powerOn + bootDuration;
    wake();
  }
  const observer = new MutationObserver(syncChapter);
  observer.observe(chapter, {
    attributes: true,
    attributeFilter: ["data-current"],
  });
  syncChapter();
  const sizes = new ResizeObserver(resize);
  sizes.observe(canvas);
  resize();
  document.addEventListener("visibilitychange", wake);
  return {
    point(dx: number, dy: number) {
      x = dx;
      y = dy;
      until = performance.now() + 500;
    },
    select(key: Key | null) {
      hover = key;
      until = performance.now() + 450;
    },
    setPlaying(value: boolean) {
      playing = value;
      hover = null;
      press = null;
      start = -1;
      x = y = 0;
      if (!playing) wake();
    },
    activate(key: Key) {
      press = key;
      start = performance.now();
    },
    dispose() {
      cancelAnimationFrame(raf);
      buildTarget.style.removeProperty("transform");
      playTarget.style.removeProperty("transform");
      observer.disconnect();
      sizes.disconnect();
      document.removeEventListener("visibilitychange", wake);
      body.traverse((obj) => {
        if (obj instanceof T.Mesh || obj instanceof T.Sprite) {
          obj.geometry.dispose();
          obj.material.map?.dispose();
          obj.material.dispose();
        }
      });
      noise.dispose();
      renderer.dispose();
    },
  };
}
