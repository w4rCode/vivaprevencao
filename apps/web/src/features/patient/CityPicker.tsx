import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { MapPin, Search, X } from 'lucide-react';
import { fold, searchCities, states, type CityList, type HospitalList } from '../../data/places';
import { loadCareData } from './CareFinder';

export interface Place {
  city: string;
  uf: string;
}

function Highlight({ text, query }: { text: string; query: string }) {
  const at = fold(text).indexOf(fold(query.trim()));
  if (!query.trim() || at < 0) return <>{text}</>;
  const end = at + query.trim().length;
  return (
    <>
      {text.slice(0, at)}
      <mark>{text.slice(at, end)}</mark>
      {text.slice(end)}
    </>
  );
}

export default function CityPicker({
  value,
  hospitals,
  onChange,
  hideLabel = false,
}: {
  value: Place | null;
  hospitals: HospitalList | null;
  onChange: (place: Place | null) => void;
  hideLabel?: boolean;
}) {
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  const [cities, setCities] = useState<CityList | null>(null);
  const [query, setQuery] = useState(value ? `${value.city}, ${value.uf}` : '');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [scope, setScope] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const scopeName = scope ? states.find(([code]) => code === scope)?.[1] : null;

  const load = () => {
    if (!cities) loadCareData().then(([, list]) => setCities(list));
  };

  const shown = useRef(value);
  useEffect(() => {
    const before = shown.current;
    shown.current = value;
    if (value) setQuery(`${value.city}, ${value.uf}`);
    else if (before) setQuery((text) => (text === `${before.city}, ${before.uf}` ? '' : text));
  }, [value]);

  useEffect(() => {
    const close = (event: PointerEvent) => {
      if (!box.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, []);

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const [uf, rows] of Object.entries(hospitals ?? {}))
      for (const [city] of rows)
        map.set(`${uf}|${fold(city)}`, (map.get(`${uf}|${fold(city)}`) ?? 0) + 1);
    return map;
  }, [hospitals]);

  const typed = value && query === `${value.city}, ${value.uf}` ? '' : query;
  const q = fold(typed.trim());
  const stateMatches =
    !scope && q
      ? states
          .map(([code, name]) => {
            const n = fold(name);
            const rank = fold(code) === q ? 0 : n.startsWith(q) ? 1 : n.includes(` ${q}`) ? 2 : -1;
            return { code, name, rank };
          })
          .filter((item) => item.rank >= 0)
          .sort((a, b) => a.rank - b.rank)
          .slice(0, 5)
          .map(({ code, name }) => [code, name] as const)
      : [];
  const cityMatches =
    cities && (q || scope)
      ? searchCities(
          cities,
          scope ? `${typed.trim()}, ${scope}` : typed,
          7,
          (city, uf) => counts.get(`${uf}|${fold(city)}`) ?? 0,
        )
      : [];
  type Item = { kind: 'state'; uf: string; name: string } | ({ kind: 'city' } & Place);
  const items: Item[] = [
    ...stateMatches.map(([uf, name]) => ({ kind: 'state' as const, uf, name })),
    ...cityMatches.map((place) => ({ kind: 'city' as const, ...place })),
  ];
  const matches = items;
  const showList = open && (q.length >= 1 || scope !== null);

  const choose = (item: Item) => {
    if (item.kind === 'state') {
      setScope(item.uf);
      setQuery('');
      setActive(0);
      input.current?.focus();
      return;
    }
    setScope(null);
    onChange({ city: item.city, uf: item.uf });
    setOpen(false);
  };

  return (
    <div className="city-picker" ref={box}>
      <label htmlFor={`${id}-input`} className={hideLabel ? 'sr-only' : undefined}>
        Em que cidade você mora?
      </label>
      <div className={`city-field ${scope ? 'scoped' : ''}`}>
        <Search size={20} aria-hidden="true" />
        {scopeName && (
          <button
            type="button"
            className="city-scope"
            aria-label={`Buscar em todos os estados, sair de ${scopeName}`}
            onClick={() => {
              setScope(null);
              input.current?.focus();
            }}
          >
            {scopeName} <X size={14} />
          </button>
        )}
        <input
          ref={input}
          style={
            scopeName ? { paddingLeft: `calc(70px + ${scopeName.length * 0.6}em)` } : undefined
          }
          id={`${id}-input`}
          role="combobox"
          aria-expanded={showList}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-activedescendant={showList && matches[active] ? `${id}-${active}` : undefined}
          autoComplete="off"
          placeholder={scopeName ? 'Cidade' : 'Digite sua cidade ou estado'}
          value={query}
          onFocus={() => {
            load();
            setOpen(true);
          }}
          onChange={(e) => {
            load();
            setQuery(e.target.value);
            setActive(0);
            setOpen(true);
            if (value) onChange(null);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Backspace' && !query && scope) setScope(null);
            if (!showList || !matches.length) return;
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              setActive((active + 1) % matches.length);
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              setActive((active - 1 + matches.length) % matches.length);
            } else if (e.key === 'Enter') {
              e.preventDefault();
              choose(matches[active]);
            } else if (e.key === 'Escape') {
              setOpen(false);
            }
          }}
        />
        {query && (
          <button
            type="button"
            className="city-clear"
            aria-label="Apagar cidade"
            onClick={() => {
              setQuery('');
              setScope(null);
              onChange(null);
            }}
          >
            <X size={18} />
          </button>
        )}
      </div>
      {showList && (
        <div className="city-list" id={`${id}-list`} role="listbox" aria-label="Estados e cidades">
          {stateMatches.length > 0 && (
            <p className="city-list-title" aria-hidden="true">
              Estados
            </p>
          )}
          {items.map((item, i) =>
            item.kind === 'state' ? (
              <div
                key={'uf' + item.uf}
                id={`${id}-${i}`}
                role="option"
                aria-selected={i === active}
                className="city-option state"
                onPointerEnter={() => setActive(i)}
                onPointerDown={(e) => e.preventDefault()}
                onClick={() => choose(item)}
              >
                <span className="city-pin uf" aria-hidden="true">
                  {item.uf}
                </span>
                <span className="city-name">
                  <span>
                    <strong>
                      <Highlight text={item.name} query={typed} />
                    </strong>
                  </span>
                  <small>Ver as cidades deste estado</small>
                </span>
              </div>
            ) : null,
          )}
          <p className="city-list-title" aria-hidden="true">
            {scopeName ? `Cidades em ${scopeName}` : 'Cidades'}
          </p>
          {!cities && <p className="city-empty">Carregando cidades…</p>}
          {cities && !cityMatches.length && (
            <p className="city-empty">Nenhuma cidade com esse nome. Confira a escrita.</p>
          )}
          {items.map((place, i) => {
            if (place.kind !== 'city') return null;
            const total = counts.get(`${place.uf}|${fold(place.city)}`) ?? 0;
            return (
              <div
                key={place.uf + place.city}
                id={`${id}-${i}`}
                role="option"
                aria-selected={i === active}
                className="city-option"
                onPointerEnter={() => setActive(i)}
                onPointerDown={(e) => e.preventDefault()}
                onClick={() => choose(place)}
              >
                <span className="city-pin" aria-hidden="true">
                  <MapPin size={18} />
                </span>
                <span className="city-name">
                  <span>
                    <strong>
                      <Highlight text={place.city} query={typed} />
                    </strong>{' '}
                    {place.uf}
                  </span>
                  <small>
                    {total
                      ? `${total} ${total === 1 ? 'hospital de câncer' : 'hospitais de câncer'}`
                      : 'Mostramos os hospitais do estado'}
                  </small>
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
