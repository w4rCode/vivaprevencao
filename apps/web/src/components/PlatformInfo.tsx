import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { createPortal } from 'react-dom';
import { Info } from 'lucide-react';
import Dialog from './Dialog';
import AboutPlatform from './AboutPlatform';

export default function PlatformInfo() {
  const [open, setOpen] = useState(false);
  const [flood, setFlood] = useState<{ x: number; y: number; reach: number } | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const show = (event: MouseEvent<HTMLButtonElement>) => {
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
  return (
    <>
      <button
        className="platform-info-launcher"
        aria-label="Sobre a plataforma VivaPrevenção"
        title="Sobre a plataforma"
        aria-haspopup="dialog"
        aria-expanded={open}
        disabled={!!flood}
        onClick={show}
      >
        <Info size={25} aria-hidden="true" />
      </button>
      {flood &&
        createPortal(
          <div
            className="cell-flood info-cell-flood"
            aria-hidden="true"
            style={{ left: flood.x, top: flood.y, ['--reach' as string]: String(flood.reach) }}
          />,
          document.body,
        )}
      {open && (
        <Dialog title="Sobre o VivaPrevenção" onClose={close} wide className="platform-info-dialog">
          <AboutPlatform audience="overview" />
          <button className="button primary about-return" onClick={close}>
            Voltar à plataforma
          </button>
        </Dialog>
      )}
    </>
  );
}
