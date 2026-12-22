import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import DemoApp from './DemoApp';
import PatientPortal from './features/patient/PatientPortal';
import { demoProfiles } from './data/demo';
import { emptyNotes } from './features/patient/ConsultationSummary';

const shared = { reports: [], onReport: () => {}, notes: emptyNotes, onNotes: () => {} };

describe('entrada estática de demonstração', () => {
  it('começa pelas perguntas, com opção de visitante e sem pedir credenciais', () => {
    const html = renderToStaticMarkup(<DemoApp />);
    expect(html).toContain('Como podemos te chamar?');
    expect(html).toContain('Pergunta 1 de 4');
    expect(html).toContain('Entrar como visitante');
    expect(html).not.toMatch(/type="(password|email)"|CPF|senha/i);
  });
  it('usa o nome, a idade e a cidade respondidos', () => {
    const visitor = {
      name: 'Ana',
      age: 52,
      place: { city: 'Contagem', uf: 'MG' },
      role: 'patient' as const,
    };
    const html = renderToStaticMarkup(
      <PatientPortal onExit={() => {}} visitor={visitor} {...shared} />,
    );
    expect(html).toContain('Olá, Ana.');
    expect(html).not.toContain(demoProfiles.patient.name.split(' ')[0] + '.');
    expect(html).toContain('Seu perfil começa vazio');
    expect(html).not.toContain('O encaminhamento está pendente');
    expect(html).not.toContain('Retorno de acompanhamento');
    expect(html).not.toContain('UBS Jardim das Flores');
  });
  it('mostra somente o perfil do paciente e permite sair', () => {
    const html = renderToStaticMarkup(<PatientPortal onExit={() => {}} {...shared} />);
    expect(html).toContain(`Olá, ${demoProfiles.patient.name.split(' ')[0]}`);
    expect(html).not.toContain(demoProfiles.team.name);
    expect(html).toContain('Sair');
    expect(html).toContain('Perfil fictício de');
    expect(html).toContain('Exames e consultas');
    expect(html).toContain('Seu próximo passo');
    expect(html).not.toContain('Próxima ação');
  });
});
