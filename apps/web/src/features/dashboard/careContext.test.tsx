import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { patients } from '../../data/demo';
import { careContext } from './careContext';
import NewPatientDialog from './NewPatientDialog';
import ClosePatient from './ClosePatient';
import PatientAgenda from '../patient/PatientAgenda';

describe('contexto fictício e ações de manutenção', () => {
  it('distingue informação ausente de ausência de sintomas', () => {
    const base = { ...patients[77], story: undefined, symptoms: [] };
    expect(careContext({ ...base, status: 'em-dia' }).label).toContain('Sem sintomas relatados');
    expect(careContext({ ...base, status: 'atrasado' }).label).toBe(
      'Informação de sintomas não atualizada',
    );
    expect(careContext({ ...base, status: 'pendente' }).label).toBe(
      'Sintomas ainda não registrados',
    );
    const reported = careContext({ ...base, symptoms: ['Relato fictício de desconforto'] });
    expect(reported.text).toContain('Relato fictício de desconforto');
    expect(reported.text).toContain('Não há diagnóstico definido');
  });
  it('abre edição com valores do paciente e permite editar ou apagar encerramento', () => {
    const patient = patients[0];
    const html = renderToStaticMarkup(
      <NewPatientDialog initialPatient={patient} count={0} onClose={() => {}} onSave={() => {}} />,
    );
    expect(html).toContain('Editar paciente');
    expect(html).toContain(patient.name);
    expect(html).toContain('Salvar alterações');
    const closed = renderToStaticMarkup(
      <ClosePatient
        name={patient.name}
        closing={{ kind: 'concluido', reason: 'Motivo fictício' }}
        onChange={() => {}}
      />,
    );
    expect(closed).toContain('Editar encerramento');
    expect(closed).toContain('Apagar encerramento');
  });
  it('oferece editar e apagar apenas para lembretes criados, preservando registros da unidade', () => {
    const html = renderToStaticMarkup(
      <PatientAgenda
        entries={[
          { id: 'r1', date: '2026-12-25', title: 'Lembrete fictício', upcoming: true },
          { date: '2026-12-26', title: 'Consulta da unidade', upcoming: true },
        ]}
        onEdit={() => {}}
        onDelete={() => {}}
      />,
    );
    expect(html).toContain('Editar lembrete: Lembrete fictício');
    expect(html).toContain('Apagar lembrete: Lembrete fictício');
    expect(html).not.toContain('Editar lembrete: Consulta da unidade');
  });
});
