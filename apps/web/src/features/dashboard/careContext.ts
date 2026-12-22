import type { Patient } from '../../types';
import type { Report } from '../reports/types';
import { symptomsOf } from './intake';

/** Narrative only: does not determine diagnosis, screening eligibility or urgency. */
export function careContext(patient: Patient, report?: Report) {
  const symptoms = symptomsOf(patient, report);
  if (report)
    return {
      label: symptoms.length
        ? 'Sintomas relatados pela pessoa'
        : 'Sem sintomas descritos neste relato',
      text: 'A pessoa enviou suas observações pelo site nesta sessão. A equipe ainda precisa conferir o relato e combinar a próxima ação; o texto não é um diagnóstico.',
    };
  if (patient.story)
    return {
      label: symptoms.length ? 'Sintomas relatados' : 'Sem sintomas relatados',
      text: `${patient.story.story} ${patient.story.now}`,
    };
  if (symptoms.length)
    return {
      label: 'Sintomas relatados no cenário fictício',
      text: `A pessoa contou à unidade: ${symptoms.join('; ')}. O registro está vinculado a ${patient.exam.toLowerCase()}. A equipe acompanha a próxima etapa e precisa confirmar como a pessoa está no retorno. Não há diagnóstico definido neste registro.`,
    };
  if (patient.status === 'em-dia')
    return {
      label: 'Sem sintomas relatados no cenário fictício',
      text: `No contato de rotina com a unidade, a pessoa não relatou queixas. O acompanhamento de ${patient.exam.toLowerCase()} aparece atualizado, sem pendências administrativas registradas. Isso não significa que o sistema avaliou ou descartou uma doença.`,
    };
  if (patient.status === 'atrasado')
    return {
      label: 'Informação de sintomas não atualizada',
      text: `O acompanhamento de ${patient.exam.toLowerCase()} está atrasado. O último registro não informa como a pessoa está se sentindo. A equipe precisa retomar o contato, ouvir o relato e confirmar a continuidade do cuidado; ausência de informação não significa ausência de sintomas.`,
    };
  return {
    label: 'Sintomas ainda não registrados',
    text: `Há uma etapa pendente no acompanhamento de ${patient.exam.toLowerCase()}. Neste cenário, não foi registrado se a pessoa tem sintomas. O próximo contato da equipe deve atualizar esse relato e verificar o andamento da solicitação.`,
  };
}
