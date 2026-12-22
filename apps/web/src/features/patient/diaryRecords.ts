export type Level = 1 | 2 | 3;
export const levelLabels: Record<Level, string> = { 1: 'Leve', 2: 'Médio', 3: 'Forte' };

export interface SymptomEntry {
  id: string;
  symptom: string;
  onset: string;
  frequency: string;
  changes: string;
  /** Day it happened, and how much it bothered, both told by the person. */
  day?: string;
  level?: Level;
}

export const brDate = (value: string) => value.split('-').reverse().join('/');

export function diaryText(entries: SymptomEntry[]) {
  return entries
    .map((entry, index) =>
      entry.day
        ? [
            `${index + 1}. ${brDate(entry.day)}: ${entry.symptom}${
              entry.level ? ` (${levelLabels[entry.level].toLowerCase()})` : ''
            }`,
            entry.changes.trim(),
            entry.onset && `Começou em ${brDate(entry.onset)}`,
            entry.frequency.trim() && `Frequência: ${entry.frequency.trim()}`,
          ]
            .filter(Boolean)
            .join('. ')
        : [
            `${index + 1}. ${entry.symptom}`,
            `Início: ${entry.onset ? brDate(entry.onset) : 'não informado'}`,
            `Frequência: ${entry.frequency.trim() || 'não informada'}`,
            `Mudanças percebidas: ${entry.changes.trim() || 'não informadas'}`,
          ].join('\n'),
    )
    .join('\n\n');
}

export function summarySymptoms(notes: { symptoms: string; diary?: SymptomEntry[] }) {
  return [
    notes.symptoms.trim(),
    notes.diary?.length ? `Diário de sintomas\n${diaryText(notes.diary)}` : '',
  ]
    .filter(Boolean)
    .join('\n\n');
}

/** Symptoms by how often they were written down, most frequent first. */
export function symptomCounts(entries: SymptomEntry[]) {
  const counts = new Map<string, number>();
  for (const { symptom } of entries) counts.set(symptom, (counts.get(symptom) ?? 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1]);
}

/** From this many notes on the same day, the diary turns black and suggests seeking care. */
export const ALERT_COUNT = 5;
/** Strong symptoms weigh more: this many on the same day already ask for care. */
export const STRONG_COUNT = 3;

const SERIOUS =
  /sangr|sangue|hemorragia|falta de ar|dificuldade (para|de) respirar|desmai|convuls|dor (muito )?(forte )?no peito|confusao mental/;

/** Symptoms that should be seen by a professional even when they happen once. */
export const isSerious = (symptom: string) => {
  const text = symptom
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
  return SERIOUS.test(text) && !/^(sem|nenhum)\b/.test(text);
};

export interface AlertDay {
  day: string;
  count: number;
  strong: number;
  /** Names of the serious symptoms of the day. */
  serious: string[];
}

function alertOf(day: string, list: SymptomEntry[]): AlertDay | null {
  const serious = [...new Set(list.map(({ symptom }) => symptom).filter(isSerious))];
  const strong = list.filter(({ level }) => level === 3).length;
  return serious.length > 0 || list.length >= ALERT_COUNT || strong >= STRONG_COUNT
    ? { day, count: list.length, strong, serious }
    : null;
}

/** 0 (nothing) to 6 grows with every symptom and how strong it was; 7 is the alert day. */
export const shadeOf = (list: SymptomEntry[] = []) =>
  alertOf('', list)
    ? 7
    : Math.min(
        6,
        list.reduce((sum, { level = 1 }) => sum + level, 0),
      );

/** Days that ask for care, latest first. */
export function alertDays(entries: SymptomEntry[]) {
  const days = new Map<string, SymptomEntry[]>();
  for (const entry of entries)
    if (entry.day) days.set(entry.day, [...(days.get(entry.day) ?? []), entry]);
  return [...days]
    .map(([day, list]) => alertOf(day, list))
    .filter((alert) => alert !== null)
    .sort((a, b) => b.day.localeCompare(a.day));
}

/** The alert to show after saving: a day that just reached it, or a new serious symptom. */
export function newAlert(before: SymptomEntry[], after: SymptomEntry[], day: string) {
  const alert = alertDays(after).find((item) => item.day === day);
  const old = alertDays(before).find((item) => item.day === day);
  if (!alert) return null;
  const fresh = after.some(
    (entry) =>
      entry.day === day &&
      isSerious(entry.symptom) &&
      !before.some((b) => b.id === entry.id && b.day === day && b.symptom === entry.symptom),
  );
  return !old || fresh ? alert : null;
}

export const addDays = (day: string, amount: number) => {
  const date = new Date(`${day}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + amount);
  return date.toISOString().slice(0, 10);
};

/** 53 weeks, Sunday to Saturday, ending in the week of the last day. */
export function calendarWeeks(end: string) {
  const start = addDays(end, -new Date(`${end}T12:00:00Z`).getUTCDay() - 52 * 7);
  return Array.from({ length: 53 }, (_, week) =>
    Array.from({ length: 7 }, (_, day) => addDays(start, week * 7 + day)),
  );
}
