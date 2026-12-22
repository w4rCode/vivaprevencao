import type { Level, SymptomEntry } from '../features/patient/diaryRecords';
import { addDays } from '../features/patient/diaryRecords';
import { patients, REFERENCE_DATE } from './demo';

// Fictional symptom diaries, written to match each fictional story. Not clinical data.
type Log = [symptom: string, level: Level, note: string];
type Dated = [day: string, ...Log];

/** Repeats the notes in order, with an uneven gap in days, from one date to another. */
function repeat(from: string, to: string, gaps: number[], logs: Log[]): Dated[] {
  const out: Dated[] = [];
  for (let day = from, i = 0; day <= to && day <= REFERENCE_DATE; i++) {
    out.push([day, ...logs[i % logs.length]]);
    day = addDays(day, gaps[i % gaps.length]);
  }
  return out;
}

const afterChemo: [after: number, logs: Log[]][] = [
  [
    0,
    [
      ['Enjoo', 2, 'Começou no caminho de volta do hospital.'],
      ['Enjoo', 1, 'Fraco, passou com o remédio.'],
    ],
  ],
  [
    1,
    [
      ['Vômito', 3, '2 vezes na noite depois da quimioterapia.'],
      ['Vômito', 3, '3 vezes no dia, não segurou o almoço.'],
      ['Vômito', 2, '1 vez de manhã. Conseguiu tomar água.'],
    ],
  ],
  [
    2,
    [
      ['Enjoo', 2, 'O dia todo, piorou com cheiro de comida.'],
      ['Vômito', 2, '1 vez depois do jantar.'],
    ],
  ],
  [3, [['Cansaço', 3, 'Ficou de cama a maior parte do dia.']]],
  [4, [['Falta de apetite', 2, 'Só conseguiu tomar sopa.']]],
  [
    6,
    [
      ['Cansaço', 1, 'Já conseguiu caminhar em casa.'],
      ['Ferida na boca', 2, 'Ardência para comer.'],
    ],
  ],
];
const chemo = (sessions: string[]): Dated[] =>
  sessions.flatMap((session, i) =>
    afterChemo.map(([after, logs]): Dated => [addDays(session, after), ...logs[i % logs.length]]),
  );

