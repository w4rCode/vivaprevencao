// Regras transcritas de fontes oficiais, consultadas em 21/12/2026. Ver docs/fontes-prevencao.md.
export type Sex = 'feminino' | 'masculino';
export type Moment = 'agora' | 'conversar' | 'depois';
export interface ScreeningExam {
  id: string;
  kind: 'exame' | 'vacina';
  name: string;
  prevents: string;
  ages: string;
  agesUnit?: string;
  frequency: string;
  about: string;
  link: string;
  source: string;
  moment: (age: number, sex: Sex) => { moment: Moment; reason: string } | null;
}

const inca = 'https://www.gov.br/inca/pt-br/assuntos';
const saude = 'https://www.gov.br/saude/pt-br/assuntos';

export const screeningExams: ScreeningExam[] = [
  {
    id: 'dna-hpv',
    kind: 'exame',
    name: 'Teste DNA-HPV',
    prevents: 'Câncer do colo do útero',
    ages: '25–64',
    frequency: 'A cada 5 anos, se o resultado for negativo',
    about:
      'Encontra o vírus HPV antes que ele cause lesões. Onde o teste ainda não chegou, a unidade faz o Papanicolau.',
    link: `${inca}/cancer/tipos/colo-do-utero/versao-para-populacao`,
    source: 'INCA',
    moment: (age, sex) => {
      if (sex !== 'feminino' || age > 64) return null;
      if (age < 25) return { moment: 'depois', reason: 'Começa aos 25 anos.' };
      if (age > 60)
        return {
          moment: 'conversar',
          reason: 'Depois dos 60, quem já teve resultado negativo pode não precisar repetir.',
        };
      return { moment: 'agora', reason: 'Indicado para quem já teve atividade sexual.' };
    },
  },
  {
    id: 'mamografia',
    kind: 'exame',
    name: 'Mamografia de rastreamento',
    prevents: 'Câncer de mama',
    ages: '50–74',
    frequency: 'A cada 2 anos',
    about: 'Radiografia que mostra alterações nas mamas antes de aparecerem sintomas.',
    link: `${inca}/cancer/tipos/mama/versao-para-populacao`,
    source: 'INCA',
    moment: (age, sex) => {
      if (sex !== 'feminino') return null;
      if (age < 40) return { moment: 'depois', reason: 'O exame de rotina começa aos 50 anos.' };
      if (age < 50 || age > 74)
        return {
          moment: 'conversar',
          reason:
            'Nessa idade você pode pedir o exame, depois de conversar com a equipe sobre riscos e benefícios.',
        };
      return { moment: 'agora', reason: 'Você está na idade do exame de rotina.' };
    },
  },
  {
    id: 'fit',
    kind: 'exame',
    name: 'Teste FIT, de sangue oculto nas fezes',
    prevents: 'Câncer de intestino',
    ages: '50–75',
    frequency: 'A cada 2 anos',
    about:
      'Procura sangue que não dá para ver a olho nu. O teste entrou no SUS em 2026: pergunte se já chegou à sua unidade.',
    link: `${inca}/noticias/2026/sus-inclui-teste-de-alta-tecnologia-para-rastreamento-de-cancer-colorretal`,
    source: 'INCA',
    moment: (age) => {
      if (age > 75) return null;
      if (age < 50) return { moment: 'depois', reason: 'Começa aos 50 anos.' };
      return { moment: 'agora', reason: 'Para homens e mulheres sem sintomas.' };
    },
  },
  {
    id: 'hepatite-c',
    kind: 'exame',
    name: 'Teste de hepatite C',
    prevents: 'Câncer de fígado',
    ages: '40+',
    frequency: 'Pelo menos uma vez na vida',
    about:
      'A hepatite C pode ficar anos sem sintomas e levar ao câncer de fígado. Quem tem mais risco de infecção pode testar antes dos 40.',
    link: 'https://linhasdecuidado.saude.gov.br/portal/hepatites-virais/definicao-hepatites/',
    source: 'Ministério da Saúde',
    moment: (age) =>
      age >= 40
        ? { moment: 'agora', reason: 'Se você nunca fez este teste, peça na unidade.' }
        : { moment: 'depois', reason: 'O teste de rotina começa aos 40 anos.' },
  },
  {
    id: 'vacina-hpv',
    kind: 'vacina',
    name: 'Vacina contra o HPV',
    prevents: 'Câncer do colo do útero e outros ligados ao HPV',
    ages: '9–14',
    frequency: 'Dose única',
    about:
      'Gratuita no SUS para meninas e meninos. Alguns grupos, como quem vive com HIV ou fez transplante, podem tomar em outras idades: pergunte na unidade.',
    link: `${saude}/noticias/2026/junho/ministerio-da-saude-amplia-ate-dezembro-resgate-vacinal-contra-o-hpv-para-jovens-de-15-a-19-anos`,
    source: 'Ministério da Saúde',
    moment: (age) => {
      if (age > 19) return null;
      if (age < 9) return { moment: 'depois', reason: 'A vacina começa aos 9 anos.' };
      if (age > 14)
        return {
          moment: 'agora',
          reason:
            'Dos 15 aos 19 anos, quem ainda não tomou pode se vacinar até 31 de dezembro de 2026.',
        };
      return { moment: 'agora', reason: 'É a idade certa para se vacinar.' };
    },
  },
  {
    id: 'vacina-hepatite-b',
    kind: 'vacina',
    name: 'Vacina contra a hepatite B',
    prevents: 'Câncer de fígado',
    ages: 'Todas',
    agesUnit: 'as idades',
    frequency: 'Bebês tomam ao nascer e aos 2, 4 e 6 meses. Adultos, em geral, tomam 3 doses',
    about:
      'O vírus da hepatite B pode causar câncer de fígado. A vacina é gratuita no SUS em qualquer idade.',
    link: `${saude}/saude-de-a-a-z/h/hepatites-virais/hepatite-b`,
    source: 'Ministério da Saúde',
    moment: () => ({
      moment: 'agora',
      reason: 'Confira a caderneta. Se faltar dose ou você não souber, procure a unidade.',
    }),
  },
];

