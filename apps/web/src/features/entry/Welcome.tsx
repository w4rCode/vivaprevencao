import { properName } from '../../components/properName';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight, HeartHandshake, Minus, Plus, Stethoscope } from 'lucide-react';
import Brand from '../../components/Brand';
import { defaultPlace } from '../../data/places';
import CityPicker, { type Place } from '../patient/CityPicker';
import { useCareData } from '../patient/CareFinder';
import GenderField, { genderLabel, noGender, type Gender } from './GenderField';

export type Role = 'patient' | 'team';
export interface Visitor {
  name: string;
  age: number;
  place: Place;
  role: Role;
  gender?: Gender;
  photo?: string;
}

export const visitorGender = (visitor?: Visitor | null) => genderLabel(visitor?.gender);

const firstName = (name: string) => properName(name).split(' ')[0] ?? '';

export default function Welcome({
  start,
  onDone,
  onGuest,
}: {
  start: Visitor | null;
  onDone: (visitor: Visitor) => void;
  onGuest: () => void;
}) {
  const data = useCareData();
  const [step, setStep] = useState(0);
  const [name, setName] = useState(start?.name ?? '');
  const [ageText, setAgeText] = useState(start ? String(start.age) : '40');
  const [place, setPlace] = useState<Place | null>(start?.place ?? null);
  const [role, setRole] = useState<Role | null>(start?.role ?? null);
  const [gender, setGender] = useState<Gender>(start?.gender ?? noGender);
  const focus = useRef<HTMLDivElement>(null);
  const age = ageText === '' ? 40 : Number(ageText);
  const ageOk = Number.isInteger(age) && age >= 1 && age <= 120;
  const who = firstName(name);
  const ready = [who.length > 0, ageOk, true, role !== null][step];
  const setAge = (next: number) => setAgeText(String(Math.min(120, Math.max(1, next))));

  useEffect(() => {
    focus.current?.querySelector<HTMLElement>('input, button[aria-pressed]')?.focus();
  }, [step]);

  const next = (event?: FormEvent) => {
    event?.preventDefault();
    if (!ready) return;
    if (step < 3) setStep(step + 1);
    else
      onDone({
        name: properName(name),
        age,
        place: place ?? defaultPlace,
        role: role!,
        gender,
      });
  };

  const titles = [
    'Como podemos te chamar?',
    `Quantos anos você tem, ${who}?`,
    'Onde você mora?',
    'Como você vai usar o VivaPrevenção?',
  ];
  const leads = [
    '',
    'Com a idade e o sexo, mostramos os exames de prevenção indicados para você.',
    'Assim mostramos a UBS e os hospitais mais perto de você.',
    'Escolha o que combina mais com você. Dá para mudar depois.',
  ];

  return (
    <div className="welcome">
      <header className="portal-header">
        <Brand />
      </header>
      <main className="welcome-main">
        {step === 0 && (
          <section className="welcome-purpose" aria-label="Sobre o VivaPrevenção">
            <p className="welcome-purpose-tag">Prevenção do câncer no SUS</p>
            <p>
              No Brasil, muitos cânceres são descobertos tarde, quando o tratamento é mais difícil.
              O VivaPrevenção mostra os exames indicados para a sua idade, os sinais que pedem
              atenção e onde ser atendido, e ajuda a equipe da UBS a não perder ninguém de vista.
            </p>
          </section>
        )}
        <form className="welcome-card" onSubmit={next} noValidate>
          <ol className="welcome-progress" aria-label={`Pergunta ${step + 1} de 4`}>
            {titles.map((title, index) => (
              <li key={title} className={index <= step ? 'done' : ''} aria-hidden="true" />
            ))}
          </ol>
          <p className="welcome-count">Pergunta {step + 1} de 4</p>
          <h1 id="welcome-title">{titles[step]}</h1>
          {leads[step] && <p className="welcome-lead">{leads[step]}</p>}

          <div className="welcome-field" ref={focus} key={step}>
            {step === 0 && (
              <label className="welcome-input">
                <span className="sr-only">Seu nome</span>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoComplete="given-name"
                  maxLength={40}
                  placeholder="Seu nome"
                />
              </label>
            )}
            {step === 1 && (
              <div className="welcome-age">
                <button
                  type="button"
                  className="icon-button"
                  aria-label="Diminuir idade"
                  onClick={() => setAge((ageOk ? age : 40) - 1)}
                >
                  <Minus size={20} />
                </button>
                <label>
                  <span className="sr-only">Idade em anos</span>
                  <input
                    inputMode="numeric"
                    value={ageText}
                    onChange={(e) => setAgeText(e.target.value.replace(/\D/g, '').slice(0, 3))}
                    placeholder="40"
                  />
                </label>
                <button
                  type="button"
                  className="icon-button"
                  aria-label="Aumentar idade"
                  onClick={() => setAge((ageOk ? age : 39) + 1)}
                >
                  <Plus size={20} />
                </button>
                <span className="welcome-unit">anos</span>
              </div>
            )}
            {step === 1 && (
              <GenderField className="welcome-sex" value={gender} onChange={setGender} />
            )}
            {step === 2 && (
              <CityPicker
                value={place}
                hospitals={data?.[0] ?? null}
                onChange={setPlace}
                hideLabel
              />
            )}
            {step === 3 && (
              <div className="welcome-roles" role="group" aria-labelledby="welcome-title">
                <button
                  type="button"
                  aria-pressed={role === 'patient'}
                  onClick={() => setRole('patient')}
                >
                  <HeartHandshake size={28} aria-hidden="true" />
                  <strong>Quero cuidar da minha saúde</strong>
                  <span>Exames, lembretes, tipos de câncer e onde buscar atendimento.</span>
                </button>
                <button
                  type="button"
                  aria-pressed={role === 'team'}
                  onClick={() => setRole('team')}
                >
                  <Stethoscope size={28} aria-hidden="true" />
                  <strong>Trabalho na saúde</strong>
                  <span>Pacientes, retornos e indicadores da unidade.</span>
                </button>
              </div>
            )}
            {step === 1 && ageText !== '' && !ageOk && (
              <p className="welcome-error" role="alert">
                Digite uma idade entre 1 e 120 anos.
              </p>
            )}
          </div>

          <div className="welcome-actions">
            {step > 0 && (
              <button type="button" className="button secondary" onClick={() => setStep(step - 1)}>
                <ArrowLeft size={18} /> Voltar
              </button>
            )}
            <button type="submit" className="button primary" disabled={!ready}>
              {step < 3 ? 'Continuar' : 'Entrar'} <ArrowRight size={18} />
            </button>
          </div>
        </form>
        <p className="welcome-note">
          Prefere não responder?{' '}
          <button className="text-button" onClick={onGuest}>
            Entrar como visitante
          </button>
        </p>
      </main>
    </div>
  );
}