const written: Record<string, () => Dated[]> = {
  'VP-1003': () =>
    repeat(
      '2026-06-10',
      '2026-12-20',
      [6, 4, 8, 5, 3],
      [
        ['Jato de urina fraco', 1, 'Demorou para começar.'],
        ['Acordou para urinar', 2, '2 vezes na noite.'],
        ['Jato de urina fraco', 2, 'Sensação de não ter esvaziado tudo.'],
        ['Acordou para urinar', 1, '1 vez na noite.'],
        ['Acordou para urinar', 3, '4 vezes, quase não dormiu.'],
      ],
    ),
  'VP-1005': () => [
    ...repeat(
      '2026-05-20',
      '2026-09-24',
      [5, 7, 4, 6],
      [
        ['Cansaço', 1, 'Fim do dia, depois do serviço.'],
        ['Cansaço', 2, 'Precisou parar para descansar.'],
        ['Falta de ar', 1, 'Ao subir a ladeira de casa.'],
        ['Cansaço', 2, 'Dormiu a noite toda e acordou cansado.'],
      ],
    ),
    ['2026-10-02', 'Dor no corte da cirurgia', 3, 'Ao levantar da cama.'],
    ['2026-10-04', 'Dor no corte da cirurgia', 2, 'Melhorou com o remédio receitado.'],
    ['2026-10-09', 'Dor no corte da cirurgia', 1, 'Só ao tossir.'],
    ...chemo(['2026-10-28', '2026-11-18', '2026-12-09']),
  ],
  'VP-1006': () => [
    ...repeat(
      '2026-08-22',
      '2026-10-20',
      [6, 4, 3, 5],
      [
        ['Sangramento', 1, 'Pequena mancha na roupa.'],
        ['Corrimento', 2, 'Com mau cheiro.'],
        ['Sangramento', 2, 'Precisou usar absorvente.'],
        ['Dor na parte baixa da barriga', 1, 'À noite.'],
      ],
    ),
    ...repeat(
      '2026-10-24',
      '2026-12-20',
      [4, 3, 5, 2],
      [
        ['Sangramento', 2, 'Durou o dia todo.'],
        ['Dor na parte baixa da barriga', 2, 'Aliviou deitada.'],
        ['Sangramento', 3, 'Mais forte que nos outros dias.'],
        ['Cansaço', 2, 'Sem disposição para sair de casa.'],
      ],
    ),
  ],
  'VP-1008': () =>
    repeat(
      '2026-11-04',
      '2026-12-20',
      [4, 5, 3, 4],
      [
        ['Ferida na língua', 1, 'Percebida ao escovar os dentes.'],
        ['Ferida na língua', 2, 'Ardeu com comida salgada.'],
        ['Dor ao mastigar', 2, 'Passou a comer do outro lado.'],
        ['Ferida na língua', 2, 'Não fechou ainda.'],
        ['Sangramento na boca', 2, 'Pouco, depois de escovar os dentes.'],
      ],
    ),
  'VP-1010': () => [
    ...repeat(
      '2026-08-30',
      '2026-10-25',
      [4, 3, 5],
      [
        ['Tosse', 1, 'Seca, mais de manhã.'],
        ['Tosse', 2, 'A noite toda.'],
        ['Cansaço', 1, 'Ao subir escada.'],
      ],
    ),
    ['2026-10-27', 'Catarro com sangue', 3, 'Primeira vez. Procurou a UBS.'],
    ...repeat(
      '2026-11-01',
      '2026-12-20',
      [3, 4, 2, 5],
      [
        ['Tosse', 2, 'Com catarro.'],
        ['Falta de ar', 2, 'Ao caminhar até o ponto de ônibus.'],
        ['Catarro com sangue', 3, 'Pouca quantidade, de manhã.'],
        ['Tosse', 3, 'Não conseguiu dormir direito.'],
      ],
    ),
  ],
  'VP-1011': () =>
    repeat(
      '2026-09-05',
      '2026-12-18',
      [8, 6, 9, 5],
      [
        ['Ferida no nariz', 1, 'Fez casquinha.'],
        ['Sangramento na ferida', 2, 'Ao lavar o rosto.'],
        ['Ferida no nariz', 1, 'A casquinha caiu e a ferida voltou.'],
        ['Coceira na ferida', 1, 'Depois de ficar no sol.'],
      ],
    ),
  'VP-1012': () => [
    ...repeat(
      '2026-05-04',
      '2026-10-20',
      [7, 5, 6, 4],
      [
        ['Estômago cheio', 1, 'Comeu pouco e já se sentiu cheia.'],
        ['Queimação', 2, 'Depois do almoço.'],
        ['Perda de peso', 2, 'Roupa mais larga que no mês passado.'],
        ['Vômito', 2, '1 vez, depois do jantar.'],
        ['Falta de apetite', 2, 'Pulou o jantar.'],
      ],
    ),
    ...chemo(['2026-10-26', '2026-11-16', '2026-12-07']),
    ['2026-12-08', 'Enjoo', 3, 'Desde que acordou.'],
    ['2026-12-08', 'Febre', 2, '38,2 graus à tarde.'],
    ['2026-12-08', 'Tontura', 2, 'Ao levantar da cama.'],
    ['2026-12-08', 'Cansaço', 3, 'Não conseguiu sair da cama.'],
    ['2026-12-08', 'Dor no estômago', 2, 'Depois de tentar comer.'],
    ['2026-12-08', 'Falta de apetite', 2, 'Só tomou água de coco.'],
  ],
  'VP-1013': () => [
    ['2026-03-03', 'Caroço no testículo', 2, 'Percebido no banho.'],
    ['2026-03-05', 'Peso no testículo', 1, 'No fim do dia.'],
    ['2026-03-08', 'Caroço no testículo', 2, 'Continua, sem dor.'],
    ['2026-03-20', 'Ansiedade', 2, 'Dormiu mal esperando a cirurgia.'],
    ['2026-04-03', 'Dor no corte da cirurgia', 3, 'No primeiro dia em casa.'],
    ['2026-04-05', 'Dor no corte da cirurgia', 2, 'Ao caminhar.'],
    ['2026-04-10', 'Dor no corte da cirurgia', 1, 'Quase não incomoda mais.'],
  ],
  'VP-1014': () => [
    ['2026-04-28', 'Caroço no pescoço', 1, 'Visto no espelho.'],
    ['2026-05-06', 'Caroço no pescoço', 1, 'Não dói.'],
    ['2026-05-10', 'Incômodo para engolir', 1, 'Só com comida seca.'],
    ['2026-06-03', 'Dor no pescoço', 2, 'No dia da punção.'],
    ['2026-06-04', 'Dor no pescoço', 1, 'Quase passou.'],
  ],
  'VP-1015': () => [
    ...repeat(
      '2026-05-25',
      '2026-09-12',
      [4, 3, 5, 2],
      [
        ['Íngua no pescoço', 1, 'Percebida ao fazer a barba.'],
        ['Febre', 2, '38 graus à noite.'],
        ['Suor noturno', 2, 'Precisou trocar o lençol.'],
        ['Febre', 3, '38,7 graus, com calafrio.'],
      ],
    ),
    ...chemo(['2026-09-16', '2026-10-07', '2026-10-28', '2026-11-18', '2026-12-09']),
  ],
  'VP-1017': () => [
    ...repeat(
      '2026-04-15',
      '2026-09-08',
      [12, 9, 7, 10],
      [
        ['Caroço na mama', 1, 'Não dói, está no mesmo lugar.'],
        ['Mudança na pele da mama', 2, 'Aspecto de casca de laranja.'],
        ['Caroço na mama', 2, 'Parece maior.'],
        ['Íngua na axila', 2, 'Dor ao levantar o braço.'],
      ],
    ),
    ...chemo(['2026-10-01', '2026-10-22', '2026-11-12', '2026-12-03']),
  ],
  'VP-1021': () => [
    ...repeat(
      '2026-07-10',
      '2026-10-20',
      [6, 5, 4, 3],
      [
        ['Dificuldade para engolir', 1, 'Carne ficou parada na garganta.'],
        ['Dificuldade para engolir', 2, 'Precisou de água para o pão descer.'],
        ['Perda de peso', 1, 'Calça mais larga.'],
        ['Dificuldade para engolir', 3, 'Nem a sopa desceu bem.'],
      ],
    ),
    ...chemo(['2026-11-03', '2026-11-24', '2026-12-15']),
    ['2026-12-01', 'Dor na garganta', 2, 'Depois da radioterapia.'],
    ['2026-12-08', 'Dor na garganta', 3, 'Só conseguiu tomar líquido.'],
    ['2026-12-11', 'Vômito', 2, '1 vez, ao tentar comer arroz.'],
  ],
};

