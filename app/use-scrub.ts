import { type PointerEvent, useRef } from "react";

type PlotEvent = PointerEvent<HTMLDivElement>;

export function useScrub(pick: (event: PlotEvent) => void) {
  const gesture = useRef<{ id: number; x: number; y: number; dragging: boolean } | null>(null);

  function clear(e: PlotEvent) {
    if (gesture.current?.id !== e.pointerId) return;
    gesture.current = null;
    e.currentTarget.removeAttribute("data-scrubbing");
  }

  function update(e: PlotEvent) {
    const start = gesture.current;
    if (!start || start.id !== e.pointerId) return;
    if (!start.dragging) {
      const dx = Math.abs(e.clientX - start.x);
      const dy = Math.abs(e.clientY - start.y);
      if (Math.max(dx, dy) < 6) {
        if (e.type === "pointerup") pick(e);
        return;
      }
      if (dy >= dx) return clear(e);
      start.dragging = true;
    }
    if (!e.currentTarget.hasAttribute("data-scrubbing")) {
      e.currentTarget.setAttribute("data-scrubbing", "");
    }
    pick(e);
  }

  return {
    onPointerDown(e: PlotEvent) {
      if (!e.isPrimary || e.button !== 0) return;
      const dragging = e.pointerType !== "touch";
      gesture.current = { id: e.pointerId, x: e.clientX, y: e.clientY, dragging };
      if (dragging) {
        e.currentTarget.setPointerCapture(e.pointerId);
        update(e);
      }
    },
    onPointerMove: update,
    onPointerUp(e: PlotEvent) {
      update(e);
      clear(e);
    },
    onPointerCancel: clear,
    onLostPointerCapture: clear,
  };
}
