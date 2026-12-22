import { useState } from 'react';
import { CalendarDays, Download } from 'lucide-react';
import MonthCalendar from '../calendar/MonthCalendar';
import { downloadIcs, longDate, type CalendarEntry } from '../calendar/dates';

export interface PatientEntry extends CalendarEntry {
  time?: string;
  place?: string;
  upcoming?: boolean;
}

export default function PatientAgenda({
  entries,
  initialDay = null,
}: {
  entries: PatientEntry[];
  initialDay?: string | null;
}) {
  const [day, setDay] = useState<string | null>(initialDay);
  const shown = entries
    .filter((entry) => (day ? entry.date === day : entry.upcoming))
    .sort((a, b) => a.date.localeCompare(b.date));
  return (
    <section className="panel portal-card portal-agenda">
      <h2>
        <CalendarDays size={22} />
        Minha agenda
      </h2>
      <div className="portal-agenda-grid">
        <MonthCalendar
          label="Calendário do meu cuidado"
          entries={entries}
          selected={day}
          start={initialDay ?? undefined}
          onSelect={(date) => setDay(date === day ? null : date)}
        />
        <div aria-live="polite">
          <div className="agenda-day-heading">
            <strong>{day ? longDate(day) : 'Próximas datas'}</strong>
            {day && (
              <button className="text-button" onClick={() => setDay(null)}>
                Ver próximas
              </button>
            )}
          </div>
          {shown.map((entry) => (
            <article className="portal-list-item" key={`${entry.date}-${entry.title}`}>
              <div>
                <h3>{entry.title}</h3>
                <p>
                  {longDate(entry.date)}
                  {entry.time && `, ${entry.time}`}
                </p>
                {entry.detail && <p className="muted">{entry.detail}</p>}
              </div>
              {entry.upcoming && (
                <button className="text-button" onClick={() => downloadIcs(entry)}>
                  <Download size={18} /> Pôr no meu calendário
                </button>
              )}
            </article>
          ))}
          {!shown.length && <p>Nada marcado neste dia.</p>}
        </div>
      </div>
    </section>
  );
}
