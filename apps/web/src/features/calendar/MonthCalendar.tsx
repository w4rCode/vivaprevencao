import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { REFERENCE_DATE } from '../../data/demo';
import { longDate, monthDays, monthTitle, shiftMonth, type CalendarEntry } from './dates';

const weekdays = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];

export default function MonthCalendar({
  label,
  entries,
  selected,
  onSelect,
  min,
  start = REFERENCE_DATE,
}: {
  label: string;
  entries: CalendarEntry[];
  selected: string | null;
  onSelect: (date: string) => void;
  min?: string;
  start?: string;
}) {
  const [month, setMonth] = useState(start.slice(0, 7));
  return (
    <div className="calendar" role="group" aria-label={label}>
      <div className="calendar-heading">
        <strong aria-live="polite">{monthTitle(month)}</strong>
        <button
          className="icon-button"
          aria-label="Mês anterior"
          disabled={!!min && month <= min.slice(0, 7)}
          onClick={() => setMonth(shiftMonth(month, -1))}
        >
          <ChevronLeft size={20} />
        </button>
        <button
          className="icon-button"
          aria-label="Próximo mês"
          onClick={() => setMonth(shiftMonth(month, 1))}
        >
          <ChevronRight size={20} />
        </button>
      </div>
      <div className="calendar-grid">
        {weekdays.map((day) => (
          <span className="calendar-weekday" key={day} aria-hidden="true">
            {day}
          </span>
        ))}
        {monthDays(month).map((date, i) => {
          if (!date) return <span key={`vazio-${i}`} />;
          const count = entries.filter((entry) => entry.date === date).length;
          return (
            <button
              key={date}
              className={`calendar-day ${count ? 'marked' : ''} ${date === REFERENCE_DATE ? 'today' : ''}`}
              aria-pressed={selected === date}
              aria-label={`${longDate(date)}${count ? `, ${count} ${count === 1 ? 'registro' : 'registros'}` : ''}`}
              disabled={!!min && date < min}
              onClick={() => onSelect(date)}
            >
              {Number(date.slice(-2))}
            </button>
          );
        })}
      </div>
    </div>
  );
}
