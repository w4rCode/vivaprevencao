import type { Gender } from '../entry/GenderField';

/** What a person sends from "Resumo para a UBS". Lives only in the memory of this page. */
export interface Report {
  id: string;
  patientId?: string;
  name: string;
  age: number;
  sex: string;
  gender?: Gender;
  place: string;
  symptoms: string;
  questions: string;
  seen: boolean;
}

export const lines = (text: string) =>
  text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
