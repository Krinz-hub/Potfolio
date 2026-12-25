import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

function box(
  group: T.Group,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  color: string,
  r = 0.04,
) {
  const mesh = new T.Mesh(
    new RoundedBoxGeometry(w, h, d, 3, r),
    new T.MeshStandardMaterial({ color, roughness: 0.47 }),
  );
  mesh.position.set(x, y, z);
  group.add(mesh);
  return mesh;
}

function label(
  group: T.Group,
  w: number,
  h: number,
  y: number,
  z: number,
  draw: (c: CanvasRenderingContext2D) => void,
) {
  const el = document.createElement("canvas");
  el.width = 768;
  el.height = 480;
  const c = el.getContext("2d")!;
  draw(c);
  const map = new T.CanvasTexture(el);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  const screen = new T.Mesh(
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({ map }),
  );
  screen.position.set(0, y, z);
  group.add(screen);
}

export function laptop() {
  const g = new T.Group(),
    lid = new T.Group();
  lid.name = "screen";
  g.add(lid);
  lid.position.set(0, -0.66, -1);
  lid.rotation.x = -0.17;
  box(g, 3.76, 0.16, 2.4, 0, -0.75, 0.18, "#959496", 0.08);
  box(g, 1.22, 0.025, 0.56, 0, -0.668, 1.02, "#777779");
  box(lid, 3.72, 2.42, 0.14, 0, 1.18, 0, "#28282a", 0.09);
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 13; col++) {
      box(
        g,
        0.231,
        0.052,
        0.227,
        (col - 6) * 0.262,
        -0.65,
        -0.68 + row * 0.27,
        0.0 === row && col === 0 ? "#ff5822" : "#222225",
        0.018,
      );
    }
  }
  label(lid, 3.52, 2.16, 1.19, 0.075, (c) => {
    c.fillStyle = "#141414";
    c.fillRect(0, 0, 768, 480);
    c.font = "bold 28px monospace";
    c.fillStyle = "#bdbdbd";
    c.fillText("dev@piet  ~/projects", 42, 62);
    const lines = [
      "$ python assistant.py",
      "Loading campus documents…",
      "Search index ready.",
      "",
      "Ask PIET AI  ▌",
    ];
    for (const [i, line] of lines.entries()) {
      c.fillStyle = i === 0 ? "#ff7238" : i === 4 ? "#f5f6ff" : "#bbbbbb";
      c.fillText(line, 42, 160 + 56 * i);
    }
  });
  return g;
}

export function cartridges() {
  const g = new T.Group();
  for (const [i, color] of ["#525252", "#282828", "#ece7de"].entries()) {
    const shell = new T.Group();
    g.add(shell);
    shell.position.set((i - 1) * 0.62, 0.48 - (2 - i) * 0.07, 0.36 * (i - 1));
    shell.rotation.z = (1 - i) * 0.32 + 0.06;
    box(shell, 2.56, 2.7, 0.32, 0, 0, 0, color, 0.11);
    for (let j = 0; j < 4; j++)
      box(
        shell,
        2.06,
        0.038,
        0.04,
        0,
        0.94 + j * 0.082,
        0.154,
        "#757470",
        0.015,
      );
    box(shell, 2.21, 1.84, 0.05, 0, -0.15, 0.16, "#191918");
    label(shell, 2.12, 1.72, -0.15, 0.192, (c) => {
      c.fillStyle = ["#333333", "#959595", "#252525"][i];
      c.fillRect(0, 0, 768, 480);
      c.fillStyle = "#fafafa";
      c.font = "bold 34px monospace";
      c.fillText("DK   /   0" + (3 - i), 36, 60);
      c.fillRect(37, 86, 695, 3);
      c.font = "900 144px monospace";
      c.fillStyle = "#ff6b28";
      c.fillText(">_", 32, 252);
      c.fillStyle = "#fafafa";
      c.font = "bold 76px Arial";
      c.fillText(["Trend Digest", "Pashupati", "Package GUI"][i], 32, 398);
      c.fillRect(37, 426, 695, 7);
    });
  }
  return g;
}

export function globe() {
  const g = new T.Group();
  const wire = new T.LineBasicMaterial({
    color: 0x969696,
    transparent: true,
    opacity: 0.52,
  });
  const radius = 1.32;
  for (let i = 0; i < 18; i++) {
    const points = [];
    for (let j = 0; j < 128; j++) {
      const a = (j * Math.PI) / 64;
      points.push(new T.Vector3(radius * Math.cos(a), radius * Math.sin(a), 0));
    }
    const line = new T.LineLoop(
      new T.BufferGeometry().setFromPoints(points),
      wire,
    );
    line.rotation.y = (i * Math.PI) / 18;
    g.add(line);
  }
  for (let j = -8; j <= 8; j++) {
    const y = j / 9;
    const r = radius * Math.sqrt(1 - y * y);
    const points = Array.from(
      { length: 128 },
      (_, i) =>
        new T.Vector3(
          r * Math.cos((i * Math.PI) / 64),
          radius * y,
          r * Math.sin((i * Math.PI) / 64),
        ),
    );
    g.add(new T.LineLoop(new T.BufferGeometry().setFromPoints(points), wire));
  }
  const orbit = new T.Group();
  g.add(orbit);
  const ring = new T.Mesh(
    new T.TorusGeometry(1.88, 0.009, 8, 128),
    new T.MeshBasicMaterial({ color: 0xff6932 }),
  );
  ring.rotation.x = Math.PI / 2;
  orbit.add(ring);
  const marker = new T.Mesh(
    new T.SphereGeometry(0.1),
    new T.MeshBasicMaterial({ color: 0xff632a }),
  );
  marker.position.x = 1.88;
  orbit.add(marker);
  return g;
}
