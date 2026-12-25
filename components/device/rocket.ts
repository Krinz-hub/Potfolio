// Logical pixels. The handheld and its enlarged screen share the same sprites.
type Context = CanvasRenderingContext2D;
type Rock = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  hot: boolean;
  spin: number;
};
type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
};
export type Phase = "ready" | "running" | "paused" | "over";
export type Control = "left" | "right" | "fire";

const W = 360,
  H = 210,
  shipY = 181;
const clamp = (v: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(v, hi));

const hull = [
  ".......o.......",
  "......oyo......",
  "......oyo......",
  ".....owwwo.....",
  ".....wwwwb.....",
  "....wwwwwbb....",
  "....wwnnnbb....",
  "....wncccnn....",
  "..o.wncbbnn.o..",
  "..y.wwnnnbb.y..",
  ".oy.bwwwwbs.yo.",
  ".owwbwwwwbswbo.",
  "owwbbooyoobbboo",
  "owbsbwwwwbsbsso",
  "obs.sbbbbbs.sso",
  "os..ssnnnss..so",
  "o....bbbbb....o",
];

const rockArt = [
  ".....aaaab......",
  "...aawwwaaab....",
  "..awwwabbbbbb...",
  ".awwabbccbabcb..",
  ".awabccccaabccb.",
  "awabbccbaabbccb.",
  "aabbbaaabbbbbbc.",
  "abbcbbbaaabcbccc",
  ".bcbbbaaccbbcccd",
  ".abbaabccdcbbcdd",
  ".cbaabbcdcbbcdd.",
  "..cbbccbbccddd..",
  "...cccbbccddd...",
  ".....ccdddd.....",
];
const palette: Record<string, string> = {
  w: "#fffdef",
  o: "#ff5827",
  y: "#ffbe32",
  c: "#2fe7ff",
  b: "#9ac8ff",
  n: "#062053",
  s: "#4465bb",
};
const ice: Record<string, string> = {
  w: "#fbffff",
  a: "#abdfff",
  b: "#6997dc",
  c: "#405299",
  d: "#20235a",
};
const ember: Record<string, string> = {
  w: "#fffbd2",
  a: "#ffde54",
  b: "#ff8a1c",
  c: "#f33414",
  d: "#99142f",
};

function stamp(c: Context, rows: string[], colors: Record<string, string>) {
  const x0 = -Math.floor(rows[0].length / 2),
    y0 = -Math.floor(rows.length / 2);
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      if (row[x] === ".") continue;
      c.fillStyle = colors[row[x]];
      c.fillRect(x + x0, y + y0, 1, 1);
    }
  });
}

function ship(c: Context, x: number, y: number, t: number, bank = 0) {
  c.save();
  c.translate(Math.round(x), Math.round(y));
  c.rotate(bank);
  const tail = 5 + Math.round(Math.sin(t * 34) * 2);
  c.fillStyle = "#ff4b19";
  c.fillRect(-2, 9, 5, tail);
  c.fillStyle = "#ffbd36";
  c.fillRect(-1, 9, 3, tail + 2);
  c.fillStyle = "#ffffdf";
  c.fillRect(0, 9, 1, tail + 3);
  stamp(c, hull, palette);
  c.restore();
}

function asteroid(
  c: Context,
  x: number,
  y: number,
  r: number,
  hot: boolean,
  angle: number,
  t: number,
) {
  c.save();
  c.translate(Math.round(x), Math.round(y));
  if (hot) {
    for (let i = -4; i <= 4; i++) {
      const height =
        r * (2.9 - Math.abs(i) * 0.47 + Math.sin(t * 20 + i) * 0.38);
      c.fillStyle = Math.abs(i) > 2 ? "#ff2b1866" : "#ff671dbc";
      c.fillRect((i * r) / 5, -height, r / 4, height);
    }
  }
  c.rotate(angle);
  c.scale(r / 8, r / 8);
  stamp(c, rockArt, hot ? ember : ice);
  c.restore();
}

