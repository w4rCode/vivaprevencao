import { createContext, useContext, useRef, useState } from 'react';
import { Check, Minus, Plus, Save } from 'lucide-react';
import { cancerTypes, groups, typeTitle, type CancerType } from '../../data/cancerTypes';
import { skinSigns } from '../../data/prevention';
import CareFinder from './CareFinder';
import type { Place } from './CityPicker';
import { Choice, SmokingTest, Source } from './PreventionParts';

function Smoking({ onPlan }: { onPlan: (title: string) => void }) {
  const [smoke, setSmoke] = useState<'sim' | 'parei' | 'nao' | null>(null);
  return (
    <section className="type-extra" aria-labelledby="extra-cigarro">
      <h3 id="extra-cigarro">Você fuma?</h3>
      <Choice
        name="fuma"
        value={smoke}
        options={[
          ['sim', 'Sim'],
          ['parei', 'Já fumei e parei'],
          ['nao', 'Nunca fumei'],
        ]}
        onChange={setSmoke}
      />
      {smoke === 'sim' && <SmokingTest onPlan={onPlan} />}
      {smoke && smoke !== 'sim' && (
        <p className="test-result" role="status">
          {smoke === 'parei'
            ? 'Parar foi a escolha que mais protege. Se der vontade de voltar, a unidade pode ajudar.'
            : 'Ótimo. Evite também ficar perto da fumaça de quem fuma.'}
        </p>
      )}
    </section>
  );
}

export const SignNotes = createContext<{
  has: (line: string) => boolean;
  toggle: (line: string, on: boolean) => void;
  unsaved: number;
  save: () => void;
  openSummary: () => void;
} | null>(null);

const lowerFirst = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);
export const signLine = (type: CancerType, name: string, text: string) =>
  `Paciente relatou ${lowerFirst(name).replace(/\.$/, '')}${
    text ? `: ${lowerFirst(text).replace(/\.$/, '')}` : ''
  } (sinal de ${lowerFirst(typeTitle(type))}).`;

function SignCheck({
  type,
  place,
  onPlace,
  unit,
}: {
  type: CancerType;
  place: Place | null;
  onPlace: (place: Place | null) => void;
  unit: string;
}) {
  const signs: [string, string][] =
    type.extra === 'pele'
      ? skinSigns.map(([name, text]) => [name, text])
      : type.signs.map((sign) => [sign, '']);
  const [local, setLocal] = useState<string[]>([]);
  const notes = useContext(SignNotes);
  const marked = notes
    ? signs.filter(([name, text]) => notes.has(signLine(type, name, text))).map(([n]) => n)
    : local;
  const flip = (name: string, text: string) => {
    const on = !marked.includes(name);
    if (notes) notes.toggle(signLine(type, name, text), on);
    else setLocal(on ? [...local, name] : local.filter((item) => item !== name));
  };
  return (
    <section className="sign-check" aria-labelledby={`sinais-${type.id}`}>
      <div>
        <h3 id={`sinais-${type.id}`}>Você notou algum destes sinais?</h3>
        <p className="muted">
          Marque o que você sente ou vê. Depois, salve para levar no seu Resumo para a UBS. Na
          maioria das vezes não é câncer, mas o sinal precisa ser avaliado.
        </p>
        <p className="sign-disclaimer">
          Esta lista não faz diagnóstico e não substitui a avaliação de um profissional de saúde.
        </p>
      </div>
      <div className="skin-list">
        {signs.map(([name, text]) => (
          <label key={name}>
            <input
              type="checkbox"
              checked={marked.includes(name)}
              onChange={() => flip(name, text)}
            />
            <span>
              <strong>{name}</strong>
              {text}
            </span>
          </label>
        ))}
      </div>
      {notes && (marked.length > 0 || notes.unsaved > 0) && (
        <div className="sign-save">
          <button className="button primary" disabled={!notes.unsaved} onClick={notes.save}>
            {notes.unsaved ? <Save size={18} /> : <Check size={18} />}
            {notes.unsaved ? 'Salvar sintomas' : 'Sintomas salvos'}
          </button>
          {notes.unsaved ? (
            <span className="muted" role="status">
              {notes.unsaved === 1
                ? '1 alteração não salva'
                : `${notes.unsaved} alterações não salvas`}
            </span>
          ) : (
            <button className="text-button" onClick={notes.openSummary}>
              Ver no meu resumo
            </button>
          )}
        </div>
      )}
      {marked.length > 0 ? (
        <div className="sign-action" role="status">
          <h3>
            {marked.length === 1
              ? 'Você marcou 1 sinal. Procure atendimento.'
              : `Você marcou ${marked.length} sinais. Procure atendimento.`}
          </h3>
          <p>
            Não espere o sinal piorar. Leve esta lista na consulta e conte há quanto tempo ele
            apareceu.
          </p>
          <CareFinder place={place} onPlace={onPlace} unit={unit} limit={4} />
        </div>
      ) : (
        <p className="test-result">
          Nenhum sinal marcado. Continue com os cuidados de prevenção e volte aqui se algo mudar.
        </p>
      )}
    </section>
  );
}

