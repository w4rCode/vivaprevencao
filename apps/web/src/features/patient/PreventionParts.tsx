import { useState, type ReactNode } from 'react';
import { CalendarPlus, ExternalLink } from 'lucide-react';
import {
  fagerstrom,
  fagerstromLink,
  nicotineLevel,
  skinLink,
  skinSigns,
  smokingLink,
} from '../../data/prevention';

export function Source({ href, children }: { href: string; children: string }) {
  return (
    <a className="source-link" href={href} target="_blank" rel="noreferrer">
      {children} <ExternalLink size={16} aria-hidden="true" />
      <span className="sr-only">(abre em outra aba)</span>
    </a>
  );
}

export function Step({
  number,
  title,
  lead,
  children,
}: {
  number: number;
  title: string;
  lead?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="journey-step" aria-labelledby={`passo-${number}`}>
      <span className="step-number" aria-hidden="true">
        {number}
      </span>
      <div className="step-body">
        <h2 id={`passo-${number}`}>{title}</h2>
        {lead && <p className="step-lead">{lead}</p>}
        {children}
      </div>
    </section>
  );
}

export function Choice<T extends string>({
  name,
  value,
  options,
  onChange,
}: {
  name: string;
  value: T | null;
  options: [T, string][];
  onChange: (value: T) => void;
}) {
  return (
    <div className="quiz-options">
      {options.map(([option, text]) => (
        <label key={option}>
          <input
            type="radio"
            name={name}
            checked={value === option}
            onChange={() => onChange(option)}
          />
          {text}
        </label>
      ))}
    </div>
  );
}

export function SmokingTest({ onPlan }: { onPlan: (title: string) => void }) {
  const [answers, setAnswers] = useState<(number | null)[]>(() => fagerstrom.map(() => null));
  const missing = answers.filter((answer) => answer === null).length;
  const score = answers.reduce<number>(
    (sum, answer, i) => sum + (answer === null ? 0 : fagerstrom[i].options[answer][1]),
    0,
  );
  return (
    <div className="smoking-test">
      <p>
        Estas 6 perguntas são do Teste de Fagerström, que o INCA usa no tratamento de quem quer
        parar. Elas mostram quanto a nicotina prende você.
      </p>
      <ol className="quiz">
        {fagerstrom.map(({ question, options }, i) => (
          <li key={question}>
            <fieldset>
              <legend>{question}</legend>
              <div className="quiz-options">
                {options.map(([text], option) => (
                  <label key={text}>
                    <input
                      type="radio"
                      name={`fagerstrom-${i}`}
                      checked={answers[i] === option}
                      onChange={() =>
                        setAnswers(answers.map((value, index) => (index === i ? option : value)))
                      }
                    />
                    {text}
                  </label>
                ))}
              </div>
            </fieldset>
          </li>
        ))}
      </ol>
      <div className="test-result" role="status">
        {missing ? (
          <p>
            {missing === 1 ? 'Falta 1 resposta' : `Faltam ${missing} respostas`} para ver o
            resultado.
          </p>
        ) : (
          <>
            <span className="age-disc">
              <strong>{score}</strong>
              <small>de 10</small>
            </span>
            <div>
              <h3>Dependência {nicotineLevel(score)}</h3>
              <p>
                O resultado fala da dependência de nicotina, não da chance de ter câncer. Em
                qualquer grau, o SUS tem tratamento para parar de fumar: leve este resultado à sua
                unidade.
              </p>
              <button
                className="button secondary"
                onClick={() => onPlan('Tratamento para parar de fumar')}
              >
                <CalendarPlus size={18} /> Marcar lembrete
              </button>
            </div>
          </>
        )}
      </div>
      <div className="source-list">
        <Source href={fagerstromLink}>Ver o teste no formulário do INCA</Source>
        <Source href={smokingLink}>Tratamento do tabagismo no SUS</Source>
      </div>
    </div>
  );
}

export function SkinCheck({ onPlan }: { onPlan: (title: string) => void }) {
  const [skin, setSkin] = useState<string[]>([]);
  return (
    <div className="skin-check">
      <div className="skin-list">
        {skinSigns.map(([name, text]) => (
          <label key={name}>
            <input
              type="checkbox"
              checked={skin.includes(name)}
              onChange={() =>
                setSkin(
                  skin.includes(name) ? skin.filter((item) => item !== name) : [...skin, name],
                )
              }
            />
            <span>
              <strong>{name}</strong>
              {text}
            </span>
          </label>
        ))}
      </div>
      <div className="test-result" role="status">
        {skin.length ? (
          <div>
            <h3>Mostre isso a um profissional de saúde</h3>
            <p>
              Um sinal já é motivo para consultar. Isso não quer dizer que seja câncer: só a
              avaliação pode dizer.
            </p>
            <button
              className="button secondary"
              onClick={() => onPlan('Mostrar uma alteração na pele')}
            >
              <CalendarPlus size={18} /> Marcar lembrete
            </button>
          </div>
        ) : (
          <p>Nada marcado. Se notar qualquer mudança na pele, procure a unidade.</p>
        )}
      </div>
      <Source href={skinLink}>Ver o folheto do INCA sobre câncer de pele</Source>
    </div>
  );
}
