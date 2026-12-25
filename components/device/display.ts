import { previewGame } from "./rocket";
export type Key = "projects" | "game";

export function surface(w: number, h: number) {
  const el = document.createElement("canvas");
  el.width = w;
  el.height = h;
  return el.getContext("2d")!;
}

// A small fixed-resolution framebuffer keeps the edges of the sprite crisp.
const sprite = [
  "...........wwww..........",
  ".........wwwwwwbb........",
  "........wwwbbbbbbs.......",
  ".......wwbnnnnnnbbs......",
  "......wwbbncccnnbbs......",
  "......wwsbnccnnnbbs......",
  "......wbsbnnnnnnbbs......",
  ".....wwwwbbbbbbbbbbb.....",
  "...owwwwswwwwwwwwbssbo...",
  "..oowwwbswboooowwbssboo..",
  "..ybwbbbssbyyyybbsbbssy..",
  "..sbsssssbsssssssbsssss..",
  "....wwbsssbbbbbsssbbbs...",
  "....os.bbbssssssbb..os...",
  "...ws....sbbbbbs.....wb..",
  "..ws.....bsssssb......wb.",
  ".wb.....bbbbbbbbb.....bs.",
  ".ob.....oyyyyyyyo.....ob.",
  "wwwb.................wwbb",
  "ssss.................ssss",
];
const colors: Record<string, string> = {
  w: "#fffef2",
  b: "#92b9e5",
  s: "#455783",
  n: "#101d44",
  c: "#35caff",
  o: "#ff7715",
  y: "#ffe270",
};

function landscape() {
  const ctx = surface(240, 140);
  let seed = 305;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const sky = ctx.createLinearGradient(0, 0, 0, 128);
  sky.addColorStop(0, "#02071e");
  sky.addColorStop(0.6, "#0b1d61");
  sky.addColorStop(1, "#487df0");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 240, 140);
  for (let i = 0; i < 155; i++) {
    const x = Math.floor(random() * 240),
      y = Math.floor(random() * 111);
    ctx.fillStyle = i % 4 ? "#829ceb" : "#ffffff";
    ctx.fillRect(x, y, 1, 1);
    if (i % 14 === 0) {
      ctx.fillStyle = "#d3e7ff";
      ctx.fillRect(x - 1, y, 3, 1);
      ctx.fillRect(x, y - 1, 1, 3);
    }
  }
  for (let x = -15; x <= 15; x++)
    for (let y = -15; y <= 15; y++) {
      if (x * x + y * y > 216) continue;
      const crater =
        Math.sin(x * 0.5 + y * 0.3) + Math.sin(y * 0.78 - x * 0.2) + random();
      ctx.fillStyle =
        x - y < -11
          ? "#ffffff"
          : x - y > 10
            ? "#83a5ed"
            : crater > 1.3
              ? "#b0cbff"
              : "#e2f0ff";
      ctx.fillRect(191 + x, 30 + y, 1, 1);
    }
  // Jagged, lit ridges over increasingly dark foothills.
  for (let layer = 0; layer < 3; layer++) {
    let jitter = 0;
    for (let x = 0; x < 240; x++) {
      jitter = jitter * 0.72 + (random() - 0.5) * 4;
      const center = Math.abs(x - 120) / 120;
      const wave =
        Math.sin(x * 0.087 + layer * 8) + 0.35 * Math.sin(x * 0.26 + layer);
      const y = Math.floor(
        113 +
          layer * 10 -
          center * (28 - 4 * layer) +
          wave * (5 + center * 8) +
          jitter,
      );
      ctx.fillStyle = ["#254bbe", "#142d86", "#070f40"][layer];
      ctx.fillRect(x, y, 1, 140 - y);
      ctx.fillStyle = ["#a6d9ff", "#497bea", "#2546ae"][layer];
      ctx.fillRect(
        x,
        y,
        1,
        Math.round(
          2 + Math.max(0, Math.cos(x * 0.087 + layer * 8)) * (7 + random() * 8),
        ),
      );
      for (let j = 0; j < 7; j++)
        ctx.fillRect(x, y + Math.floor(random() * 24), 1, 1);
    }
  }
  for (let i = 0; i < 225; i++) {
    ctx.fillStyle = ["#121b4d", "#325ed2", "#659cff", "#bacaff"][i % 4];
    ctx.fillRect(
      Math.floor(random() * 240),
      121 + Math.floor(random() * 19),
      Math.floor(random() * 14 + 1),
      1,
    );
  }
  return ctx.canvas;
}

