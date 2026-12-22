import { Check, Clock3 } from 'lucide-react';
import { urgencyLabels, type ExamItem, type Urgency } from './intake';

export const UrgencyBadge = ({ level }: { level: Urgency }) => (
  <span className={`urgency ${level}`}>{urgencyLabels[level]}</span>
);

export const SymptomList = ({ items }: { items: string[] }) =>
  items.length ? (
    <ul className="intake-list">
      {items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ul>
  ) : (
    <span className="muted">Nenhum sintoma relatado</span>
  );

export const ExamList = ({ items }: { items: ExamItem[] }) => (
  <ul className="intake-exams">
    {items.map((item) => (
      <li key={item.name + item.date}>
        {item.done ? (
          <Check size={16} aria-hidden="true" />
        ) : (
          <Clock3 size={16} aria-hidden="true" />
        )}
        <span>
          {item.name}
          <small>
            {item.done ? 'Realizado' : 'Pendente'}, {item.date.split('-').reverse().join('/')}
          </small>
        </span>
      </li>
    ))}
  </ul>
);
