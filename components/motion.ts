// The site setting can reduce motion, never override a system request to do so.
export function motionReduced() {
  return (
    document.documentElement.dataset.motion === "off" ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export function watchMotion(update: () => void) {
  const media = matchMedia("(prefers-reduced-motion: reduce)");
  media.addEventListener("change", update);
  document.addEventListener("dk-motion", update);
  return () => {
    media.removeEventListener("change", update);
    document.removeEventListener("dk-motion", update);
  };
}