const order: Moment[] = ['agora', 'conversar', 'depois'];
export function recommendExams(age: number, sex: Sex) {
  return screeningExams
    .flatMap((exam) => {
      const result = exam.moment(age, sex);
      return result ? [{ exam, ...result }] : [];
    })
    .sort((a, b) => order.indexOf(a.moment) - order.indexOf(b.moment));
}

export const countLabel = (items: { exam: ScreeningExam }[]) => {
  const exams = items.filter((item) => item.exam.kind === 'exame').length;
  const vaccines = items.length - exams;
  return [
    exams && `${exams} ${exams === 1 ? 'exame' : 'exames'}`,
    vaccines && `${vaccines} ${vaccines === 1 ? 'vacina' : 'vacinas'}`,
  ]
    .filter(Boolean)
    .join(' e ');
};

export const prostateLink = `${inca}/cancer/tipos/prostata/versao-para-populacao`;

export const fagerstrom = [
  {
    question: 'Quanto tempo após acordar você fuma seu primeiro cigarro?',
    options: [
      ['Dentro de 5 minutos', 3],
      ['Entre 6 e 30 minutos', 2],
      ['Entre 31 e 60 minutos', 1],
      ['Após 60 minutos', 0],
    ],
  },
  {
    question:
      'Você acha difícil não fumar em lugares proibidos, como igrejas, bibliotecas, cinemas e ônibus?',
    options: [
      ['Sim', 1],
      ['Não', 0],
    ],
  },
  {
    question: 'Qual cigarro do dia traz mais satisfação?',
    options: [
      ['O primeiro da manhã', 1],
      ['Outros', 0],
    ],
  },
  {
    question: 'Quantos cigarros você fuma por dia?',
    options: [
      ['Até 10', 0],
      ['De 11 a 20', 1],
      ['De 21 a 30', 2],
      ['Acima de 30', 3],
    ],
  },
  {
    question: 'Você fuma mais frequentemente pela manhã?',
    options: [
      ['Sim', 1],
      ['Não', 0],
    ],
  },
  {
    question: 'Você fuma mesmo doente, quando precisa ficar de cama a maior parte do tempo?',
    options: [
      ['Sim', 1],
      ['Não', 0],
    ],
  },
] satisfies { question: string; options: [string, number][] }[];

export function nicotineLevel(score: number) {
  if (score <= 2) return 'muito baixo';
  if (score <= 4) return 'baixo';
  if (score === 5) return 'médio';
  if (score <= 7) return 'elevado';
  return 'muito elevado';
}
export const fagerstromLink =
  'https://ninho.inca.gov.br/jspui/bitstream/123456789/13392/3/Formul%c3%a1rio_Anamnese_2025.pdf';
export const smokingLink = `${inca}/gestor-e-profissional-de-saude/programa-nacional-de-controle-do-tabagismo/tratamento`;

export const skinSigns = [
  ['Assimetria', 'Um lado da pinta é diferente do outro'],
  ['Bordas', 'O contorno é irregular'],
  ['Cor', 'Tem mais de uma cor'],
  ['Diâmetro', 'É maior que 6 mm, a largura de um lápis'],
  ['Evolução', 'Mudou rápido de tamanho, forma, cor ou espessura'],
  ['Mancha', 'Coça, arde, descama ou sangra'],
  ['Ferida', 'Não cicatriza em quatro semanas'],
] as const;
export const skinLink =
  'https://ninho.inca.gov.br/jspui/bitstream/123456789/7811/1/Informe-INCA-2017-357-5-Novo-folder-educativo.pdf';

export const preventionLink = `${inca}/causas-e-prevencao-do-cancer/como-prevenir-o-cancer`;