export function previewGame(c: Context, t: number) {
  c.fillStyle = "#04091e63";
  c.fillRect(0, 0, 240, 140);
  asteroid(c, 49, 15 + ((t * 29) % 105), 10, false, t, t);
  asteroid(c, 181, 5 + ((t * 37) % 123), 8, true, t, t);
  c.save();
  c.scale(2, 2);
  ship(c, 60 + Math.sin(t * 2) * 8, 24, t, 0.16 * Math.cos(t * 2));
  c.restore();
  c.fillStyle = "#ff8a27";
  c.font = "bold 22px monospace";
  c.textAlign = "center";
  c.fillText("ROCKET RUSH", 120, 110);
}

function sky() {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const c = canvas.getContext("2d")!;
  const bg = c.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "#050923");
  bg.addColorStop(0.66, "#102571");
  bg.addColorStop(1, "#2464c5");
  c.fillStyle = bg;
  c.fillRect(0, 0, W, H);
  const haze = c.createRadialGradient(70, 130, 2, 70, 130, 137);
  haze.addColorStop(0, "#7533aa55");
  haze.addColorStop(1, "#6728ab00");
  c.fillStyle = haze;
  c.fillRect(0, 0, W, H);
  // Distant moon, with its darker side towards the horizon.
  for (let x = -22; x <= 22; x++)
    for (let y = -22; y <= 22; y++) {
      if (x * x + y * y > 460) continue;
      const crater =
        Math.sin(0.63 * x) + Math.sin(0.7 * y) + Math.cos(x * 0.25 + y * 0.34);
      const shade = x - y + crater * 3;
      c.fillStyle =
        shade > 11
          ? "#274284"
          : shade > 3
            ? "#3d5eae"
            : crater > 1
              ? "#728dd4"
              : "#90baff";
      c.fillRect(x + 291, y + 57, 1, 1);
    }
  for (let x = 0; x < W; x++) {
    const edge = 198 + Math.floor(((x - 180) / 52) ** 2);
    c.fillStyle = "#76e0ff";
    c.fillRect(x, edge, 1, 2);
    c.fillStyle = "#245ace";
    c.fillRect(x, edge + 2, 1, 14);
    c.fillStyle = "#0e256c";
    c.fillRect(
      x,
      edge + 5 + Math.floor(Math.sin(x / 11) * 2 + Math.random() * 3),
      1,
      13,
    );
  }
  return canvas;
}

const heart = [
  ".rr.rr.",
  "rrrrrrr",
  "rrrrrrr",
  ".rrrrr.",
  "..rrr..",
  "...r...",
];

const record = "dk-rocket-rush-best";
export function bestScore() {
  try {
    return Number(localStorage.getItem(record)) || 0;
  } catch {
    return 0;
  }
}

