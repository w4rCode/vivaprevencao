import type { Gender } from '../entry/GenderField';
import type { SymptomEntry } from '../patient/diaryRecords';

/** Relato que o paciente envia para a equipe. */
export interface Report {
  id: string;
  patientId?: string;
  name: string;
  age: number;
  sex: string;
  gender?: Gender;
  place: string;
  photo?: string;
  symptoms: string;
  diary?: SymptomEntry[];
  questions: string;
  seen: boolean;
}

export const lines = (text: string) =>
  text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
