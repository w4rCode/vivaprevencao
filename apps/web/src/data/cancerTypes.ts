import { moreCancerTypes } from './moreCancerTypes';

const tipos = 'https://www.gov.br/inca/pt-br/assuntos/cancer/tipos';

export type Extra = 'pele' | 'cigarro';
export type Group =
  | 'Mais comuns'
  | 'Saúde da mulher'
  | 'Saúde do homem'
  | 'Sangue e linfa'
  | 'Outros órgãos'
  | 'Crianças e jovens';
export const groups: Group[] = [
  'Mais comuns',
  'Saúde da mulher',
  'Saúde do homem',
  'Sangue e linfa',
  'Outros órgãos',
  'Crianças e jovens',
];

export interface CancerType {
  id: string;
  name: string;
  group: Group;
  cases: string;
  casesFrom: string;
  about: string;
  signs: string[];
  risks: string[];
  prevention: string[];
  exam: string;
  link: string;
  extra?: Extra;
}

export const commonTypes: CancerType[] = [
  {
    id: 'pele',
    name: 'Pele',
    group: 'Mais comuns',
    cases: '220 mil',
    casesFrom: 'estimativa do INCA de 2022 para o tipo não melanoma',
    about:
      'É o câncer mais frequente no Brasil. O tipo não melanoma é o mais comum e tem alta chance de cura quando tratado cedo. O melanoma é mais raro e mais grave.',
    signs: [
      'Pinta escura de bordas irregulares, que coça ou descama',
      'Pinta antiga que cresce, muda de cor ou de forma',
      'Mancha que coça, arde, descama ou sangra',
      'Ferida que não cicatriza em até 4 semanas',
    ],
    risks: [
      'Sol forte e repetido, principalmente na infância e na adolescência',
      'Bronzeamento artificial',
      'Pele e olhos claros, cabelo ruivo ou loiro',
      'Casos de câncer de pele na família',
      'Trabalho ao ar livre, como na roça e na construção',
    ],
    prevention: [
      'Evitar o sol das 10h às 16h e procurar sombra',
      'Usar chapéu de aba larga, roupa e óculos com proteção UV',
      'Passar protetor solar com fator 15 ou mais, e protetor nos lábios',
    ],
    exam: 'Não há exame de rotina. Olhe a sua pele e mostre qualquer mudança na unidade de saúde.',
    link: `${tipos}/pele-nao-melanoma/versao-para-populacao`,
    extra: 'pele',
  },
  {
    id: 'mama',
    name: 'Mama',
    group: 'Mais comuns',
    cases: '78.610',
    casesFrom: 'estimativa anual do INCA para 2026 a 2028',
    about:
      'Cerca de 4 em cada 5 casos acontecem depois dos 50 anos. Quando descoberto cedo, a maioria tem bom resultado no tratamento. Homens também podem ter, mas é raro.',
    signs: [
      'Caroço endurecido e fixo, ou que vai crescendo',
      'Líquido saindo sozinho de um dos mamilos',
      'Pele da mama com aspecto de casca de laranja ou repuxada',
      'Mudança no formato do mamilo',
      'Caroços pequenos na axila ou no pescoço',
    ],
    risks: [
      'Idade acima de 50 anos',
      'Excesso de peso e pouca atividade física',
      'Bebida alcoólica',
      'Casos de câncer de mama ou de ovário na família',
      'Reposição hormonal depois da menopausa por mais de 5 anos',
    ],
    prevention: [
      'Praticar atividade física',
      'Manter o peso adequado',
      'Evitar bebida alcoólica',
      'Amamentar pelo maior tempo possível',
    ],
    exam: 'Mamografia a cada 2 anos dos 50 aos 74 anos. Dos 40 aos 49, converse com a equipe.',
    link: `${tipos}/mama/versao-para-populacao`,
  },
  {
    id: 'colo-do-utero',
    name: 'Colo do útero',
    group: 'Mais comuns',
    cases: '19.310',
    casesFrom: 'estimativa anual do INCA para 2026 a 2028',
    about:
      'É causado pela infecção que não vai embora de alguns tipos de HPV, um vírus passado na relação sexual. Pode ser evitado com vacina e exame.',
    signs: [
      'Sangramento durante ou depois da relação sexual',
      'Sangramento entre as menstruações ou depois da menopausa',
      'Dor na relação sexual',
      'Corrimento com sangue ou com mau cheiro',
    ],
    risks: [
      'Infecção pelo HPV',
      'Cigarro',
      'Início cedo da vida sexual e vários parceiros',
      'Uso de pílula anticoncepcional por muito tempo',
    ],
    prevention: [
      'Vacina contra o HPV dos 9 aos 14 anos, de graça no SUS',
      'Usar camisinha',
      'Fazer o teste DNA-HPV a partir dos 25 anos',
    ],
    exam: 'Teste DNA-HPV dos 25 aos 64 anos, a cada 5 anos se der negativo.',
    link: `${tipos}/colo-do-utero/versao-para-populacao`,
  },
  {
    id: 'intestino',
    name: 'Intestino',
    group: 'Mais comuns',
    cases: '53.810',
    casesFrom: 'estimativa anual do INCA para 2026 a 2028',
    about:
      'Muitos começam como pólipos, pequenos crescimentos na parede do intestino que podem ser retirados antes de virar câncer. Cerca de 9 em cada 10 casos são depois dos 50 anos.',
    signs: [
      'Sangue nas fezes',
      'Prisão de ventre ou diarreia que muda o seu normal',
      'Dor, cólica ou desconforto na barriga',
      'Fraqueza, anemia ou perda de peso sem motivo',
      'Fezes muito finas e compridas',
    ],
    risks: [
      'Idade acima de 50 anos',
      'Presunto, salsicha, linguiça, bacon e outros embutidos',
      'Mais de 500 g de carne vermelha cozida por semana',
      'Pouca fibra, cigarro, álcool e excesso de peso',
      'Casos de câncer de intestino na família',
    ],
    prevention: [
      'Comer frutas, verduras, legumes, feijão e cereais integrais',
      'Evitar embutidos e limitar a carne vermelha',
      'Mexer o corpo na maior parte dos dias',
      'Não fumar e evitar bebida alcoólica',
    ],
    exam: 'Teste FIT, que procura sangue escondido nas fezes, a cada 2 anos dos 50 aos 75 anos.',
    link: `${tipos}/intestino/versao-para-populacao`,
  },
  {
    id: 'prostata',
    name: 'Próstata',
    group: 'Mais comuns',
    cases: '77.920',
    casesFrom: 'estimativa anual do INCA para 2026 a 2028',
    about:
      'É o mais comum entre os homens depois do de pele. No início não dá sintoma, e o risco cresce bastante depois dos 60 anos.',
    signs: [
      'Dificuldade para urinar',
      'Jato de urina mais fraco',
      'Vontade de urinar mais vezes, de dia ou à noite',
      'Sangue na urina',
    ],
    risks: [
      'Idade acima de 60 anos',
      'Pai ou irmão com câncer de próstata antes dos 60',
      'Excesso de peso',
      'Cigarro, que piora a doença em quem tem',
    ],
    prevention: [
      'Manter o peso adequado',
      'Mexer o corpo e comer bem',
      'Não fumar',
      'Procurar a unidade se notar algum dos sinais',
    ],
    exam: 'O INCA não recomenda exame de rotina para quem não tem sintomas. Se tiver dúvida, converse com a equipe.',
    link: `${tipos}/prostata/versao-para-populacao`,
  },
  {
    id: 'pulmao',
    name: 'Pulmão',
    group: 'Mais comuns',
    cases: '35.380',
    casesFrom: 'estimativa anual do INCA para 2026 a 2028',
    about:
      'É o câncer que mais mata no Brasil. O cigarro é a principal causa, e os sintomas costumam aparecer só quando a doença já avançou.',
    signs: [
      'Tosse que não passa ou que mudou de jeito',
      'Catarro com sangue',
      'Dor no peito e rouquidão',
      'Falta de ar que piora',
      'Pneumonia ou bronquite que voltam sempre',
    ],
    risks: [
      'Cigarro, o maior de todos',
      'Respirar a fumaça de quem fuma',
      'Poluição do ar',
      'Trabalho com amianto, sílica, fumaça de solda e outros',
    ],
    prevention: [
      'Não fumar, e parar se fuma: vale em qualquer idade',
      'Ficar longe da fumaça de quem fuma',
      'Praticar atividade física',
      'Usar o equipamento de proteção no trabalho',
    ],
    exam: 'Não há exame de rotina para quem não tem sintomas. Com tosse que não passa, procure a unidade.',
    link: `${tipos}/pulmao/versao-para-populacao`,
    extra: 'cigarro',
  },
  {
    id: 'boca',
    name: 'Boca',
    group: 'Mais comuns',
    cases: '17.190',
    casesFrom: 'estimativa anual do INCA para 2026 a 2028',
    about:
      'É o quinto câncer mais frequente entre os homens no Brasil. Cigarro e bebida são as principais causas, e juntos aumentam ainda mais o risco.',
    signs: [
      'Ferida na boca ou nos lábios que não sara em 15 dias',
      'Manchas vermelhas ou esbranquiçadas na língua, gengiva ou céu da boca',
      'Ferida que sangra ou que vai crescendo',
    ],
    risks: [
      'Cigarro, cigarro de palha, narguilé, charuto e fumo mascado',
      'Bebida alcoólica',
      'Idade acima de 50 anos',
      'Sol nos lábios sem proteção',
      'Infecção pelo HPV',
    ],
    prevention: [
      'Não usar nenhum tipo de tabaco',
      'Evitar bebida alcoólica',
      'Cuidar da higiene da boca e ir ao dentista',
      'Usar camisinha no sexo oral',
    ],
    exam: 'Não há exame de rotina. O dentista olha a boca toda na consulta: aproveite para mostrar qualquer ferida.',
    link: `${tipos}/boca/versao-para-populacao`,
  },
  {
    id: 'estomago',
    name: 'Estômago',
    group: 'Mais comuns',
    cases: '22.530',
    casesFrom: 'estimativa anual do INCA para 2026 a 2028',
    about:
      'No começo costuma não dar sintoma, ou dá sintomas parecidos com os de gastrite e úlcera. Está ligado à bactéria H. pylori, ao sal em excesso, ao cigarro e ao álcool.',
    signs: [
      'Perda de peso sem motivo e falta de apetite',
      'Sensação de estômago sempre cheio',
      'Náusea, vômito ou dor na parte de cima da barriga',
      'Vômito com sangue ou fezes pretas e com cheiro forte',
    ],
    risks: [
      'Infecção pela bactéria H. pylori',
      'Muito sal e comida conservada no sal',
      'Cigarro e bebida alcoólica',
      'Excesso de peso',
      'Casos de câncer de estômago na família',
    ],
    prevention: [
      'Evitar comida salgada ou conservada no sal',
      'Comer frutas e verduras',
      'Não fumar e evitar bebida alcoólica',
      'Manter o peso e mexer o corpo',
    ],
    exam: 'Não há exame de rotina. Com algum dos sinais, procure a unidade.',
    link: `${tipos}/estomago/versao-para-populacao`,
  },
  {
    id: 'esofago',
    name: 'Esôfago',
    group: 'Mais comuns',
    cases: '11.390',
    casesFrom: 'estimativa anual do INCA para 2026 a 2028',
    about:
      'No início é silencioso. Bebida muito quente, como chimarrão e café pelando, álcool e cigarro estão entre as causas.',
    signs: [
      'Dificuldade ou dor para engolir',
      'Sensação de comida parada no caminho',
      'Dor atrás do osso do meio do peito',
      'Náusea, vômito e perda de peso',
    ],
    risks: [
      'Bebidas muito quentes, de 65 °C ou mais',
      'Bebida alcoólica, em qualquer quantidade',
      'Cigarro, mesmo depois de ter parado',
      'Excesso de peso e refluxo',
    ],
    prevention: [
      'Esperar cerca de 5 minutos depois de ferver antes de tomar chá, café ou chimarrão',
      'Não fumar e evitar bebida alcoólica',
      'Tratar o refluxo e manter o peso',
    ],
    exam: 'Não há exame de rotina. Com dificuldade para engolir, procure a unidade.',
    link: `${tipos}/esofago/versao-para-populacao`,
  },
];

export const cancerTypes: CancerType[] = [...commonTypes, ...moreCancerTypes];

const titles: Record<string, string> = {
  'Colo do útero': 'Câncer do colo do útero',
  'Corpo do útero': 'Câncer do corpo do útero',
  Ânus: 'Câncer anal',
  'Cérebro e medula': 'Câncer do cérebro e da medula',
};
export function typeTitle(type: CancerType) {
  if (type.group === 'Sangue e linfa' || type.name.startsWith('Câncer')) return type.name;
  return titles[type.name] ?? `Câncer de ${type.name.toLowerCase()}`;
}
