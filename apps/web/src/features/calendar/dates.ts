export interface CalendarEntry {
  date: string;
  title: string;
  detail?: string;
}

const pad = (value: number) => String(value).padStart(2, '0');

export function monthDays(month: string): (string | null)[] {
  const [year, index] = month.split('-').map(Number);
  const offset = new Date(Date.UTC(year, index - 1, 1)).getUTCDay();
  const total = new Date(Date.UTC(year, index, 0)).getUTCDate();
  return [
    ...Array.from({ length: offset }, () => null),
    ...Array.from({ length: total }, (_, i) => `${month}-${pad(i + 1)}`),
  ];
}
export function shiftMonth(month: string, step: number) {
  const [year, index] = month.split('-').map(Number);
  return new Date(Date.UTC(year, index - 1 + step, 1)).toISOString().slice(0, 7);
}
export function longDate(value: string) {
  return new Intl.DateTimeFormat('pt-BR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${value}T12:00:00Z`));
}
export function monthTitle(month: string) {
  return new Intl.DateTimeFormat('pt-BR', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${month}-01T12:00:00Z`));
}

const icsText = (value: string) =>
  value
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/([,;])/g, '\\$1');

export function buildIcs(
  entry: { date: string; time?: string; title: string; detail?: string; place?: string },
  stamp = new Date(),
) {
  const day = entry.date.replaceAll('-', '');
  const start = entry.time
    ? `DTSTART:${day}T${entry.time.replace(':', '')}00`
    : `DTSTART;VALUE=DATE:${day}`;
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//VivaPrevencao//Agenda//PT-BR',
    'BEGIN:VEVENT',
    `UID:${day}-${stamp.getTime()}@vivaprevencao.demo`,
    `DTSTAMP:${stamp.toISOString().replace(/[-:]|\.\d{3}/g, '')}`,
    start,
    `SUMMARY:${icsText(entry.title)}`,
    ...(entry.detail ? [`DESCRIPTION:${icsText(entry.detail)}`] : []),
    ...(entry.place ? [`LOCATION:${icsText(entry.place)}`] : []),
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n');
}
export function downloadIcs(entry: Parameters<typeof buildIcs>[0]) {
  const url = URL.createObjectURL(
    new Blob([buildIcs(entry)], { type: 'text/calendar;charset=utf-8' }),
  );
  const link = document.createElement('a');
  link.href = url;
  link.download = `vivaprevencao-${entry.date}.ics`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
