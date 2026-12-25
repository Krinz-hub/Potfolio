import * as T from "three";

// Sample the console in the same 8 × 6 frame as the WebGL stage.
// Keep the real DOM links and buttons in place for keyboard and touch input.
export function mediaMask() {
  const canvas = document.createElement("canvas");
  canvas.width = 640;
  canvas.height = 480;
  const ctx = canvas.getContext("2d")!;
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.generateMipmaps = false;
  texture.minFilter = T.LinearFilter;
  let active: HTMLElement | null = null;
  let center = 0,
    halfHeight = 0;

  function clear() {
    if (!active) return;
    active.style.removeProperty("mask-image");
    active = null;
  }
  function sample(el: HTMLElement, unit: number, viewY: number) {
    const rect = el.getBoundingClientRect();
    center = rect.top + rect.height / 2 - viewY;
    halfHeight = rect.height / 2;
    ctx.clearRect(0, 0, 640, 480);
    ctx.save();
    ctx.translate(320, 240);
    ctx.scale(80 / unit, 80 / unit);
    ctx.translate(
      -rect.left - rect.width / 2,
      center - rect.top - rect.height / 2,
    );
    const poster = el.querySelector<HTMLImageElement>(".poster");
    if (poster?.naturalWidth) {
      ctx.drawImage(poster, rect.left, rect.top, rect.width, rect.height);
    }
    ctx.restore();
    texture.needsUpdate = true;
  }
  function update(
    el: HTMLElement | null,
    amount: number,
    unit: number,
    viewY: number,
  ) {
    if (active !== el) clear();
    if (!el) return;
    if (!active) {
      active = el;
      sample(el, unit, viewY);
    }
    // Match the vertical front in particles.ts.
    const line =
      2 * halfHeight - center + ((amount - 0.095 - 0.315) * 6 * unit) / 0.63;
    const blur = unit * 0.82;
    el.style.maskImage =
      "linear-gradient(transparent " +
      (line - blur) +
      "px, black " +
      (line + blur) +
      "px)";
  }
  return {
    texture,
    clear,
    update,
    dispose() {
      clear();
      texture.dispose();
    },
  };
}