// People without a longer story: notes that match the symptom registered by the unit.
const bySymptom: Record<string, Log[]> = {
  'Dor em uma das mamas': [
    ['Dor na mama', 1, 'Fraca, no fim do dia.'],
    ['Dor na mama', 2, 'Incomodou para dormir.'],
    ['Dor na mama', 1, 'Só ao apertar.'],
  ],
  'Saída de líquido pelo mamilo': [
    ['Líquido no mamilo', 1, 'Pequena mancha no sutiã.'],
    ['Líquido no mamilo', 2, 'Saiu sem apertar.'],
  ],
  'Sangramento fora da menstruação': [
    ['Sangramento', 1, 'Pouco, só de manhã.'],
    ['Sangramento', 2, 'Durou o dia todo.'],
    ['Cólica', 2, 'Junto com o sangramento.'],
  ],
  'Dor na relação': [
    ['Dor na relação', 2, 'Precisou parar.'],
    ['Corrimento diferente', 1, 'Cor mais escura que o normal.'],
    ['Corrimento diferente', 2, 'Com cheiro forte.'],
  ],
  'Prisão de ventre há 1 mês': [
    ['Prisão de ventre', 2, '4 dias sem ir ao banheiro.'],
    ['Barriga inchada', 1, 'Depois do almoço.'],
    ['Enjoo', 1, 'Sem vontade de comer.'],
  ],
  'Sangue nas fezes': [
    ['Sangue nas fezes', 2, 'Vermelho vivo, pouca quantidade.'],
    ['Dor na barriga', 2, 'Em cólica, passou à noite.'],
    ['Vômito', 2, '1 vez, junto com a dor na barriga.'],
    ['Sangue nas fezes', 3, 'Mais que da outra vez.'],
  ],
};

const toEntries = (id: string, dated: Dated[]): SymptomEntry[] =>
  dated
    .map(([day, symptom, level, changes], i) => ({
      id: `${id}-${i}`,
      day,
      symptom,
      level,
      changes,
      onset: '',
      frequency: '',
    }))
    .sort((a, b) => a.day.localeCompare(b.day));

// Kept by the demo patient. The team only sees it after she sends it.
const demoDays: Dated[] = [
  ['2026-11-09', 'Dor na mama', 1, 'Do lado direito, passou sozinha.'],
  ['2026-11-15', 'Dor na mama', 1, 'Ao deitar de bruços.'],
  ['2026-11-18', 'Caroço na mama', 2, 'Percebido no banho, do lado direito.'],
  ['2026-11-26', 'Dor na mama', 2, 'O dia todo, incomodou no trabalho.'],
  ['2026-12-02', 'Dor na mama', 1, 'Fraca, no fim do dia.'],
  ['2026-12-08', 'Caroço na mama', 2, 'Continua no mesmo lugar.'],
  ['2026-12-11', 'Dor na mama', 2, 'Ao levantar o braço.'],
  ['2026-12-16', 'Dor na mama', 3, 'Acordou à noite por causa da dor.'],
  ['2026-12-19', 'Dor na mama', 2, 'Melhorou um pouco durante o dia.'],
];
export const demoDiary = toEntries(patients[0].id, demoDays);

const people = new Map(patients.map((patient, index) => [patient.id, { patient, index }]));
const cache = new Map<string, SymptomEntry[]>();

export function diaryOf(patientId: string): SymptomEntry[] {
  const saved = cache.get(patientId);
  if (saved) return saved;
  const person = people.get(patientId);
  const logs = bySymptom[person?.patient.symptoms?.[0] ?? ''];
  const dated =
    written[patientId]?.() ??
    (person && logs
      ? repeat(
          addDays(REFERENCE_DATE, -33 + (person.index % 6)),
          REFERENCE_DATE,
          person.index % 2 ? [5, 3, 6, 4] : [4, 6, 3, 7],
          logs,
        )
      : []);
  const entries = toEntries(patientId, dated);
  cache.set(patientId, entries);
  return entries;
}
