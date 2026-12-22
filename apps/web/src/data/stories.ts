export interface ExamSession {
  date: string;
  exam: string;
  result: string;
  kind: 'completed' | 'pending';
}

import type { CareStatus } from '../types';

export interface PatientStory {
  status?: CareStatus;
  condition: string;
  cancer: boolean;
  exam: string;
  symptoms: string[];
  story: string;
  discovery: 'rastreamento' | 'sintoma';
  now: string;
  sessions: ExamSession[];
}

export const stories: Record<string, PatientStory> = {
  'VP-1003': {
    condition: 'Aumento benigno da próstata',
    cancer: false,
    exam: 'Avaliação urológica',
    symptoms: ['Jato de urina fraco', 'Acorda duas vezes à noite para urinar'],
    story:
      'José procurou a UBS porque o jato de urina estava mais fraco havia meses. Tinha medo de ser câncer, porque o pai teve a doença.',
    discovery: 'sintoma',
    now: 'Não é câncer. Aguarda consulta com urologista para tratar o aumento da próstata.',
    sessions: [
      {
        date: '2026-09-02',
        exam: 'Consulta na UBS',
        result: 'Sintomas registrados e exames pedidos.',
        kind: 'completed',
      },
      {
        date: '2026-09-20',
        exam: 'Exame de urina e ultrassom',
        result: 'Próstata aumentada, sem sinais de câncer.',
        kind: 'completed',
      },
      {
        date: '2027-01-14',
        exam: 'Consulta com urologista',
        result: 'Encaminhamento aguardando vaga.',
        kind: 'pending',
      },
    ],
  },
  'VP-1004': {
    condition: 'Câncer de mama em fase inicial',
    cancer: true,
    exam: 'Mamografia',
    symptoms: ['Nenhum: a lesão era pequena demais para sentir'],
    story:
      'Luciana faz a mamografia a cada 2 anos, como o SUS indica dos 50 aos 74 anos. Não sentia nada. O exame mostrou uma alteração e a UBS chamou para investigar.',
    discovery: 'rastreamento',
    now: 'Descoberto cedo. Cirurgia marcada no hospital de referência, com grande chance de cura.',
    sessions: [
      {
        date: '2026-08-11',
        exam: 'Mamografia de rastreamento',
        result: 'Alteração suspeita na mama esquerda.',
        kind: 'completed',
      },
      {
        date: '2026-09-03',
        exam: 'Ultrassom e biópsia',
        result: 'Câncer de mama em fase inicial.',
        kind: 'completed',
      },
      { date: '2026-12-29', exam: 'Cirurgia no hospital', result: 'Agendada.', kind: 'pending' },
    ],
  },
  'VP-1005': {
    condition: 'Câncer de intestino',
    cancer: true,
    exam: 'Teste FIT',
    symptoms: ['Cansaço que não passava', 'Anemia no exame de sangue'],
    story:
      'Carlos achava que o cansaço era da idade. No exame de sangue apareceu anemia, e o teste FIT, que procura sangue escondido nas fezes, deu positivo.',
    discovery: 'rastreamento',
    now: 'Em tratamento no hospital. A UBS acompanha as consultas e os exames de controle.',
    sessions: [
      {
        date: '2026-07-15',
        exam: 'Teste FIT',
        result: 'Positivo: sangue oculto nas fezes.',
        kind: 'completed',
      },
      {
        date: '2026-08-28',
        exam: 'Colonoscopia',
        result: 'Tumor no intestino grosso, biópsia feita.',
        kind: 'completed',
      },
      {
        date: '2026-09-30',
        exam: 'Cirurgia',
        result: 'Tumor retirado. Início da quimioterapia.',
        kind: 'completed',
      },
      { date: '2027-01-08', exam: 'Consulta de controle', result: 'Aguardando.', kind: 'pending' },
    ],
  },
  'VP-1006': {
    condition: 'Câncer do colo do útero',
    cancer: true,
    exam: 'Teste DNA-HPV',
    symptoms: ['Sangramento depois da menopausa', 'Corrimento com mau cheiro'],
    story:
      'Helena nunca tinha feito o exame preventivo. Só procurou a UBS quando teve sangramento, anos depois da menopausa.',
    discovery: 'sintoma',
    now: 'Encaminhada para radioterapia. Como foi descoberto tarde, o tratamento é mais longo.',
    sessions: [
      {
        date: '2026-10-06',
        exam: 'Consulta na UBS',
        result: 'Sangramento investigado, exame ginecológico feito.',
        kind: 'completed',
      },
      {
        date: '2026-10-21',
        exam: 'Biópsia',
        result: 'Câncer do colo do útero.',
        kind: 'completed',
      },
      {
        date: '2026-12-23',
        exam: 'Primeira sessão de radioterapia',
        result: 'Encaminhamento aguardando vaga.',
        kind: 'pending',
      },
    ],
  },
  'VP-1007': {
    status: 'em-dia',
    condition: 'Lesão pré-câncer no colo do útero, tratada',
    cancer: false,
    exam: 'Teste DNA-HPV',
    symptoms: ['Nenhum'],
    story:
      'Beatriz fez o teste DNA-HPV na UBS aos 37 anos. Deu positivo para um tipo de HPV de alto risco, e a colposcopia achou uma lesão que poderia virar câncer.',
    discovery: 'rastreamento',
    now: 'A lesão foi retirada antes de virar câncer. Novo teste em 1 ano.',
    sessions: [
      {
        date: '2026-06-18',
        exam: 'Teste DNA-HPV',
        result: 'Positivo para HPV 16.',
        kind: 'completed',
      },
      {
        date: '2026-07-22',
        exam: 'Colposcopia',
        result: 'Lesão precursora no colo do útero.',
        kind: 'completed',
      },
      {
        date: '2026-08-19',
        exam: 'Retirada da lesão',
        result: 'Feita no ambulatório, sem complicações.',
        kind: 'completed',
      },
      { date: '2027-08-19', exam: 'Novo teste DNA-HPV', result: 'Previsto.', kind: 'pending' },
    ],
  },
  'VP-1008': {
    condition: 'Suspeita de câncer de boca',
    cancer: false,
    exam: 'Avaliação da boca',
    symptoms: ['Ferida na lateral da língua há 3 semanas', 'Fuma há 20 anos'],
    story:
      'Paulo foi ao dentista da UBS por causa de um dente. O dentista viu uma ferida na língua que não sarava e pediu biópsia.',
    discovery: 'sintoma',
    now: 'Aguarda a biópsia. Também foi chamado para o grupo de tratamento do tabagismo.',
    sessions: [
      {
        date: '2026-11-25',
        exam: 'Consulta com dentista',
        result: 'Ferida suspeita na língua.',
        kind: 'completed',
      },
      {
        date: '2026-12-26',
        exam: 'Biópsia',
        result: 'Encaminhamento aguardando vaga.',
        kind: 'pending',
      },
    ],
  },
  'VP-1009': {
    status: 'em-dia',
    condition: 'Pólipos no intestino, retirados',
    cancer: false,
    exam: 'Teste FIT',
    symptoms: ['Nenhum'],
    story:
      'Sandra fez o teste FIT aos 51 anos, como manda o rastreamento. Deu positivo, e a colonoscopia achou dois pólipos.',
    discovery: 'rastreamento',
    now: 'Pólipos retirados na própria colonoscopia, sem câncer. Nova colonoscopia em 3 anos.',
    sessions: [
      { date: '2026-08-05', exam: 'Teste FIT', result: 'Positivo.', kind: 'completed' },
      {
        date: '2026-10-14',
        exam: 'Colonoscopia',
        result: 'Dois pólipos retirados, sem câncer.',
        kind: 'completed',
      },
    ],
  },
  'VP-1010': {
    condition: 'Nódulo no pulmão em investigação',
    cancer: false,
    exam: 'Investigação de tosse',
    symptoms: ['Tosse há 2 meses', 'Catarro com sangue', 'Fumante desde os 16 anos'],
    story:
      'João achou que a tosse era do cigarro. Quando viu sangue no catarro, procurou a UBS. O raio-x mostrou uma mancha.',
    discovery: 'sintoma',
    now: 'Tomografia mostrou um nódulo. Aguarda biópsia no hospital de referência.',
    sessions: [
      {
        date: '2026-10-30',
        exam: 'Raio-x do tórax',
        result: 'Mancha no pulmão direito.',
        kind: 'completed',
      },
      { date: '2026-11-19', exam: 'Tomografia', result: 'Nódulo de 2 cm.', kind: 'completed' },
      {
        date: '2026-12-22',
        exam: 'Biópsia',
        result: 'Encaminhamento aguardando vaga.',
        kind: 'pending',
      },
    ],
  },
  'VP-1011': {
    condition: 'Câncer de pele não melanoma',
    cancer: true,
    exam: 'Avaliação da pele',
    symptoms: ['Ferida no nariz que não cicatrizava há 2 meses', 'Trabalhou na roça por 30 anos'],
    story:
      'Fernanda tinha uma ferida pequena no nariz que sangrava e voltava. A agente comunitária viu na visita e marcou consulta.',
    discovery: 'sintoma',
    now: 'Tipo de câncer de pele com alta chance de cura. Retirada da lesão agendada.',
    sessions: [
      {
        date: '2026-11-04',
        exam: 'Consulta na UBS',
        result: 'Lesão suspeita no nariz.',
        kind: 'completed',
      },
      {
        date: '2026-11-27',
        exam: 'Dermatologista e biópsia',
        result: 'Carcinoma basocelular.',
        kind: 'completed',
      },
      { date: '2027-01-12', exam: 'Retirada da lesão', result: 'Agendada.', kind: 'pending' },
    ],
  },
  'VP-1012': {
    condition: 'Câncer de estômago',
    cancer: true,
    exam: 'Endoscopia',
    symptoms: ['Perdeu 8 kg sem fazer dieta', 'Estômago sempre cheio', 'Teve H. pylori'],
    story:
      'Rosa tratava uma "gastrite" havia um ano. Com a perda de peso, a equipe pediu endoscopia.',
    discovery: 'sintoma',
    now: 'Em quimioterapia antes da cirurgia. A família acompanha as consultas.',
    sessions: [
      {
        date: '2026-09-09',
        exam: 'Endoscopia',
        result: 'Lesão no estômago, biópsia feita.',
        kind: 'completed',
      },
      {
        date: '2026-09-24',
        exam: 'Resultado da biópsia',
        result: 'Câncer de estômago.',
        kind: 'completed',
      },
      {
        date: '2026-12-28',
        exam: 'Quimioterapia, 4ª sessão',
        result: 'Agendada.',
        kind: 'pending',
      },
    ],
  },
  'VP-1013': {
    condition: 'Câncer de testículo, tratado',
    cancer: true,
    exam: 'Acompanhamento após tratamento',
    symptoms: ['Caroço no testículo notado no banho'],
    story:
      'Marcos sentiu um caroço no banho e procurou a UBS na mesma semana. O ultrassom confirmou um tumor.',
    discovery: 'sintoma',
    now: 'Operado e curado. Está atrasado na consulta de controle do mês passado.',
    sessions: [
      {
        date: '2026-03-10',
        exam: 'Ultrassom',
        result: 'Tumor no testículo direito.',
        kind: 'completed',
      },
      {
        date: '2026-04-02',
        exam: 'Cirurgia',
        result: 'Testículo retirado, sem sinal de espalhamento.',
        kind: 'completed',
      },
      {
        date: '2026-11-15',
        exam: 'Consulta de controle',
        result: 'Não compareceu.',
        kind: 'pending',
      },
    ],
  },
  'VP-1014': {
    status: 'em-dia',
    condition: 'Nódulo na tireoide em acompanhamento',
    cancer: false,
    exam: 'Ultrassom da tireoide',
    symptoms: ['Caroço no pescoço percebido no espelho'],
    story:
      'Cláudia viu um caroço no pescoço ao se olhar no espelho. A punção mostrou um nódulo benigno.',
    discovery: 'sintoma',
    now: 'Não é câncer. Repete o ultrassom uma vez por ano.',
    sessions: [
      { date: '2026-05-12', exam: 'Ultrassom', result: 'Nódulo de 1,5 cm.', kind: 'completed' },
      { date: '2026-06-03', exam: 'Punção', result: 'Benigno.', kind: 'completed' },
      { date: '2027-05-12', exam: 'Novo ultrassom', result: 'Previsto.', kind: 'pending' },
    ],
  },
  'VP-1015': {
    status: 'em-dia',
    condition: 'Linfoma não Hodgkin',
    cancer: true,
    exam: 'Investigação de ínguas',
    symptoms: ['Ínguas no pescoço que não sumiam', 'Febre à noite', 'Suor noturno'],
    story:
      'Antônio teve ínguas no pescoço por mais de um mês, com febre e suor à noite. A UBS pediu exames e encaminhou ao hematologista.',
    discovery: 'sintoma',
    now: 'Em quimioterapia, com boa resposta até agora.',
    sessions: [
      {
        date: '2026-07-01',
        exam: 'Exames de sangue',
        result: 'Alterações que pediram investigação.',
        kind: 'completed',
      },
      {
        date: '2026-07-29',
        exam: 'Biópsia da íngua',
        result: 'Linfoma não Hodgkin.',
        kind: 'completed',
      },
      {
        date: '2026-12-30',
        exam: 'Quimioterapia, 6ª sessão',
        result: 'Agendada.',
        kind: 'pending',
      },
    ],
  },
  'VP-1017': {
    condition: 'Câncer de mama avançado',
    cancer: true,
    exam: 'Mamografia',
    symptoms: ['Caroço fixo na mama', 'Pele com aspecto de casca de laranja', 'Íngua na axila'],
    story:
      'Maria Oliveira não fazia mamografia havia 6 anos. Sentiu um caroço, mas esperou meses para procurar a UBS.',
    discovery: 'sintoma',
    now: 'Descoberto tarde, já com íngua na axila. Em tratamento no hospital de referência.',
    sessions: [
      { date: '2020-05-14', exam: 'Última mamografia', result: 'Normal.', kind: 'completed' },
      {
        date: '2026-08-20',
        exam: 'Mamografia e ultrassom',
        result: 'Tumor de 4 cm e íngua na axila.',
        kind: 'completed',
      },
      { date: '2026-09-10', exam: 'Biópsia', result: 'Câncer de mama.', kind: 'completed' },
      { date: '2026-12-24', exam: 'Quimioterapia', result: 'Agendada.', kind: 'pending' },
    ],
  },
  'VP-1021': {
    condition: 'Câncer de esôfago',
    cancer: true,
    exam: 'Endoscopia',
    symptoms: [
      'Dificuldade para engolir carne e pão',
      'Perdeu peso',
      'Toma chimarrão bem quente todo dia',
    ],
    story:
      'Carlos Oliveira começou a ter dificuldade para engolir comida sólida. Em poucos meses, até a sopa ficou difícil.',
    discovery: 'sintoma',
    now: 'Em radioterapia e quimioterapia. A nutricionista da UBS acompanha a alimentação.',
    sessions: [
      {
        date: '2026-10-02',
        exam: 'Endoscopia',
        result: 'Tumor no esôfago, biópsia feita.',
        kind: 'completed',
      },
      {
        date: '2026-10-16',
        exam: 'Resultado da biópsia',
        result: 'Câncer de esôfago.',
        kind: 'completed',
      },
      { date: '2027-01-05', exam: 'Consulta de controle', result: 'Agendada.', kind: 'pending' },
    ],
  },
};

export const maleNames = new Set(['José', 'Carlos', 'Paulo', 'João', 'Marcos', 'Antônio']);
