import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { diaryText, summarySymptoms, type SymptomEntry } from './diaryRecords';
import ConsultationSummary from './ConsultationSummary';
import { getPortalRecord } from './selectors';
import SymptomDiary from './SymptomDiary';

const diary: SymptomEntry[] = [
  {
    id: 'a',
    symptom: 'Sintoma fictício A',
    onset: '2026-12-01',
    frequency: 'À noite',
    changes: 'Ficou menos frequente',
  },
  { id: 'b', symptom: 'Sintoma fictício B', onset: '', frequency: '', changes: '' },
];
describe('diário integrado ao resumo', () => {
  it('inclui todos os registros, início desconhecido e mudanças sem inventar avaliação', () => {
    const text = diaryText(diary);
    expect(text).toContain('1. Sintoma fictício A');
    expect(text).toContain('Início: 01/12/2026');
    expect(text).toContain('Frequência: À noite');
    expect(text).toContain('Mudanças percebidas: Ficou menos frequente');
    expect(text).toContain('2. Sintoma fictício B');
    expect(text).toContain('Início: não informado');
    expect(summarySymptoms({ symptoms: 'Anotação livre', diary })).toBe(
      `Anotação livre\n\nDiário de sintomas\n${text}`,
    );
    expect(summarySymptoms({ symptoms: '  ' })).toBe('');
  });
  it('inclui o diário na impressão e no texto de compartilhamento, permitindo atualizar o relato', () => {
    const record = getPortalRecord(null);
    const html = renderToStaticMarkup(
      <ConsultationSummary
        {...record}
        unit="UBS de exemplo"
        entries={[]}
        notes={{ symptoms: '', questions: '', diary }}
        onNotes={() => {}}
        sent={{ symptoms: 'Relato anterior', questions: '' }}
        onSend={() => {}}
      />,
    );
    expect(html).toContain('Sintoma fictício A');
    expect(html).toContain('01/12/2026');
    expect(html).toContain('Atualizar relato enviado');
    expect(decodeURIComponent(html)).toContain('Diário de sintomas');
    expect(decodeURIComponent(html)).toContain('Mudanças percebidas: Ficou menos frequente');
  });
  it('mantém adicionar, editar e remover dentro da mesma seção e escapa o relato', () => {
    const html = renderToStaticMarkup(
      <SymptomDiary
        entries={[{ ...diary[0], symptom: '<script>exemplo</script>' }]}
        onChange={() => {}}
      />,
    );
    expect(html).toContain('Adicionar ao diário');
    expect(html).not.toContain('Use dados fictícios');
    expect(html).toContain('Editar registro:');
    expect(html).toContain('Remover registro:');
    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;script&gt;');
  });
});
