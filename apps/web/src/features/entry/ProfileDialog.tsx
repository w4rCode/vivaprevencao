import { properName } from '../../components/properName';
import { useState, type FormEvent } from 'react';
import { HeartHandshake, Stethoscope, Trash2 } from 'lucide-react';
import Dialog from '../../components/Dialog';
import { defaultPlace } from '../../data/places';
import CityPicker, { type Place } from '../patient/CityPicker';
import { useCareData } from '../patient/CareFinder';
import GenderField, { GenderNote, noGender, type Gender } from './GenderField';
import type { Role, Visitor } from './Welcome';
import PhotoField from '../../components/PhotoField';

export default function ProfileDialog({
  visitor,
  onClose,
  onSave,
  onDelete,
  onAnswer,
}: {
  visitor: Visitor | null;
  onClose: () => void;
  onSave: (visitor: Visitor) => void;
  onDelete?: () => void;
  onAnswer?: () => void;
}) {
  const data = useCareData();
  const [name, setName] = useState(visitor?.name ?? '');
  const [ageText, setAgeText] = useState(visitor ? String(visitor.age) : '');
  const [place, setPlace] = useState<Place | null>(visitor?.place ?? null);
  const [role, setRole] = useState<Role>(visitor?.role ?? 'patient');
  const [confirm, setConfirm] = useState(false);
  const [gender, setGender] = useState<Gender>(visitor?.gender ?? noGender);
  const [photo, setPhoto] = useState(visitor?.photo);
  const age = Number(ageText);
  const valid = name.trim().length > 0 && Number.isInteger(age) && age >= 1 && age <= 120;

  if (!visitor)
    return (
      <Dialog title="Seus dados" onClose={onClose} className="profile-dialog">
        <div className="profile-form">
          <p>Você entrou como visitante, então não guardamos nome, idade nem cidade.</p>
          <p className="muted">
            Responda as perguntas para ver os exames da sua idade e os hospitais perto de você.
          </p>
          <div className="profile-actions">
            <button className="button primary" onClick={onAnswer}>
              Responder as perguntas
            </button>
          </div>
        </div>
      </Dialog>
    );

  const save = (event: FormEvent) => {
    event.preventDefault();
    if (!valid) return;
    onSave({
      name: properName(name),
      age,
      place: place ?? defaultPlace,
      role,
      gender,
      photo,
    });
  };

  return (
    <Dialog title="Seus dados" onClose={onClose} className="profile-dialog">
      <form className="profile-form" onSubmit={save} noValidate>
        <PhotoField name={name} value={photo} onChange={setPhoto} />
        <label className="profile-field">
          Nome
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={40}
            autoComplete="given-name"
          />
        </label>
        <div className="age-sex-row">
          <label className="profile-field short">
            Idade
            <input
              inputMode="numeric"
              value={ageText}
              onChange={(e) => setAgeText(e.target.value.replace(/\D/g, '').slice(0, 3))}
            />
          </label>
          <GenderField className="profile-field" value={gender} onChange={setGender} note={false} />
        </div>
        {ageText !== '' && !(age >= 1 && age <= 120) && (
          <p className="welcome-error" role="alert">
            Digite uma idade entre 1 e 120 anos.
          </p>
        )}
        <GenderNote />
        <div className="profile-field">
          Cidade
          <CityPicker value={place} hospitals={data?.[0] ?? null} onChange={setPlace} hideLabel />
        </div>
        {onDelete && (
          <fieldset className="profile-field">
            <legend>Como você usa o VivaPrevenção</legend>
            <div className="welcome-roles compact">
              <button
                type="button"
                aria-pressed={role === 'patient'}
                onClick={() => setRole('patient')}
              >
                <HeartHandshake size={22} aria-hidden="true" />
                <strong>Cuidar da minha saúde</strong>
              </button>
              <button type="button" aria-pressed={role === 'team'} onClick={() => setRole('team')}>
                <Stethoscope size={22} aria-hidden="true" />
                <strong>Trabalho na saúde</strong>
              </button>
            </div>
          </fieldset>
        )}
        <div className="profile-actions">
          <button type="submit" className="button primary" disabled={!valid}>
            Salvar alterações
          </button>
          <button type="button" className="button secondary" onClick={onClose}>
            Cancelar
          </button>
        </div>
        {onDelete && (
          <div className="profile-delete">
            {confirm ? (
              <div role="alert">
                <p>
                  <strong>Excluir seus dados?</strong> Foto, nome, idade e cidade serão apagados e
                  você volta para as perguntas.
                </p>
                <div className="profile-actions">
                  <button type="button" className="button danger" onClick={onDelete}>
                    <Trash2 size={18} /> Sim, excluir
                  </button>
                  <button
                    type="button"
                    className="button secondary"
                    onClick={() => setConfirm(false)}
                  >
                    Manter meus dados
                  </button>
                </div>
              </div>
            ) : (
              <button type="button" className="text-button danger" onClick={() => setConfirm(true)}>
                <Trash2 size={16} /> Excluir meus dados
              </button>
            )}
          </div>
        )}
      </form>
    </Dialog>
  );
}
