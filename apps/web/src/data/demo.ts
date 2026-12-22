import type { Patient, CareStatus, ExamEvent } from '../types';
import { maleNames, stories } from './stories';

// Fixed fictional scenario: no real identifiers, contacts, or clinical decisions.
export const REFERENCE_DATE = '2026-12-21';
export const units = [
  { id: 'flores', name: 'UBS Jardim das Flores', short: 'Jardim das Flores' },
  { id: 'esperanca', name: 'UBS Vila Esperança', short: 'Vila Esperança' },
  { id: 'clara', name: 'UBS Santa Clara', short: 'Santa Clara' },
];
const firstNames = [
  'Maria',
  'Ana',
  'José',
  'Luciana',
  'Carlos',
  'Helena',
  'Beatriz',
  'Paulo',
  'Sandra',
  'João',
  'Fernanda',
  'Rosa',
  'Marcos',
  'Cláudia',
  'Antônio',
  'Lúcia',
];
const lastNames = [
  'Silva',
  'Oliveira',
  'Santos',
  'Pereira',
  'Costa',
  'Almeida',
  'Ferreira',
  'Lima',
  'Rodrigues',
  'Gomes',
  'Ribeiro',
  'Carvalho',
  'Martins',
  'Souza',
  'Barbosa',
  'Rocha',
];
const exams = [
  'Mamografia',
  'Rastreamento do colo do útero',
  'Avaliação de rastreamento colorretal',
];
// What people without a longer story filled in, by exam. Fictional.
const reported: Record<string, string[][]> = {
  [exams[0]]: [['Dor em uma das mamas'], ['Saída de líquido pelo mamilo']],
  [exams[1]]: [['Sangramento fora da menstruação'], ['Dor na relação', 'Corrimento diferente']],
  [exams[2]]: [['Prisão de ventre há 1 mês'], ['Sangue nas fezes', 'Dor na barriga']],
};
export const statusLabels: Record<CareStatus, string> = {
  'em-dia': 'Em dia',
  atrasado: 'Acompanhamento atrasado',
  pendente: 'Aguardando exame',
  encaminhamento: 'Encaminhamento pendente',
};
export const patients: Patient[] = Array.from({ length: 248 }, (_, i) => {
  const id = `VP-${String(1001 + i)}`;
  const story = stories[id];
  const status: CareStatus =
    story?.status ??
    (i < 12 ? 'encaminhamento' : i < 44 ? 'atrasado' : i < 64 ? 'pendente' : 'em-dia');
  const name = `${firstNames[i % 16]} ${lastNames[Math.floor(i / 16)]}`;
  const male = maleNames.has(firstNames[i % 16]);
  const dueDate =
    status === 'atrasado'
      ? `2026-11-${String(1 + (i % 28)).padStart(2, '0')}`
      : `2026-12-${String(22 + (i % 8)).padStart(2, '0')}`;
  const updatedAt = `2026-${i % 4 === 0 ? '11' : '12'}-${String(1 + (i % 20)).padStart(2, '0')}`;
  const before = (days: number) => {
    const date = new Date(`${updatedAt}T12:00:00Z`);
    date.setUTCDate(date.getUTCDate() - days);
    return date.toISOString().slice(0, 10);
  };
  const exam = story?.exam ?? (male ? exams[2] : exams[Math.floor(i / 3) % 3]);
  return {
    id,
    story,
    symptoms: !story && status !== 'em-dia' && i % 3 === 2 ? reported[exam][i % 2] : [],
    name,
    initials: name
      .split(' ')
      .map((part) => part[0])
      .join(''),
    age: 35 + ((i * 7) % 40),
    unitId: units[i % 3].id,
    exam,
    status,
    dueDate,
    updatedAt,
    nextVisit: i % 13 === 0 ? `2026-12-${String(21 + (i % 3)).padStart(2, '0')}` : undefined,
    visitTime:
      i % 13 === 0
        ? `${String(8 + (i % 8)).padStart(2, '0')}:${i % 2 === 0 ? '00' : '30'}`
        : undefined,
    timeline: [
      {
        date: before(30),
        title: 'Acompanhamento iniciado',
        description: 'Plano de acompanhamento registrado pela equipe da unidade.',
        kind: 'completed',
      },
      {
        date: before(15),
        title:
          status === 'encaminhamento' ? 'Necessidade de avaliação registrada' : 'Exame registrado',
        description:
          status === 'encaminhamento'
            ? 'Profissional solicitou avaliação médica. O registro não representa um diagnóstico.'
            : 'Exame adicionado ao histórico.',
        kind: 'completed',
      },
      ...(status === 'encaminhamento'
        ? [
            {
              date: before(13),
              title: 'Comunicação registrada',
              description: 'Contato com o paciente registrado pela equipe.',
              kind: 'completed' as const,
            },
          ]
        : []),
      {
        date: updatedAt,
        title: status === 'em-dia' ? 'Acompanhamento atualizado' : statusLabels[status],
        description:
          status === 'em-dia'
            ? 'Nenhuma pendência registrada.'
            : `Próxima ação aguardando atualização da equipe responsável. Data prevista: ${dueDate.split('-').reverse().join('/')}.`,
        kind: status === 'em-dia' ? 'completed' : 'pending',
      },
    ],
  };
});

export const examEvents: ExamEvent[] = patients.flatMap((p, i) =>
  Array.from({ length: 2 + (i % 3) }, (_, j) => ({
    patientId: p.id,
    unitId: p.unitId,
    date: `2026-${String(7 + ((i * 7 + j * 2) % 6)).padStart(2, '0')}-${String(1 + ((i + j) % 20)).padStart(2, '0')}`,
    completedFollowup: (i + j) % 5 !== 0,
  })),
);

// Entry profiles reuse people from this fictional dataset; no credentials or authentication.
export const demoProfiles = {
  patient: { patientId: patients[0].id, name: patients[0].name, initials: patients[0].initials },
  team: { name: patients[1].name, initials: patients[1].initials },
};
