// A single diagonal wave of dots inverts the scene as it passes. Keep both
// sides transparent so scrolling never forces a light/dark theme change.
export function halftone(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  let frame = 0;
  function stop() {
    cancelAnimationFrame(frame);
    canvas.hidden = true;
  }
  function sweep(direction: number) {
    if (!ctx) return;
    stop();
    const w = innerWidth,
      h = innerHeight;
    const step = w < 640 ? 16 : 24;
    const ratio = Math.min(devicePixelRatio, 1.5);
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    canvas.hidden = false;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.fillStyle = "white";
    const start = performance.now();
    function draw(now: number) {
      const t = Math.max(0, (now - start) / 840);
      if (t >= 1) {
        stop();
        return;
      }
      const front = 1.37 - t * 1.74;
      ctx!.clearRect(0, 0, w, h);
      ctx!.beginPath();
      for (let y = step / 2; y < h + step / 2; y += step) {
        const bend = 0.13 * (y / h - 0.5) + 0.035 * Math.sin((y / h) * Math.PI);
        for (let x = step / 2; x < w + step / 2; x += step) {
          const d = (direction > 0 ? x / w : 1 - x / w) + bend - front;
          if (Math.abs(d) > 0.29) continue;
          const r = step * 0.49 * Math.pow(1 - Math.abs(d) / 0.29, 2.2);
          if (r < 0.38) continue;
          ctx!.moveTo(x + r, y);
          ctx!.arc(x, y, r, 0, Math.PI * 2);
        }
      }
      ctx!.fill();
      frame = requestAnimationFrame(draw);
    }
    frame = requestAnimationFrame(draw);
  }
  return { sweep, stop };
}
