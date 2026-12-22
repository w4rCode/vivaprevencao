import { useEffect, useState } from 'react';

const PREFIX = 'viva:';

/** Guarda os dados até a aba ser fechada. */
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
      // Sem espaço para salvar: segue só na memória.
    }
  }, [key, value]);
  return [value, setValue] as const;
}

/** Passa os dados salvos para o novo nome ou apaga. */
export function moveSaved(from: string, to?: string) {
  if (from === to) return;
  try {
    for (const key of Object.keys(sessionStorage)) {
      if (!key.startsWith(PREFIX) || !key.endsWith(`:${from}`)) continue;
      if (to) sessionStorage.setItem(key.slice(0, -from.length) + to, sessionStorage.getItem(key)!);
      sessionStorage.removeItem(key);
    }
  } catch {
    // Nada para mover.
  }
}