// Draw at half resolution to match the two-pixel grid of the lander.
function drawPreview(ctx: CanvasRenderingContext2D, key: Key, time: number) {
  if (key === "game") {
    previewGame(ctx, time);
    return;
  }
  const accent = "#729dff";
  ctx.fillStyle = "#00061b99";
  ctx.fillRect(0, 0, 240, 140);
  ctx.save();
  ctx.scale(2, 2);
  ctx.translate(60, 24 + Math.round(1.5 * Math.sin(time * 4)));
  function rect(x: number, y: number, w: number, h: number, color: string) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }
  const white = "#fff8e9",
    ink = "#07163c";
  for (const [x, y] of [
    [-28, 3],
    [25, -8],
    [30, 8],
    [-22, -11],
  ]) {
    const r = Math.round(1 + Math.sin(time * 5 + x));
    rect(x - r, y, 2 * r + 1, 1, accent);
    rect(x, y - r, 1, 2 * r + 1, white);
  }
  // A laptop typing a closing tag.
  rect(-16, -12, 32, 22, accent);
  rect(-15, -13, 30, 1, white);
  rect(-14, -10, 28, 18, ink);
  rect(-20, 10, 40, 2, white);
  rect(-18, 12, 36, 1, accent);
  rect(-4, 10, 8, 1, "#4264c2");
  const steps = Math.floor(time * 6) % 12;
  for (let i = 0; i < 9; i++) {
    const dx = Math.abs(4 - i);
    rect(-10 + dx, i - 5, 2, 1, white);
    if (steps >= 1) rect(1 - Math.floor(i / 2), i - 5, 2, 1, accent);
    if (steps >= 2) rect(8 - dx, i - 5, 2, 1, white);
  }
  if (steps > 3 && steps < 9) rect(9, 4, 4, 1, "#ffad4d");
  ctx.restore();
  ctx.textAlign = "center";
  ctx.fillStyle = white;
  ctx.font = "bold 23px monospace";
  ctx.fillText("PROJECTS", 120, 110);
}

export function makeDisplay() {
  const terrain = landscape(),
    ctx = surface(240, 140);
  const draw = (time: number, key: Key | null, power = 1) => {
    ctx.drawImage(terrain, 0, 0);
    if (key) {
      drawPreview(ctx, key, time);
    } else {
      const y = Math.round(40 + Math.sin(time * 1.9) * 3);
      const flame = 16 + Math.round(4 * Math.sin(time * 32));
      const glow = ctx.createRadialGradient(120, y + 40, 1, 120, y + 40, 26);
      glow.addColorStop(0, "#ffeeae");
      glow.addColorStop(0.32, "#ff6022ca");
      glow.addColorStop(1, "#ff420000");
      ctx.fillStyle = glow;
      ctx.fillRect(90, y + 15, 60, 68);
      for (let i = 0; i < flame; i++) {
        const w = Math.round((flame - i) * 0.36 + Math.sin(i * 4 + time * 24));
        ctx.fillStyle = "#ff7414";
        ctx.fillRect(120 - w, y + 36 + i, 2 * w, 1);
        ctx.fillStyle = i < 8 ? "#fffbe9" : "#ffd53b";
        ctx.fillRect(121 - w, y + 36 + i, Math.max(0, 2 * w - 3), 1);
      }
      sprite.forEach((line, row) =>
        [...line].forEach((color, col) => {
          if (color === ".") return;
          ctx.fillStyle = colors[color];
          ctx.fillRect(95 + col * 2, y + row * 2, 2, 2);
        }),
      );
    }
    // Open the display from one horizontal scan line, in screen space.
    if (!key && power < 1) {
      const gap = Math.round(69 * (1 - power * power * (3 - 2 * power)));
      ctx.fillStyle = "#090909";
      ctx.fillRect(0, 0, 240, gap);
      ctx.fillRect(0, 140 - gap, 240, gap);
      ctx.fillStyle = "rgba(255,146,74," + (1 - power) + ")";
      ctx.fillRect(0, gap, 240, 1);
      ctx.fillRect(0, 139 - gap, 240, 1);
    }
    const glass = ctx.createLinearGradient(75, 0, 140, 140);
    glass.addColorStop(0, "#ffffff29");
    glass.addColorStop(0.45, "#ffffff0c");
    glass.addColorStop(0.46, "#ffffff00");
    ctx.fillStyle = glass;
    ctx.fillRect(0, 0, 240, 140);
  };
  draw(0, null);
  return { canvas: ctx.canvas, draw };
}
