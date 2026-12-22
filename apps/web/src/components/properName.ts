const small = new Set(['da', 'de', 'do', 'das', 'dos', 'e']);

/** "ana maria da silva" becomes "Ana Maria da Silva", however it was typed. */
export const properName = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .map((part, index) =>
      index > 0 && small.has(part.toLowerCase())
        ? part.toLowerCase()
        : part.charAt(0).toLocaleUpperCase('pt-BR') + part.slice(1),
    )
    .join(' ');
