import { describe, expect, it } from 'vitest';
import { examEvents, patients } from '../../data/demo';
import { csvCell, getMetrics, searchPatients, selectExamEvents, selectPatients } from './selectors';

describe('coerência do dashboard', () => {
  it('reconcilia prioridades e pacientes sem pendência com o total', () => {
    const m = getMetrics(patients);
    expect(m.total).toBe(248);
    expect(m.examsPending).toBe(50);
    expect(m.referrals).toBe(10);
    expect(m.upToDate + m.examsPending + m.referrals).toBe(m.total);
    expect(m.overdue).toBeLessThanOrEqual(m.examsPending);
  });
  it('combina unidade e período e restringe eventos ao mesmo recorte', () => {
    const filters = { unitId: 'flores', days: 7 };
    const cohort = selectPatients(patients, filters);
    expect(cohort.length).toBeGreaterThan(0);
    expect(cohort.every((p) => p.unitId === 'flores' && p.updatedAt >= '2026-12-15')).toBe(true);
    const events = selectExamEvents(examEvents, filters, cohort);
    expect(
      events.every(
        (e) =>
          e.unitId === 'flores' &&
          e.date >= '2026-12-15' &&
          e.date <= '2026-12-21' &&
          cohort.some((p) => p.id === e.patientId),
      ),
    ).toBe(true);
    expect(selectPatients(patients, { unitId: 'inexistente', days: 180 })).toEqual([]);
  });
  it('retorna zero para percentual sem pacientes e soma as unidades', () => {
    expect(getMetrics([]).rate).toBe(0);
    const total = ['flores', 'esperanca', 'clara'].reduce(
      (sum, unitId) => sum + getMetrics(selectPatients(patients, { unitId, days: 180 })).total,
      0,
    );
    expect(total).toBe(getMetrics(patients).total);
  });
  it('busca sem distinção de acentos, por nome e identificador', () => {
    expect(searchPatients(patients, ' JOSE ').length).toBeGreaterThan(0);
    expect(searchPatients(patients, 'VP-1001').map((p) => p.id)).toEqual(['VP-1001']);
  });
  it('protege fórmulas e aspas na exportação CSV', () => {
    expect(csvCell('=2+2')).toBe('"\'=2+2"');
    expect(csvCell('UBS "Teste"')).toBe('"UBS ""Teste"""');
  });
});
