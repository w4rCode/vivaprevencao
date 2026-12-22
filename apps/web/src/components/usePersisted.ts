import { useEffect, useState } from 'react';

const PREFIX = 'viva:';

/** useState that survives changing pages and reloading. The browser erases it when the tab closes. */
export function usePersisted<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const saved = sessionStorage.getItem(PREFIX + key);
      return saved === null ? initial : (JSON.parse(saved) as T);
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      sessionStorage.setItem(PREFIX + key, JSON.stringify(value));
    } catch {
      // Storage blocked or full: the data still works while the page is open.
    }
  }, [key, value]);
  return [value, setValue] as const;
}

/** Moves what one person saved to their new name, or erases it when there is no new name. */
export function moveSaved(from: string, to?: string) {
  if (from === to) return;
  try {
    for (const key of Object.keys(sessionStorage)) {
      if (!key.startsWith(PREFIX) || !key.endsWith(`:${from}`)) continue;
      if (to) sessionStorage.setItem(key.slice(0, -from.length) + to, sessionStorage.getItem(key)!);
      sessionStorage.removeItem(key);
    }
  } catch {
    // Nothing was saved.
  }
}
