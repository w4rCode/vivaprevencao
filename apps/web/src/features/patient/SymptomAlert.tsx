import { ExternalLink, MapPin, Phone } from 'lucide-react';
import Dialog from '../../components/Dialog';
import { mapsEmbed, mapsLink } from '../../data/places';
import CityPicker, { type Place } from './CityPicker';
import { useCareData } from './CareFinder';
import { ALERT_COUNT, brDate, type AlertDay } from './diaryRecords';

const ubs = { name: 'UBS', search: 'Unidade Básica de Saúde' };
const upa = { name: 'UPA 24 horas', search: 'UPA 24 horas' };

/** Shown when a day of the diary has a serious symptom or too many of them. Points to care, never to a diagnosis. */
export default function SymptomAlert({
  day,
  count,
  strong,
  serious,
  place,
  onPlace,
  onClose,
}: AlertDay & {
  place: Place | null;
  onPlace: (place: Place | null) => void;
  onClose: () => void;
}) {
  const data = useCareData();
  const urgent = serious.length > 0;
  const [first, second] = urgent ? [upa, ubs] : [ubs, upa];
  const near = (what: string) => `${what} perto de ${place?.city} - ${place?.uf}`;
  return (
    <Dialog
      title={urgent ? 'Procure atendimento hoje' : 'Procure uma clínica ou UBS'}
      onClose={onClose}
      wide
      className="symptom-alert"
    >
      <p className="symptom-alert-lead">
        {urgent ? (
          <>
            Você anotou <strong>{serious.join(', ').toLowerCase()}</strong> em {brDate(day)}. Mesmo
            que tenha acontecido uma vez só, vá a uma unidade de saúde e leve o seu diário.
          </>
        ) : (
          <>
            Você anotou{' '}
            <strong>
              {count >= ALERT_COUNT ? `${count} sintomas` : `${strong} sintomas fortes`}
            </strong>{' '}
            em {brDate(day)}. São muitos para um dia só: vá a uma unidade de saúde e leve o seu
            diário.
          </>
        )}
      </p>
      <p className="symptom-alert-urgent">
        <Phone size={20} aria-hidden="true" />
        <span>
          Falta de ar, desmaio, dor forte no peito ou sangramento que não para?{' '}
          <a href="tel:192">Ligue 192 (SAMU)</a> agora.
        </span>
      </p>
      {place ? (
        <>
          <h3>Atendimento perto de {place.city}</h3>
          <div className="care-map">
            <iframe
              title={`Mapa: ${first.name} perto de ${place.city}`}
              src={mapsEmbed(near(first.search))}
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
          <div className="diary-actions">
            <a
              className="button primary"
              href={mapsLink(near(first.search))}
              target="_blank"
              rel="noreferrer"
            >
              <MapPin size={18} /> Ver {first.name} no Maps
              <span className="sr-only">(abre em outra aba)</span>
            </a>
            <a
              className="button secondary"
              href={mapsLink(near(second.search))}
              target="_blank"
              rel="noreferrer"
            >
              <ExternalLink size={18} /> Ver {second.name}
              <span className="sr-only">(abre em outra aba)</span>
            </a>
          </div>
          <button type="button" className="text-button" onClick={() => onPlace(null)}>
            Não está em {place.city}? Trocar cidade
          </button>
        </>
      ) : (
        <CityPicker value={null} hospitals={data?.[0] ?? null} onChange={onPlace} />
      )}
      <p className="muted">
        Este aviso olha só o que você anotou: quantos sintomas e quais. Ele não é um diagnóstico e
        não substitui a avaliação de um profissional de saúde.
      </p>
    </Dialog>
  );
}
