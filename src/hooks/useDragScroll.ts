import { useEffect, useRef, useState, type RefObject } from 'react';

/** Movement (px) after which a press counts as a drag, not a click. */
const DRAG_THRESHOLD = 6;

/**
 * Click-and-drag horizontal scrolling for a scroll container (mouse / pen).
 * Touch keeps the browser's native swipe scrolling.
 * A drag swallows the click that follows it, so dragging across thumbnails
 * does not also select one.
 */
export function useDragScroll<T extends HTMLElement>(): { ref: RefObject<T>; dragging: boolean } {
  const ref = useRef<T>(null);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    let startX = 0;
    let startScroll = 0;
    let pointerId: number | null = null;
    let moved = false;

    const onDown = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || e.button !== 0) return;
      pointerId = e.pointerId;
      startX = e.clientX;
      startScroll = el.scrollLeft;
      moved = false;
    };

    const onMove = (e: PointerEvent) => {
      if (pointerId !== e.pointerId) return;
      const dx = e.clientX - startX;
      if (!moved && Math.abs(dx) < DRAG_THRESHOLD) return;
      if (!moved) {
        moved = true;
        setDragging(true);
        el.setPointerCapture(e.pointerId);
      }
      el.scrollLeft = startScroll - dx;
    };

    const onUp = (e: PointerEvent) => {
      if (pointerId !== e.pointerId) return;
      pointerId = null;
      if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
      if (moved) {
        setDragging(false);
        // Swallow the click generated at the end of the drag.
        const block = (ev: MouseEvent) => {
          ev.stopPropagation();
          ev.preventDefault();
        };
        el.addEventListener('click', block, { capture: true, once: true });
        setTimeout(() => el.removeEventListener('click', block, { capture: true }), 0);
      }
    };

    // Native image drag would hijack the gesture.
    const onDragStart = (e: DragEvent) => e.preventDefault();

    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', onUp);
    el.addEventListener('dragstart', onDragStart);
    return () => {
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerup', onUp);
      el.removeEventListener('pointercancel', onUp);
      el.removeEventListener('dragstart', onDragStart);
    };
  }, []);

  return { ref, dragging };
}
