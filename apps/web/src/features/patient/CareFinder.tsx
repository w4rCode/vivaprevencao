import { useEffect, useState } from 'react';
import { Building2, ExternalLink, MapPin, Navigation } from 'lucide-react';
import {
  hospitalsSource,
  mapsEmbed,
  mapsLink,
  mapsRoute,
  nearestHospitals,
  states,
  type CityList,
  type HospitalList,
  type NearHospital,
} from '../../data/places';
import CityPicker, { type Place } from './CityPicker';

let cache: Promise<[HospitalList, CityList]> | null = null;
export function loadCareData() {
  cache ??= Promise.all([
    import('../../data/hospitais.json').then((data) => data.default as HospitalList),
    import('../../data/cidades.json').then((data) => data.default as unknown as CityList),
  ]);
  return cache;
}

export function useCareData() {
  const [data, setData] = useState<[HospitalList, CityList] | null>(null);
  useEffect(() => {
    let alive = true;
    loadCareData().then((loaded) => alive && setData(loaded));
    return () => {
      alive = false;
    };
  }, []);
  return data;
}

const distance = (km: number) =>
  km < 15 ? 'Na sua cidade' : `A ${Math.round(km).toLocaleString('pt-BR')} km`;

export default function CareFinder({
  place,
  onPlace,
  unit,
  limit = 6,
}: {
  place: Place | null;
  onPlace: (place: Place | null) => void;
  unit?: string;
  limit?: number;
}) {
  const data = useCareData();
  const [chosen, setChosen] = useState<string | null>(null);
  const near = data && place ? nearestHospitals(data[0], data[1], place, limit) : [];
  const selected = near.find((h) => h.cnes + h.name === chosen) ?? near[0];
  const stateName = place && states.find(([code]) => code === place.uf)?.[1];
  const here = place ? `${place.city} - ${place.uf}` : '';

  if (!place)
    return (
      <div className="care-finder ask">
        <p>Diga em que cidade você está para mostrarmos onde buscar atendimento.</p>
        <CityPicker value={null} hospitals={data?.[0] ?? null} onChange={onPlace} />
      </div>
    );

  return (
    <div className="care-finder">
      <div className="care-first">
        <span className="care-step">1</span>
        <div>
          <h3>Comece pela Unidade Básica de Saúde</h3>
          <p>
            {unit ? `A sua unidade é a ${unit}. ` : ''}É lá que pedem os exames e fazem o
            encaminhamento para o hospital, se for preciso.
          </p>
          <a
            className="text-button"
            href={mapsLink(`Unidade Básica de Saúde perto de ${here}`)}
            target="_blank"
            rel="noreferrer"
          >
            <MapPin size={18} /> Ver UBS perto de {place.city}
            <span className="sr-only">(abre em outra aba)</span>
          </a>
        </div>
      </div>
      <div className="care-first">
        <span className="care-step">2</span>
        <div>
          <h3>Hospitais de câncer mais perto de {place.city}</h3>
          <p>Atendem pelo SUS com encaminhamento. Toque em um para ver no mapa.</p>
        </div>
      </div>
      {!data && <p>Carregando hospitais…</p>}
      {data && (
        <div className="finder-grid">
          <ol className="care-list">
            {near.map((h) => (
              <li key={h.cnes + h.name}>
                <button
                  type="button"
                  aria-pressed={h === selected}
                  onClick={() => setChosen(h.cnes + h.name)}
                >
                  <Building2 size={20} aria-hidden="true" />
                  <span>
                    <strong>{h.name}</strong>
                    <small>
                      {h.city} - {h.uf} · {h.label}
                    </small>
                  </span>
                  <em>{distance(h.km)}</em>
                </button>
              </li>
            ))}
          </ol>
          {selected && (
            <HospitalMap hospital={selected} from={here} key={selected.cnes + selected.name} />
          )}
        </div>
      )}
      <p className="muted care-note">
        Distância em linha reta entre as cidades. Lista oficial do Ministério da Saúde, atualizada
        em {hospitalsSource.updated}. Confirme endereço e horário antes de ir.{' '}
        <a href={hospitalsSource.page} target="_blank" rel="noreferrer">
          Ver a lista completa
          <span className="sr-only"> (abre em outra aba)</span>
        </a>
      </p>
      <button className="text-button care-change" onClick={() => onPlace(null)}>
        Não está em {place.city}
        {stateName ? `, ${stateName}` : ''}? Trocar cidade
      </button>
    </div>
  );
}

function HospitalMap({ hospital, from }: { hospital: NearHospital; from: string }) {
  const where = `${hospital.name}, ${hospital.city} - ${hospital.uf}`;
  return (
    <div className="care-map">
      <iframe
        title={`Mapa: ${hospital.name}`}
        src={mapsEmbed(where)}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
      <div className="care-map-info">
        <div>
          <strong>{hospital.name}</strong>
          <small>
            {hospital.label}
            {hospital.tags.length > 0 && `. Também: ${hospital.tags.join(', ')}`}
          </small>
        </div>
        <div className="care-map-actions">
          <a
            className="button primary"
            href={mapsRoute(from, where)}
            target="_blank"
            rel="noreferrer"
          >
            <Navigation size={18} /> Como chegar
            <span className="sr-only">(abre em outra aba)</span>
          </a>
          <a className="button secondary" href={mapsLink(where)} target="_blank" rel="noreferrer">
            <ExternalLink size={18} /> Ver no Maps
            <span className="sr-only">(abre em outra aba)</span>
          </a>
        </div>
      </div>
    </div>
  );
}
