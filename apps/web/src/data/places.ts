// Lista do Ministério da Saúde: hospitais habilitados em oncologia no SUS (planilha atualizada em 24/07/2026).
export const hospitalsSource = {
  page: 'https://www.gov.br/saude/pt-br/composicao/saes/cgcan/hospitais-habilitados',
  sheet:
    'https://www.gov.br/saude/pt-br/composicao/saes/cgcan/arquivos/estabelecimentos-habilitados-em-oncologia',
  updated: '24/07/2026',
};

export const states: [string, string][] = [
  ['AC', 'Acre'],
  ['AL', 'Alagoas'],
  ['AP', 'Amapá'],
  ['AM', 'Amazonas'],
  ['BA', 'Bahia'],
  ['CE', 'Ceará'],
  ['DF', 'Distrito Federal'],
  ['ES', 'Espírito Santo'],
  ['GO', 'Goiás'],
  ['MA', 'Maranhão'],
  ['MT', 'Mato Grosso'],
  ['MS', 'Mato Grosso do Sul'],
  ['MG', 'Minas Gerais'],
  ['PA', 'Pará'],
  ['PB', 'Paraíba'],
  ['PR', 'Paraná'],
  ['PE', 'Pernambuco'],
  ['PI', 'Piauí'],
  ['RJ', 'Rio de Janeiro'],
  ['RN', 'Rio Grande do Norte'],
  ['RS', 'Rio Grande do Sul'],
  ['RO', 'Rondônia'],
  ['RR', 'Roraima'],
  ['SC', 'Santa Catarina'],
  ['SP', 'São Paulo'],
  ['SE', 'Sergipe'],
  ['TO', 'Tocantins'],
];

export type HospitalRow = string[];
export type HospitalList = Record<string, HospitalRow[]>;
export interface Hospital {
  city: string;
  name: string;
  cnes: string;
  kind: string;
  label: string;
  tags: string[];
}

export function describeKind(kind: string) {
  const k = kind.toLowerCase();
  const label = k.startsWith('cacon')
    ? 'Trata todos os tipos de câncer'
    : k.includes('exclusiva de oncologia pedi')
      ? 'Câncer infantil'
      : k.includes('exclusiva de hematologia')
        ? 'Câncer do sangue'
        : k.startsWith('unacon')
          ? 'Trata os cânceres mais comuns'
          : k.includes('cirurgia')
            ? 'Cirurgia de câncer'
            : 'Radioterapia';
  const tags = [
    k.includes('radioterapia') && label !== 'Radioterapia' && 'radioterapia',
    k.includes('hematologia') && label !== 'Câncer do sangue' && 'câncer do sangue',
    k.includes('pedi') && label !== 'Câncer infantil' && 'crianças',
  ].filter((tag): tag is string => !!tag);
  return { label, tags };
}

export const fold = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

export function hospitalsIn(list: HospitalList, uf: string, city: string) {
  const all: Hospital[] = (list[uf] ?? []).map(([c, name, cnes, kind]) => ({
    city: c,
    name,
    cnes,
    kind,
    ...describeKind(kind),
  }));
  const here = all.filter((h) => city && fold(h.city) === fold(city));
  const rest = all
    .filter((h) => !here.includes(h))
    .sort((a, b) => a.city.localeCompare(b.city, 'pt-BR'));
  return {
    here,
    rest,
    cities: [...new Set(all.map((h) => h.city))].sort((a, b) => a.localeCompare(b, 'pt-BR')),
  };
}

export const mapsLink = (query: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

export type CityRow = [name: string, lat: number, lon: number];
export type CityList = Record<string, CityRow[]>;

export function searchCities(
  list: CityList,
  query: string,
  limit = 7,
  weight: (city: string, uf: string) => number = () => 0,
) {
  const q = fold(query.trim()).replace(/\s*[,-]\s*([a-z]{2})$/, '');
  const uf = fold(query.trim())
    .match(/[,-]\s*([a-z]{2})$/)?.[1]
    ?.toUpperCase();
  if (!q && !uf) return [];
  const short = q.length < 2;
  const found: { city: string; uf: string; rank: number; weight: number }[] = [];
  for (const [state, cities] of Object.entries(list)) {
    if (uf && state !== uf) continue;
    for (const [city] of cities) {
      const name = fold(city);
      const rank = !q
        ? 1
        : short
          ? name.startsWith(q)
            ? 1
            : -1
          : name === q
            ? 0
            : name.startsWith(q)
              ? 1
              : name.includes(` ${q}`)
                ? 2
                : name.includes(q)
                  ? 3
                  : -1;
      if (rank >= 0) found.push({ city, uf: state, rank, weight: weight(city, state) });
    }
  }
  return found
    .sort(
      (a, b) =>
        a.rank - b.rank ||
        b.weight - a.weight ||
        a.city.length - b.city.length ||
        a.city.localeCompare(b.city, 'pt-BR'),
    )
    .slice(0, limit)
    .map(({ city, uf: state }) => ({ city, uf: state }));
}

export const defaultPlace = { city: 'Belo Horizonte', uf: 'MG' };

export function cityPoint(list: CityList, uf: string, city: string) {
  const row = list[uf]?.find(([name]) => fold(name) === fold(city));
  return row ? { lat: row[1], lon: row[2] } : null;
}

function distanceKm(a: { lat: number; lon: number }, b: { lat: number; lon: number }) {
  const rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad;
  const dLon = (b.lon - a.lon) * rad;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

export interface NearHospital extends Hospital {
  uf: string;
  km: number;
}

export function nearestHospitals(
  hospitals: HospitalList,
  cities: CityList,
  place: { city: string; uf: string },
  limit = 8,
): NearHospital[] {
  const from = cityPoint(cities, place.uf, place.city);
  if (!from) return [];
  const all: NearHospital[] = [];
  for (const [uf, rows] of Object.entries(hospitals))
    for (const [city, name, cnes, kind] of rows) {
      const to = cityPoint(cities, uf, city);
      if (!to) continue;
      all.push({ city, name, cnes, kind, uf, km: distanceKm(from, to), ...describeKind(kind) });
    }
  return all.sort((a, b) => a.km - b.km || a.name.localeCompare(b.name, 'pt-BR')).slice(0, limit);
}

export const mapsEmbed = (query: string) =>
  `https://www.google.com/maps?q=${encodeURIComponent(query)}&z=14&output=embed`;
export const mapsRoute = (from: string, to: string) =>
  `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(from)}&destination=${encodeURIComponent(to)}`;