function Detail({
  type,
  place,
  onPlace,
  unit,
  onPlan,
}: {
  type: CancerType;
  place: Place | null;
  onPlace: (place: Place | null) => void;
  unit: string;
  onPlan: (title: string) => void;
}) {
  return (
    <article className="type-detail" aria-labelledby={`tipo-${type.id}`}>
      <header className="type-detail-head">
        <div>
          <h2 id={`tipo-${type.id}`}>{typeTitle(type)}</h2>
          <p className="type-about">{type.about}</p>
        </div>
        {type.cases && (
          <p className="type-cases" title={type.casesFrom}>
            <strong>{type.cases}</strong>
            <small>casos novos por ano no Brasil</small>
          </p>
        )}
      </header>

      <div className="type-columns">
        <section>
          <h3>Sinais para prestar atenção</h3>
          <ul className="type-list signs">
            {type.signs.map((sign) => (
              <li key={sign}>{sign}</li>
            ))}
          </ul>
        </section>
        <section>
          <h3>O que aumenta o risco</h3>
          <ul className="type-list">
            {type.risks.map((risk) => (
              <li key={risk}>{risk}</li>
            ))}
          </ul>
        </section>
        <section>
          <h3>Como prevenir</h3>
          <ul className="type-list good">
            {type.prevention.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
        <section>
          <h3>Tem exame?</h3>
          <p>{type.exam}</p>
        </section>
      </div>

      {type.extra === 'cigarro' && <Smoking onPlan={onPlan} />}

      <SignCheck key={type.id} type={type} place={place} onPlace={onPlace} unit={unit} />

      <p className="muted type-source">
        {type.cases && `O número de casos é a ${type.casesFrom}. `}
        <Source href={type.link}>Ler no site do INCA</Source>
      </p>
    </article>
  );
}

export default function CancerTypes({
  name = '',
  place,
  onPlace,
  unit,
  onPlan,
}: {
  name?: string;
  place: Place | null;
  onPlace: (place: Place | null) => void;
  unit: string;
  onPlan: (title: string) => void;
}) {
  const [selected, setSelected] = useState(cancerTypes[0].id);
  const type = cancerTypes.find((item) => item.id === selected) ?? cancerTypes[0];
  const [openGroup, setOpenGroup] = useState<string>(type.group);
  const detail = useRef<HTMLDivElement>(null);
  const choose = (id: string) => {
    setSelected(id);
    const group = cancerTypes.find((item) => item.id === id)?.group;
    if (group) setOpenGroup(group);
    const box = detail.current?.getBoundingClientRect();
    if (box && box.top < 0) detail.current?.scrollIntoView({ block: 'start' });
  };
  return (
    <div className="cancer-types">
      <header className="journey-intro">
        <h2>{name ? `Conheça os tipos de câncer, ${name}!` : 'Conheça os tipos de câncer'}</h2>
        <p>
          Escolha um tipo para ver o que é, os sinais, como prevenir e onde buscar atendimento. As
          informações são do INCA.
        </p>
      </header>
      <label className="type-select">
        Tipo de câncer
        <select value={type.id} onChange={(e) => choose(e.target.value)}>
          {groups.map((group) => (
            <optgroup key={group} label={group}>
              {cancerTypes
                .filter((item) => item.group === group)
                .map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
            </optgroup>
          ))}
        </select>
      </label>
      <div className="types-layout">
        <nav className="types-nav" aria-label="Escolha o tipo de câncer">
          {groups.map((group) => {
            const items = cancerTypes.filter((item) => item.group === group);
            if (!items.length) return null;
            const single = items.length === 1;
            const open = single || openGroup === group;
            const listId = `types-group-${groups.indexOf(group)}`;
            return (
              <div className={`types-nav-group ${open ? 'open' : ''}`} key={group}>
                {single ? (
                  <h3>{group}</h3>
                ) : (
                  <h3>
                    <button
                      type="button"
                      className="types-nav-toggle"
                      aria-expanded={open}
                      aria-controls={listId}
                      onClick={() => setOpenGroup(open ? '' : group)}
                    >
                      <span>{group}</span>
                      <span className="types-nav-plus" aria-hidden="true">
                        {open ? <Minus size={16} /> : <Plus size={16} />}
                      </span>
                    </button>
                  </h3>
                )}
                <ul id={listId} hidden={!open}>
                  {items.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        aria-current={item.id === type.id ? 'true' : undefined}
                        onClick={() => choose(item.id)}
                      >
                        <span>{item.name}</span>
                        {item.cases && <small>{item.cases}</small>}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
          <p className="types-nav-note">Número ao lado: casos novos por ano no Brasil (INCA).</p>
        </nav>
        <div ref={detail} className="types-detail">
          <Detail
            key={type.id}
            type={type}
            place={place}
            onPlace={onPlace}
            unit={unit}
            onPlan={onPlan}
          />
        </div>
      </div>
    </div>
  );
}
