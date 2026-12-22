import { describe, expect, it } from 'vitest';
import { demoProfiles, patients } from '../../data/demo';
import { getPatientDemo, getPortalRecord } from './selectors';

describe('área do paciente demonstrativo', () => {
  it('usa pessoas já existentes na base fictícia', () => {
    expect(
      patients.some(
        (p) => p.id === demoProfiles.patient.patientId && p.name === demoProfiles.patient.name,
      ),
    ).toBe(true);
    expect(patients.some((p) => p.name === demoProfiles.team.name)).toBe(true);
  });
  it('seleciona somente exames da pessoa escolhida', () => {
    const record = getPatientDemo(demoProfiles.patient.patientId)!;
    expect(record.patient.id).toBe(demoProfiles.patient.patientId);
    expect(record.exams.length).toBeGreaterThan(0);
    expect(record.exams.every((exam) => exam.patientId === record.patient.id)).toBe(true);
    expect(record.exams.map((exam) => exam.date)).toEqual(
      record.exams
        .map((exam) => exam.date)
        .sort()
        .reverse(),
    );
  });
  it('não troca para outra pessoa quando o identificador não existe', () => {
    expect(getPatientDemo('inexistente')).toBeNull();
  });
  it('mantém visitante separado mesmo se o nome coincidir com uma pessoa fictícia', () => {
    const record = getPortalRecord({
      name: demoProfiles.patient.name,
      age: 60,
      role: 'patient',
      place: { city: 'Contagem', uf: 'MG' },
    });
    expect(record.isExample).toBe(false);
    expect(record.patient.id).not.toBe(demoProfiles.patient.patientId);
    expect(record.patient.age).toBe(60);
    expect(record.exams).toEqual([]);
    expect(record.patient.timeline).toEqual([]);
    expect(record.patient.nextVisit).toBeUndefined();
    expect(record.patient.story).toBeUndefined();
    expect(record.patient.unitId).toBe('');
  });
  it('mantém os registros fictícios no modo de exemplo', () => {
    const record = getPortalRecord(null);
    expect(record.isExample).toBe(true);
    expect(record.patient.id).toBe(demoProfiles.patient.patientId);
    expect(record.exams.length).toBeGreaterThan(0);
  });
});
