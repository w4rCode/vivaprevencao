import type { Filters, Patient, ExamEvent } from '../../types';
import { REFERENCE_DATE } from '../../data/demo';

export function cutoffDate(days: number) {
  const date = new Date(`${REFERENCE_DATE}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() - days + 1);
  return date.toISOString().slice(0, 10);
}
export function selectPatients(data: Patient[], filters: Filters) {
  const cutoff = cutoffDate(filters.days);
  return data.filter(
    (p) =>
      (filters.unitId === 'all' || p.unitId === filters.unitId) &&
      p.updatedAt >= cutoff &&
      p.updatedAt <= REFERENCE_DATE,
  );
}
export function getMetrics(data: Patient[]) {
  const total = data.length;
  const upToDate = data.filter((p) => p.status === 'em-dia').length;
  return {
    total,
    upToDate,
    rate: total ? (upToDate / total) * 100 : 0,
    examsPending: data.filter((p) => p.status === 'atrasado' || p.status === 'pendente').length,
    overdue: data.filter((p) => p.status === 'atrasado').length,
    referrals: data.filter((p) => p.status === 'encaminhamento').length,
  };
}
export function searchPatients(data: Patient[], query: string) {
  const normalize = (v: string) =>
    v
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();
  const term = normalize(query.trim());
  return data.filter((p) =>
    normalize(
      [p.name, p.id, p.exam, ...(p.story?.symptoms ?? p.symptoms ?? [])].join(' '),
    ).includes(term),
  );
}
export function selectExamEvents(events: ExamEvent[], filters: Filters, cohort: Patient[]) {
  const ids = new Set(cohort.map((p) => p.id));
  return events.filter(
    (e) => ids.has(e.patientId) && e.date >= cutoffDate(filters.days) && e.date <= REFERENCE_DATE,
  );
}
export function csvCell(value: string) {
  // Neutralize spreadsheet formulas even if the current dataset is fictional.
  const safe = /^[=+@\-\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replaceAll('"', '""')}"`;
}
export function formatDate(value: string) {
  return new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short' })
    .format(new Date(`${value}T12:00:00Z`))
    .replace('.', '');
}
