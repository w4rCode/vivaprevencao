import { examEvents, REFERENCE_DATE } from '../../data/demo';
import type { Patient } from '../../types';
import { lines, type Report } from '../reports/types';
import { symptomCounts } from '../patient/diaryRecords';

export type Urgency = 'alta' | 'media' | 'baixa';
export const urgencyLabels: Record<Urgency, string> = {
  alta: 'Alta',
  media: 'Média',
  baixa: 'Baixa',
};
const order: Record<Urgency, number> = { alta: 0, media: 1, baixa: 2 };

const lastExam = new Map<string, string>();
for (const event of examEvents)
  if (event.date <= REFERENCE_DATE && event.date > (lastExam.get(event.patientId) ?? ''))
    lastExam.set(event.patientId, event.date);

/** Free text first; when only the diary was filled in, what appears most in it. */
export function reportSymptoms({ symptoms, diary = [] }: Pick<Report, 'symptoms' | 'diary'>) {
  const written = lines(symptoms);
  return written.length
    ? written
    : symptomCounts(diary)
        .slice(0, 3)
        .map(([name]) => name);
}

/** What the person filled in: symptoms only, without "Nenhum…" placeholders. */
export function symptomsOf(patient: Patient, report?: Report) {
  const sent = report ? reportSymptoms(report) : [];
  if (sent.length) return sent;
  return (patient.story?.symptoms ?? patient.symptoms ?? []).filter((s) => !/^nenhum/i.test(s));
}

export interface ExamItem {
  name: string;
  date: string;
  done: boolean;
}
/** Latest exam done and the next one waiting. */
export function examsOf(patient: Patient): ExamItem[] {
  const sessions = patient.story?.sessions ?? [];
  if (sessions.length) {
    const done = sessions.filter((s) => s.kind === 'completed').at(-1);
    const next = sessions.find((s) => s.kind === 'pending');
    return [done, next].flatMap((s) =>
      s ? [{ name: s.exam, date: s.date, done: s.kind === 'completed' }] : [],
    );
  }
  const last = lastExam.get(patient.id);
  return [
    ...(last ? [{ name: patient.exam, date: last, done: true }] : []),
    ...(patient.status !== 'em-dia'
      ? [{ name: patient.exam, date: patient.dueDate, done: false }]
      : []),
  ];
}

/** Order of the queue, not a medical classification: symptom + open step, one of them, none. */
export function urgencyOf(patient: Patient, report?: Report): Urgency {
  const felt = symptomsOf(patient, report).length > 0;
  const open = patient.status !== 'em-dia';
  return felt && open ? 'alta' : felt || open ? 'media' : 'baixa';
}
export const byUrgency = (reports: Report[]) => (a: Patient, b: Patient) =>
  order[urgencyOf(a, reportOf(reports, a))] - order[urgencyOf(b, reportOf(reports, b))];
/** Rows per page and how many people the list shows without a search: 3 short pages. */
export const PAGE_SIZE = 5;
export const LIST_LIMIT = PAGE_SIZE * 3;

/** Shares the list evenly between high, medium and low urgency, most urgent first. */
export function mixedByUrgency(people: Patient[], reports: Report[], limit = LIST_LIMIT) {
  const groups = (['alta', 'media', 'baixa'] as const).map((level) =>
    people.filter((patient) => urgencyOf(patient, reportOf(reports, patient)) === level),
  );
  const take = [0, 0, 0];
  let left = Math.min(limit, people.length);
  while (left > 0)
    groups.forEach((group, i) => {
      if (left > 0 && take[i] < group.length) {
        take[i]++;
        left--;
      }
    });
  return groups.flatMap((group, i) => group.slice(0, take[i]));
}
export const reportOf = (reports: Report[], patient: Patient) =>
  reports.find((report) => report.patientId === patient.id);
