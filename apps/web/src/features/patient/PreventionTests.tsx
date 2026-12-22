import { useEffect, useRef, useState } from 'react';
import { ArrowDown, CalendarPlus, Minus, Plus } from 'lucide-react';
import {
  countLabel,
  prostateLink,
  recommendExams,
  type Moment,
  type Sex,
} from '../../data/prevention';
import CareFinder from './CareFinder';
import AgeCells from './AgeCells';
import type { Place } from './CityPicker';
import { Choice, Source, Step } from './PreventionParts';

const moments: Record<Moment, string> = {
  agora: 'Para você agora',
  conversar: 'Converse com a equipe',
  depois: 'Mais para frente',
};

export default function PreventionTests({
  age: startAge,
  sex: startSex,
  place,
  onPlace,
  unit,
  onPlan,
  jumpToAge = false,
}: {
  age: number;
  sex?: Sex | null;
  place: Place | null;
  onPlace: (place: Place | null) => void;
  unit: string;
  onPlan: (title: string) => void;
  jumpToAge?: boolean;
}) {
  const [ageText, setAgeText] = useState(String(startAge));
  const [sex, setSex] = useState<Sex>(startSex ?? 'feminino');
  const age = Number(ageText);
  const valid = Number.isInteger(age) && age >= 1 && age <= 120;
  const results = valid ? recommendExams(age, sex) : [];
  const now = results.filter((item) => item.moment === 'agora');
  const ageStep = useRef<HTMLDivElement>(null);
  const examStep = useRef<HTMLDivElement>(null);
  const smooth = (): ScrollBehavior =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  useEffect(() => {
    if (jumpToAge) ageStep.current?.scrollIntoView({ behavior: 'instant', block: 'start' });
  }, [jumpToAge]);
  const setAge = (next: number) => setAgeText(String(Math.min(120, Math.max(1, next))));

  return (
    <div className="journey prevention">
      <header className="journey-intro">
        <h2>Seu caminho de prevenção</h2>
        <p>
          Três passos: a sua idade, os exames e vacinas indicados para ela e aonde ir. Nada do que
          você responde aqui é salvo ou enviado.
        </p>
      </header>

      <div ref={ageStep} className="journey-anchor">
        <Step
          number={1}
          title={
            !valid
              ? 'Qual a sua idade?'
              : age === startAge
                ? `Sua idade: ${age} anos`
                : `Idade escolhida: ${age} anos`
          }
          lead="Toque em outra célula ou digite uma idade. A prevenção muda ao longo da vida."
        >
          <div className="age-step">
            <AgeCells age={valid ? age : null} sex={sex} onChange={setAge} />
            <div className="age-controls">
              <label className="age-input">
                Idade
                <span>
                  <button
                    type="button"
                    className="icon-button"
                    aria-label="Diminuir idade"
                    onClick={() => setAge((valid ? age : 1) - 1)}
                  >
                    <Minus size={20} />
                  </button>
                  <input
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={120}
                    value={ageText}
                    onChange={(e) => setAgeText(e.target.value)}
                  />
                  <button
                    type="button"
                    className="icon-button"
                    aria-label="Aumentar idade"
                    onClick={() => setAge((valid ? age : 0) + 1)}
                  >
                    <Plus size={20} />
                  </button>
                </span>
              </label>
              <fieldset>
                <legend>Sexo ao nascer</legend>
                <Choice
                  name="sexo"
                  value={sex}
                  options={[
                    ['feminino', 'Feminino'],
                    ['masculino', 'Masculino'],
                  ]}
                  onChange={setSex}
                />
              </fieldset>
              {valid && (
                <div className="age-now" aria-live="polite">
                  <h3>
                    Aos {age} anos: {countLabel(now)}
                  </h3>
                  <ul>
                    {now.map(({ exam }) => (
                      <li key={exam.id}>
                        <strong>{exam.name}</strong>
                        <span>{exam.prevents}</span>
                      </li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    className="button primary"
                    onClick={() =>
                      examStep.current?.scrollIntoView({ behavior: smooth(), block: 'start' })
                    }
                  >
                    Ver cada um em detalhe <ArrowDown size={18} />
                  </button>
                </div>
              )}
              <p className="muted">
                {!startSex && 'Você não informou o sexo ao nascer: confira a opção acima. '}
                Pode mudar a idade para ver os exames de alguém da família. Homens trans e pessoas
                não binárias com colo do útero ou mamas seguem as idades do sexo feminino.
              </p>
            </div>
          </div>
        </Step>
      </div>

      <div ref={examStep} className="journey-anchor">
        <Step
          number={2}
          title={
            valid
              ? `Exames e vacinas para quem tem ${age} anos`
              : 'Exames e vacinas para a sua idade'
          }
          lead="As vacinas evitam infecções que causam câncer. Os exames procuram a doença antes de qualquer sintoma, quando a chance de cura é maior."
        >
          <div className="exam-results" aria-live="polite">
            {!valid && <p>Digite uma idade entre 1 e 120 anos.</p>}
            {results.map(({ exam, moment, reason }) => (
              <article className={`exam-result ${moment}`} key={exam.id}>
                <span className="age-disc">
                  <strong>{exam.ages}</strong>
                  <small>{exam.agesUnit ?? 'anos'}</small>
                </span>
                <div>
                  <p className="exam-moment">{moments[moment]}</p>
                  <h3>{exam.name}</h3>
                  <p>
                    {exam.prevents}. {exam.frequency}.
                  </p>
                  <p>{reason}</p>
                  <p className="muted">{exam.about}</p>
                  <div className="exam-actions">
                    {moment !== 'depois' && (
                      <button className="button secondary" onClick={() => onPlan(exam.name)}>
                        <CalendarPlus size={18} /> Marcar lembrete
                      </button>
                    )}
                    <Source href={exam.link}>{`Ler no site do ${exam.source}`}</Source>
                  </div>
                </div>
              </article>
            ))}
            {valid && sex === 'masculino' && age >= 40 && (
              <div className="exam-aside">
                <h3>E a próstata?</h3>
                <p>
                  O INCA não recomenda exame de rotina para quem não tem sintomas. Procure a unidade
                  se tiver dificuldade para urinar, jato fraco, vontade de urinar mais vezes ou
                  sangue na urina.
                </p>
                <Source href={prostateLink}>Ler no site do INCA</Source>
              </div>
            )}
          </div>
          <p className="muted">
            As idades valem para quem não tem sintomas. Com sintomas, casos de câncer na família ou
            exame já pedido, siga a orientação da sua equipe.
          </p>
        </Step>
      </div>

      <Step
        number={3}
        title={place ? `Aonde ir em ${place.city}` : 'Aonde ir'}
        lead="Os exames de prevenção são pedidos na Unidade Básica de Saúde (UBS). Se um resultado precisar de investigação, a UBS encaminha para um hospital que trata câncer pelo SUS."
      >
        <CareFinder place={place} onPlace={onPlace} unit={unit} />
      </Step>
      <p className="muted journey-note">
        Estes passos orientam, mas não dão diagnóstico. A sua equipe de saúde define o cuidado de
        cada pessoa.
      </p>
    </div>
  );
}
