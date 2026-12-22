import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { createPortal } from 'react-dom';

/** Opens a dialog with a circle that grows from the button. Skipped for reduced motion. */
export function useFlood() {
  const [open, setOpen] = useState(false);
  const [flood, setFlood] = useState<{ x: number; y: number; reach: number } | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const show = (event: MouseEvent<HTMLButtonElement>) => {
    if (flood) return;
    clearTimers();
    if (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      document.documentElement.dataset.readingSimple === 'true'
    ) {
      setOpen(true);
      return;
    }
    const box = event.currentTarget.getBoundingClientRect();
    setFlood({
      x: box.left + box.width / 2,
      y: box.top + box.height / 2,
      reach: Math.hypot(window.innerWidth, window.innerHeight) / 20,
    });
    timers.current = [setTimeout(() => setOpen(true), 430), setTimeout(() => setFlood(null), 680)];
  };
  const close = () => {
    clearTimers();
    setOpen(false);
    setFlood(null);
  };
  const circle =
    flood &&
    createPortal(
      <div
        className="cell-flood info-cell-flood"
        aria-hidden="true"
        style={{ left: flood.x, top: flood.y, ['--reach' as string]: String(flood.reach) }}
      />,
      document.body,
    );
  return { open, show, close, circle };
}
