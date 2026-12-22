import type { Patient } from '../../types';
import { describe, expect, it } from 'vitest';
import { patients } from '../../data/demo';
import { byUrgency, examsOf, symptomsOf, urgencyOf, mixedByUrgency } from './intake';

const find = (id: string) => patients.find((p) => p.id === id)!;
const report = {
  id: 'VP-1001',
  patientId: 'VP-1001',
  name: 'Maria Silva',
  age: 35,
  sex: 'Feminino',
  place: '',
  symptoms: 'Caroço na mama',
  questions: '',
  seen: false,
};

describe('o que cada paciente preencheu', () => {
  it('mostra sintomas, exames e urgência na lista', () => {
    expect(symptomsOf(find('VP-1010'))).toContain('Catarro com sangue');
    expect(examsOf(find('VP-1010')).map((e) => [e.name, e.done])).toEqual([
      ['Tomografia', true],
      ['Biópsia', false],
    ]);
    expect(urgencyOf(find('VP-1010'))).toBe('alta');
    expect(patients.every((p) => examsOf(p).length > 0)).toBe(true);
  });
  it('não conta "Nenhum" como sintoma', () => {
    expect(symptomsOf(find('VP-1004'))).toEqual([]);
  });
  it('sobe a urgência quando a pessoa envia um relato', () => {
    expect(urgencyOf(find('VP-1001'))).toBe('media');
    expect(urgencyOf(find('VP-1001'), report)).toBe('alta');
    expect([...patients].sort(byUrgency([report]))[0].id).toBe('VP-1001');
  });
});

describe('lista curta de acompanhamentos', () => {
  const levels = (list: Patient[]) => list.map((patient) => urgencyOf(patient));
  it('mostra 3 páginas com urgência alta, média e baixa, nessa ordem', () => {
    const list = mixedByUrgency(patients, []);
    expect(levels(list)).toEqual([
      ...Array(5).fill('alta'),
      ...Array(5).fill('media'),
      ...Array(5).fill('baixa'),
    ]);
  });
  it('completa com os outros níveis quando falta um e não repete ninguém', () => {
    const open = patients.filter((patient) => patient.status !== 'em-dia');
    const list = mixedByUrgency(open, []);
    expect(new Set(list.map((patient) => patient.id)).size).toBe(15);
    expect(levels(list)).not.toContain('baixa');
    expect(mixedByUrgency(patients.slice(0, 4), [])).toHaveLength(4);
    expect(mixedByUrgency([], [])).toEqual([]);
  });
});
