import { useEffect, useState } from 'react';

const query = '(max-width: 980px)';

/** Side navigation shared by the patient and team areas: fixed on wide screens, a drawer on small ones. */
export function useSideMenu() {
  const [open, setOpen] = useState(false);
  const [small, setSmall] = useState(
    () => typeof window !== 'undefined' && window.matchMedia(query).matches,
  );
  useEffect(() => {
    const media = window.matchMedia(query);
    const update = () => {
      setSmall(media.matches);
      if (!media.matches) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    media.addEventListener('change', update);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      media.removeEventListener('change', update);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);
  return { open, setOpen, hidden: small && !open };
}
