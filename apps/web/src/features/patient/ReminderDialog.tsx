import { useState } from 'react';
import Dialog from '../../components/Dialog';
import { REFERENCE_DATE } from '../../data/demo';
import MonthCalendar from '../calendar/MonthCalendar';
import { longDate, type CalendarEntry } from '../calendar/dates';

export default function ReminderDialog({
  title,
  entries,
  onSave,
  onClose,
}: {
  title: string;
  entries: CalendarEntry[];
  onSave: (date: string) => void;
  onClose: () => void;
}) {
  const [day, setDay] = useState<string | null>(null);
  return (
    <Dialog title="Quando você quer procurar a unidade?" onClose={onClose}>
      <p>{title}</p>
      <MonthCalendar
        label="Escolha o dia do lembrete"
        entries={entries}
        selected={day}
        onSelect={setDay}
        min={REFERENCE_DATE}
      />
      <p className="dialog-note">
        Isto é um lembrete para você. A consulta ou o exame precisa ser marcado com a unidade.
      </p>
      <button
        className="button primary close-record"
        disabled={!day}
        onClick={() => day && onSave(day)}
      >
        {day ? `Lembrar em ${longDate(day)}` : 'Escolha um dia'}
      </button>
    </Dialog>
  );
}
