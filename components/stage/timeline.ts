import { motionReduced, watchMotion } from "../motion";
import { halftone } from "./halftone";

export function connectTimeline(
  sections: HTMLElement[],
  range: HTMLInputElement,
  stage: HTMLElement,
  overlay: HTMLCanvasElement,
  select: (index: number) => void,
) {
  const root = document.documentElement;
  const nav = range.parentElement!;
  const labels = [...nav.querySelectorAll("a")];
  const last = sections.length - 1;
  const effect = halftone(overlay);
  const visited = new Set<number>();
  let swept = false;
  let markers: number[] = [];
  let selected = -1,
    dragging = false,
    travel = 0,
    destination = -1,
    origin = 0;
  let height = 1;
  const clamp = (at: number) => Math.min(last, Math.max(0, at));

  // Use the real label centres. They aren't evenly spaced on small screens.
  function measure() {
    height = sections[0].getBoundingClientRect().height;
    const start = range.getBoundingClientRect().left;
    markers = labels.map((link) => {
      const r = link.getBoundingClientRect();
      return r.left + r.width / 2 - start;
    });
  }
  function sync() {
    const at = clamp(window.scrollY / height);
    const i = Math.min(last - 1, Math.floor(at));
    const x = markers[i] + (markers[i + 1] - markers[i]) * (at - i);
    nav.style.setProperty("--played", x + "px");
    if (!dragging) range.value = String(at);
    stage.dataset.position = String(at);
    // A long jump is a single scene transition, even if the marker crosses
    // several labels. Native scrolling still follows each individual stop.
    const index =
      destination < 0
        ? Math.round(at)
        : Math.abs(at - origin) >= Math.abs(destination - origin) * 0.48
          ? destination
          : selected;
    if (index === selected) return;
    // Trackpad momentum can cross the midpoint repeatedly before settling.
    if (
      selected >= 0 &&
      destination < 0 &&
      !dragging &&
      Math.abs(at - selected) < 0.56
    )
      return;
    const repeat = visited.has(index);
    effect.stop();
    if (selected === 0 && !motionReduced() && !dragging && !repeat && !swept) {
      swept = true;
      effect.sweep(1);
    }
    sections[index].toggleAttribute("data-repeat", repeat);
    stage.dataset.repeat = String(repeat);
    visited.add(index);
    if (selected >= 0) sections[selected].removeAttribute("data-current");
    sections[index].setAttribute("data-current", "");
    stage.dataset.index = String(index);
    selected = index;
    select(index);
  }
  function cancel() {
    cancelAnimationFrame(travel);
    travel = 0;
    destination = -1;
    dragging = false;
    delete root.dataset.travel;
  }
  function navigate(to: number) {
    cancel();
    const index = clamp(to);
    const hash = "#" + sections[index].id;
    if (location.hash !== hash) history.pushState(null, "", hash);
    origin = window.scrollY / height;
    const delta = index - origin;
    if (motionReduced() || Math.abs(delta) < 0.002) {
      sections[index].scrollIntoView({ behavior: "instant" });
      sync();
      return;
    }
    root.dataset.travel = "";
    destination = index;
    const start = performance.now();
    const duration = Math.min(
      1050,
      (visited.has(index) ? 330 : 540) + 145 * Math.sqrt(Math.abs(delta)),
    );
    function step(now: number) {
      const t = Math.max(0, Math.min(1, (now - start) / duration));
      const fraction = 1 - (1 - t) ** 4;
      window.scrollTo(0, height * (origin + delta * fraction));
      sync();
      if (t < 1) travel = requestAnimationFrame(step);
      else cancel();
    }
    travel = requestAnimationFrame(step);
  }
  function follow(e: MouseEvent) {
    if (
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.ctrlKey ||
      e.altKey ||
      e.shiftKey
    )
      return;
    const link =
      e.target instanceof Element &&
      e.target.closest<HTMLAnchorElement>('a[href^="#"]');
    if (!link) return;
    const i = sections.findIndex((section) => link.hash === "#" + section.id);
    if (i < 0) return;
    e.preventDefault();
    navigate(i);
  }
  function scrub(e: PointerEvent) {
    if (!dragging) return;
    const x = e.clientX - range.getBoundingClientRect().left;
    const right = markers.findIndex((marker) => marker >= x);
    const at =
      right < 0
        ? last
        : right === 0
          ? 0
          : right -
            1 +
            (x - markers[right - 1]) / (markers[right] - markers[right - 1]);
    range.value = String(at);
    window.scrollTo(0, height * at);
    sync();
  }
  function begin(e: PointerEvent) {
    if (!e.isPrimary || e.button !== 0) return;
    e.preventDefault();
    cancel();
    effect.stop();
    range.focus({ preventScroll: true });
    range.setPointerCapture(e.pointerId);
    root.dataset.travel = "";
    dragging = true;
    scrub(e);
  }
  function end() {
    if (dragging) navigate(Math.round(range.valueAsNumber));
  }
  function keyboard(e: KeyboardEvent) {
    const moves: Record<string, number> = {
      ArrowRight: 1,
      ArrowUp: 1,
      ArrowLeft: -1,
      ArrowDown: -1,
      Home: -last,
      End: last,
    };
    if (!Object.hasOwn(moves, e.key)) return;
    e.preventDefault();
    navigate(selected + moves[e.key]);
  }
  function input() {
    if (!dragging) navigate(Math.round(range.valueAsNumber));
  }
  function resize() {
    cancel();
    measure();
    sync();
  }
  function interrupt() {
    if (travel) cancel();
  }
  const events = new AbortController();
  const opts = { signal: events.signal };
  range.addEventListener("pointerdown", begin, opts);
  range.addEventListener("pointermove", scrub, opts);
  range.addEventListener("lostpointercapture", end, opts);
  range.addEventListener("pointerup", end, opts);
  range.addEventListener("keydown", keyboard, opts);
  range.addEventListener("input", input, opts);
  document.addEventListener("click", follow, opts);
  for (const event of ["wheel", "pointerdown", "keydown", "popstate"])
    window.addEventListener(event, interrupt, {
      ...opts,
      passive: true,
      capture: true,
    });
  window.addEventListener("scroll", sync, { ...opts, passive: true });
  window.addEventListener("resize", resize, opts);
  const unwatch = watchMotion(() => {
    effect.stop();
    resize();
  });
  const labelSizes = new ResizeObserver(() => {
    measure();
    sync();
  });
  for (const label of labels) labelSizes.observe(label);
  measure();
  sync();
  nav.closest(".tour")?.setAttribute("data-connected", "");
  return () => {
    labelSizes.disconnect();
    events.abort();
    cancel();
    effect.stop();
    unwatch();
    sections[selected]?.removeAttribute("data-current");
    nav.closest(".tour")?.removeAttribute("data-connected");
  };
}
