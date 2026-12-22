import type { Gender } from '../entry/GenderField';
import type { SymptomEntry } from '../patient/diaryRecords';

/** What a person sends from "Resumo para a UBS". Lives only in the memory of this page. */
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
