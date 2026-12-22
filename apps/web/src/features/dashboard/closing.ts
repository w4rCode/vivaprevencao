/** How the team closed someone's follow-up. Lives only in the memory of this page. */
export interface Closing {
  kind: 'concluido' | 'excluido';
  reason: string;
}

export const closingLabels = { concluido: 'Concluído', excluido: 'Excluído' } as const;

export const OTHER_REASON = 'Outro motivo';
export const closingReasons = {
  concluido: [
    'Exames em dia, sem pendências',
    'Tratamento finalizado',
    'Alta dada pela equipe',
    OTHER_REASON,
  ],
  excluido: [
    'Cadastro duplicado',
    'Cadastro feito por engano',
    'Mudou de cidade ou de unidade',
    'Pediu para sair do acompanhamento',
    'Falecimento',
    OTHER_REASON,
  ],
} as const;
