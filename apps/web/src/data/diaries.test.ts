import { describe, expect, it } from 'vitest';
import { patients, REFERENCE_DATE } from './demo';
import { demoDiary, diaryOf } from './diaries';
import { reportSymptoms, symptomsOf } from '../features/dashboard/intake';
import {
  alertDays,
  isSerious,
  newAlert,
  calendarWeeks,
  shadeOf,
  diaryText,
  symptomCounts,
} from '../features/patient/diaryRecords';

describe('symptom diaries', () => {
  it('gives a diary to everyone who reported symptoms and to nobody else', () => {
    for (const patient of patients)
      expect(diaryOf(patient.id).length > 0, patient.id).toBe(symptomsOf(patient).length > 0);
  });

  it('keeps every note inside the calendar, with unique ids', () => {
    const first = calendarWeeks(REFERENCE_DATE)[0][0];
    const all = [...demoDiary, ...patients.flatMap((patient) => diaryOf(patient.id))];
    for (const entry of all) {
      expect(entry.day! >= first && entry.day! <= REFERENCE_DATE, entry.id).toBe(true);
      expect([1, 2, 3]).toContain(entry.level);
    }
    expect(new Set(all.map((entry) => entry.id)).size).toBe(all.length);
  });

  it('builds 53 weeks from Sunday to Saturday, ending in the current week', () => {
    const weeks = calendarWeeks('2026-12-21');
    expect(weeks).toHaveLength(53);
    expect(new Date(`${weeks[0][0]}T12:00:00Z`).getUTCDay()).toBe(0);
    expect(weeks[52]).toContain('2026-12-21');
    expect(new Set(weeks.flat()).size).toBe(371);
  });

  const note = (id: number, symptom = 'Enjoo', level: 1 | 3 = 1) => ({
    id: String(id),
    day: '2026-12-10',
    symptom,
    level,
    changes: '',
    onset: '',
    frequency: '',
  });

  it('darkens with every symptom and turns black at 5 on the same day', () => {
    const list = Array.from({ length: 6 }, (_, i) => note(i));
    expect(list.map((_, i) => shadeOf(list.slice(0, i)))).toEqual([0, 1, 2, 3, 4, 7]);
    expect(alertDays(list.slice(0, 4))).toEqual([]);
    expect(alertDays(list.slice(0, 5))).toMatchObject([{ day: '2026-12-10', count: 5 }]);
    expect(alertDays([...list.slice(0, 4), { ...note(9), day: '2026-12-11' }])).toEqual([]);
  });

  it('weighs how serious the symptoms are', () => {
    expect(shadeOf([note(1, 'Enjoo', 3), note(2, 'Dor', 3)])).toBe(6);
    expect(alertDays([1, 2, 3].map((i) => note(i, 'Dor', 3)))).toHaveLength(1);
    for (const symptom of ['Sangramento', 'Catarro com sangue', 'falta de ar', 'Dor no peito'])
      expect(alertDays([note(1, symptom)]), symptom).toMatchObject([{ serious: [symptom] }]);
    for (const symptom of ['Dor na mama', 'Sem sangramento', 'Febre', 'Cansaço'])
      expect(isSerious(symptom), symptom).toBe(false);
  });

  it('warns once per day, and again only for a new serious symptom', () => {
    const five = [1, 2, 3, 4, 5].map((i) => note(i));
    const day = '2026-12-10';
    expect(newAlert(five.slice(0, 4), five, day)).not.toBeNull();
    expect(newAlert(five, [...five, note(6)], day)).toBeNull();
    const bleeding = [...five, note(7, 'Sangramento')];
    expect(newAlert(five, bleeding, day)?.serious).toEqual(['Sangramento']);
    expect(newAlert(bleeding, [...bleeding, note(8)], day)).toBeNull();
  });

  it('writes one line per day and counts what repeats', () => {
    const entry = (day: string, symptom: string) => ({
      id: day,
      day,
      symptom,
      level: 3 as const,
      changes: '2 vezes',
      onset: '',
      frequency: '',
    });
    const diary = [entry('2026-12-01', 'Vômito'), entry('2026-12-02', 'Febre')];
    expect(diaryText(diary)).toContain('1. 01/12/2026: Vômito (forte). 2 vezes');
    expect(symptomCounts([...diary, entry('2026-12-03', 'Febre')])[0]).toEqual(['Febre', 2]);
    expect(reportSymptoms({ symptoms: '', diary })).toEqual(['Vômito', 'Febre']);
    expect(reportSymptoms({ symptoms: 'Tosse', diary })).toEqual(['Tosse']);
  });
});
