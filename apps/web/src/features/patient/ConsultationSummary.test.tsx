import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import ConsultationSummary from './ConsultationSummary';
import { getPortalRecord } from './selectors';
import DemoNotice from '../../components/DemoNotice';

describe('resumo para consulta', () => {
  it('transcreve todos os sintomas e dúvidas sem interpretar ou executar HTML', () => {
    const record = getPortalRecord({
      name: 'Pessoa de teste',
      age: 50,
      role: 'patient',
      place: { city: 'Contagem', uf: 'MG' },
    });
    const symptoms = 'Sintoma de exemplo um\nSintoma de exemplo dois\n<script>teste</script>';
    const html = renderToStaticMarkup(
      <ConsultationSummary
        {...record}
        unit="Unidade a confirmar"
        entries={[]}
        notes={{ symptoms, questions: 'O que preciso levar?' }}
        onNotes={() => {}}
      />,
    );
    expect(html).toContain('Sintoma de exemplo um\nSintoma de exemplo dois');
    expect(html).toContain('&lt;script&gt;teste&lt;/script&gt;');
    expect(html).not.toContain('<script>');
    expect(html).toContain('O que preciso levar?');
    expect(html).toContain('Nenhum exame registrado neste perfil');
    expect(html).not.toContain('Maria Silva');
    expect(html).toContain('Imprimir ou salvar em PDF');
    expect(html).toContain('sem interpretação automática');
  });
  it('identifica registros de exemplo e preserva o aviso na impressão', () => {
    const record = getPortalRecord(null);
    const html = renderToStaticMarkup(
      <ConsultationSummary
        {...record}
        unit="UBS fictícia"
        entries={[]}
        notes={{ symptoms: '', questions: '' }}
        onNotes={() => {}}
      />,
    );
    expect(html).toContain('Maria Silva');
    expect(html).toContain('Exames registrados · fictícios');
    expect(html).toContain('demonstração com dados fictícios');
    expect(renderToStaticMarkup(<DemoNotice />)).toContain('Sem vínculo com prontuários reais');
  });
});
