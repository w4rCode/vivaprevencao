const small = new Set(['da', 'de', 'do', 'das', 'dos', 'e']);

/** Coloca a primeira letra dos nomes em maiúscula. */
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