export function createGame(
  canvas: HTMLCanvasElement,
  notify: (phase: Phase, score: number) => void,
) {
  const c = canvas.getContext("2d")!;
  c.imageSmoothingEnabled = false;
  const background = sky();
  const stars = Array.from({ length: 120 }, () => ({
    x: Math.floor(Math.random() * W),
    y: Math.random() * H,
    v: 5 + Math.random() * 30,
  }));
  const controls = new Set<Control>();
  const shots: { x: number; y: number }[] = [];
  const rocks: Rock[] = [];
  const particles: Particle[] = [];
  let phase: Phase = "ready",
    best = bestScore(),
    score = 0,
    lives = 3;
  let x = W / 2,
    vx = 0,
    target: number | null = null,
    elapsed = 0,
    next = 0,
    immune = 0,
    reload = 0;
  let frame = 0,
    last = 0,
    clock = 0,
    finishedAt = 0;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function clear() {
    target = null;
    controls.clear();
  }
  function setPhase(value: Phase) {
    phase = value;
    clear();
    notify(phase, score);
  }
  function start() {
    if (phase === "running") return;
    if (phase !== "paused") {
      lives = 3;
      score = elapsed = vx = immune = reload = 0;
      x = W / 2;
      next = 0.48;
      rocks.length = shots.length = particles.length = 0;
      rocks.push({
        x: W / 2,
        y: 31,
        r: 10,
        hot: false,
        vx: 0,
        vy: 33,
        spin: 0,
      });
    }
    last = performance.now();
    setPhase("running");
    if (!frame) frame = requestAnimationFrame(loop);
  }
  function pause() {
    if (phase === "running") setPhase("paused");
  }
  function award(amount: number) {
    score += amount;
    if (score > best) {
      best = score;
      try {
        localStorage.setItem(record, String(best));
      } catch {}
    }
  }
  function burst(x: number, y: number, hot: boolean) {
    for (let i = 0; i < (reduced ? 4 : 17); i++) {
      const a = Math.random() * Math.PI * 2,
        v = 13 + Math.random() * 66;
      particles.push({
        x,
        y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v,
        life: 0.16 + Math.random() * 0.32,
        color: i % 3 === 0 ? "#fff" : hot ? "#ff8a30" : "#59dcff",
      });
    }
  }
  function fire() {
    if (reload > 0) return;
    shots.push({ x, y: shipY - 10 });
    reload = 0.15;
  }
  function step(dt: number) {
    elapsed += dt;
    immune -= dt;
    reload -= dt;
    const axis = Number(controls.has("right")) - Number(controls.has("left"));
    const desired =
      target === null ? axis * 185 : clamp((target - x) * 16, -275, 275);
    vx += (desired - vx) * (1 - Math.exp(-dt * 22));
    x = clamp(x + vx * dt, 10, W - 10);
    if (controls.has("fire")) fire();
    for (let i = shots.length - 1; i >= 0; i--) {
      shots[i].y -= 278 * dt;
      if (shots[i].y < 16) shots.splice(i, 1);
    }
    next -= dt;
    if (next <= 0) {
      const level = Math.min(1, elapsed / 75);
      const hot = elapsed > 2.4 && Math.random() < 0.28;
      const r = hot ? 8 : 8 + Math.random() * 5;
      const aim = Math.random() < 0.38;
      const sx = aim ? clamp(x, r, W - r) : r + Math.random() * (W - 2 * r);
      rocks.push({
        x: sx,
        y: -r,
        r,
        hot,
        vx: aim ? 0 : Math.random() * 30 - 15,
        vy: 42 + level * 60 + Math.random() * 17 + (hot ? 16 : 0),
        spin: Math.random() * 6,
      });
      next = (0.69 - level * 0.43) * (0.83 + Math.random() * 0.35);
    }
    for (let i = rocks.length - 1; i >= 0; i--) {
      const a = rocks[i];
      a.y += a.vy * dt;
      a.x += a.vx * dt;
      a.spin += dt;
      if (a.x < a.r || a.x > W - a.r) a.vx *= -1;
      const hit = shots.findIndex(
        (b) => Math.hypot(b.x - a.x, b.y - a.y) < a.r + 2,
      );
      if (hit !== -1) {
        shots.splice(hit, 1);
        if (!a.hot) {
          burst(a.x, a.y, false);
          rocks.splice(i, 1);
          award(10);
          continue;
        }
      }
      if (immune <= 0 && Math.hypot(a.x - x, a.y - shipY) < a.r + 5) {
        burst(x, shipY, true);
        rocks.splice(i, 1);
        immune = 1.45;
        if (--lives === 0) {
          finishedAt = performance.now();
          setPhase("over");
          return;
        }
      } else if (a.y > H + a.r) {
        rocks.splice(i, 1);
        award(a.hot ? 5 : 1);
      }
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }
  }

  function label(text: string, y: number, size: number, color = "#fff") {
    c.font = "bold " + size + "px monospace";
    c.textAlign = "center";
    c.fillStyle = "#070b2c";
    c.fillText(text, 180, y + 2);
    c.fillStyle = color;
    c.fillText(text, 180, y);
  }
  function paint() {
    c.drawImage(background, 0, 0);
    for (const star of stars) {
      const sy = Math.floor((star.y + clock * star.v) % H);
      c.fillStyle = star.v > 25 ? "#e4f4ff" : "#8ca2e5";
      c.fillRect(star.x, sy, 1, star.v > 31 ? 2 : 1);
    }
    if (phase === "ready") {
      asteroid(c, 52, 72, 16, false, clock * 0.6, clock);
      asteroid(c, 303, 117, 11, true, clock, clock);
      c.save();
      c.scale(2, 2);
      ship(c, 90, 27 + Math.sin(clock * 2), clock);
      c.restore();
      label("ROCKET RUSH", 113, 29, "#ffad33");
      label("Shoot rocks. Dodge fireballs.", 137, 12);
      label("Move or fire to launch", 167, 11, "#85eaff");
    }
    for (const a of rocks) asteroid(c, a.x, a.y, a.r, a.hot, a.spin, clock);
    for (const b of shots) {
      c.fillStyle = "#24dcff";
      c.fillRect(Math.round(b.x) - 1, b.y, 3, 9);
      c.fillStyle = "#fff";
      c.fillRect(Math.round(b.x), b.y, 1, 7);
    }
    for (const p of particles) {
      c.fillStyle = p.color;
      c.fillRect(Math.round(p.x), Math.round(p.y), 2, 2);
    }
    if (phase === "running" || phase === "paused") {
      if (immune > 0) {
        c.strokeStyle = "#90fcff";
        c.beginPath();
        c.arc(x, shipY, 13, 0, Math.PI * 2);
        c.stroke();
      }
      ship(c, x, shipY, clock, vx / 1100);
    }
    if (phase === "paused" || phase === "over") {
      c.fillStyle = "#040929bd";
      c.fillRect(0, 0, W, H);
      label(phase === "paused" ? "PAUSED" : "GAME OVER", 93, 28, "#ffad33");
      label("Score " + score + "   Best " + best, 119, 13);
      label(
        phase === "paused" ? "Tap or press P to resume" : "Fire to try again",
        147,
        12,
        "#85eaff",
      );
    }
    c.fillStyle = "#04091ede";
    c.fillRect(0, 0, W, 20);
    c.font = "bold 11px monospace";
    c.textAlign = "left";
    c.fillStyle = "#fff";
    c.fillText("SCORE " + String(score).padStart(5, "0"), 10, 14);
    c.fillStyle = "#ffbb42";
    c.textAlign = "right";
    c.fillText("BEST " + String(best).padStart(5, "0"), 350, 14);
    for (let i = 0; i < 3; i++) {
      c.save();
      c.translate(166 + i * 14, 10);
      stamp(c, heart, { r: i < lives ? "#ff6047" : "#495273" });
      c.restore();
    }
  }
  function loop(now: number) {
    let dt = clamp((now - last) / 1000, 0, 0.075);
    last = now;
    if (phase === "running" || phase === "ready") {
      if (!reduced) clock += dt;
      // Substep to keep shot and asteroid collisions reliable at low frame rates.
      while (dt > 0 && phase === "running") {
        const slice = Math.min(dt, 1 / 120);
        step(slice);
        dt -= slice;
      }
    }
    paint();
    frame =
      phase === "running" || (phase === "ready" && !reduced)
        ? requestAnimationFrame(loop)
        : 0;
  }
  frame = requestAnimationFrame(loop);
  return {
    pause,
    toggle() {
      if (phase === "paused") start();
      else pause();
    },
    press(key: Control) {
      if (
        phase === "paused" ||
        (phase === "over" &&
          (key !== "fire" || performance.now() - finishedAt < 400))
      )
        return;
      start();
      controls.add(key);
      if (key === "fire") fire();
      // A quick tap should still move the ship between animation frames.
      else vx = key === "left" ? -155 : 155;
    },
    release(key: Control) {
      controls.delete(key);
    },
    steer(position: number | null) {
      target = position === null ? null : position * W;
    },
    dispose() {
      cancelAnimationFrame(frame);
      clear();
    },
  };
}
