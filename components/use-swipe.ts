import { useRef, type PointerEvent } from "react";

export function useSwipe(shift: (step: number) => void) {
  const drag = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);
  const swipe = {
    onPointerDown(e: PointerEvent) {
      swiped.current = false;
      if (e.isPrimary && e.button === 0) {
        drag.current = { x: e.clientX, y: e.clientY };
        (e.target as Element).setPointerCapture(e.pointerId);
      }
    },
    onPointerCancel() {
      drag.current = null;
    },
    onPointerUp(e: PointerEvent) {
      if (!drag.current || !e.isPrimary) return;
      const dx = e.clientX - drag.current.x,
        dy = e.clientY - drag.current.y;
      drag.current = null;
      if (Math.abs(dx) > Math.max(28, Math.abs(dy))) {
        swiped.current = true;
        shift(dx < 0 ? 1 : -1);
      }
    },
  };

  return { swipe, swiped };
}
