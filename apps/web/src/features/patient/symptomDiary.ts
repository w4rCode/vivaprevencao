export interface SymptomEntry {
  id: string;
  symptom: string;
  onset: string;
  frequency: string;
  changes: string;
}

export function diaryText(entries: SymptomEntry[]) {
  return entries.map((entry, index) => [
    `${index + 1}. ${entry.symptom}`,
    `Início: ${entry.onset ? entry.onset.split('-').reverse().join('/') : 'não informado'}`,
    `Frequência: ${entry.frequency.trim() || 'não informada'}`,
    `Mudanças percebidas: ${entry.changes.trim() || 'não informadas'}`,
  ].join('\n')).join('\n\n');
}

export function summarySymptoms(notes: { symptoms: string; diary?: SymptomEntry[] }) {
  return [notes.symptoms.trim(), notes.diary?.length ? `Diário de sintomas\n${diaryText(notes.diary)}` : ''].filter(Boolean).join('\n\n');
}
