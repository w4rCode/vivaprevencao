import { Check, Mail, MessageCircle, Printer, Send, Share2 } from 'lucide-react';
import type { ExamEvent, Patient } from '../../types';
import type { Place } from './CityPicker';
import type { PatientEntry } from './PatientAgenda';
import { statusLabels } from '../../data/demo';
import './summary.css';
import SymptomDiary from './SymptomDiary';
import { summarySymptoms, type SymptomEntry } from './diaryRecords';
import { notifyAction } from '../../components/ActionNotice';
import { useRef } from 'react';

export interface SummaryPerson {
  name: string;
  age: number;
  sex: string;
  place: string;
}

export interface ConsultationNotes {
  symptoms: string;
  questions: string;
  diary?: SymptomEntry[];
}
export const emptyNotes: ConsultationNotes = { symptoms: '', questions: '' };
const date = (value: string) => value.split('-').reverse().join('/');

export default function ConsultationSummary({
  patient,
  exams,
  unit,
  entries,
  isExample,
  notes,
  onNotes,
  person,
  sent,
  onSend,
  onDelete,
  owner,
  place,
  onPlace,
}: {
  patient: Patient;
  exams: ExamEvent[];
  unit: string;
  entries: PatientEntry[];
  isExample: boolean;
  notes: ConsultationNotes;
  onNotes: (notes: ConsultationNotes) => void;
  person?: SummaryPerson;
  sent?: ConsultationNotes;
  onSend?: () => void;
  onDelete?: () => void;
  owner?: string;
  place?: Place | null;
  onPlace?: (place: Place | null) => void;
}) {
  const symptoms = summarySymptoms(notes);
  const beforeEdit = useRef('');
  const empty = !symptoms && !notes.questions.trim();
  const upToDate =
    !!sent &&
    sent.symptoms === notes.symptoms.trim() &&
    sent.questions === notes.questions &&
    JSON.stringify(sent.diary ?? []) === JSON.stringify(notes.diary ?? []);
  const who = person ?? { name: patient.name, age: patient.age, sex: 'Não informado', place: '' };
  const intro = `${who.name}, ${who.age} anos, sexo ${who.sex.toLowerCase()}${
    who.place ? `, mora em ${who.place}` : ''
  }, relatou:`;
  const shareText = [
    'Resumo para levar à UBS · VivaPrevenção',
    '',
    `Paciente: ${who.name}`,
    `Idade: ${who.age} anos`,
    `Sexo: ${who.sex}`,
    ...(who.place ? [`Mora em: ${who.place}`] : []),
    `Unidade: ${unit}`,
    '',
    'Sintomas e observações',
    symptoms ? `${intro}\n${symptoms}` : 'Nenhuma anotação informada.',
    '',
    'Perguntas para a consulta',
    notes.questions.trim() || 'Nenhuma pergunta informada.',
    '',
    'Relato da pessoa, sem diagnóstico. Não substitui avaliação profissional.',
  ].join('\n');
  const subject = `Resumo para a consulta · ${who.name}`;
  const share = () => navigator.share?.({ title: subject, text: shareText }).catch(() => undefined);
  return (
    <section className="panel portal-card summary-sheet" aria-labelledby="summary-title">
      <header>
        <h2 id="summary-title">Resumo para levar à UBS</h2>
        <p>VivaPrevenção · demonstração com dados fictícios</p>
      </header>
      <div>
        <h3>{who.name}</h3>
        <p>
          {who.age} anos · Sexo {who.sex.toLowerCase()}
          {who.place ? ` · Mora em ${who.place}` : ''}
        </p>
        <p>Unidade: {unit}</p>
        <p className="muted">
          {isExample
            ? 'Exames, pendências e datas abaixo pertencem a este perfil fictício.'
            : 'Perfil local sem prontuário vinculado. Não contém registros de outras pessoas.'}
        </p>
      </div>
      <div className="summary-no-print summary-editor">
        <p>
          Escreva todos os sintomas e dúvidas que quer levar ao médico. Use um sintoma por linha e
          inclua, se souber, quando começou, a frequência e o que mudou.
        </p>
        <p className="muted">
          Use exemplos fictícios nesta demonstração. Nada sai do seu navegador, e tudo é apagado ao
          fechar esta aba.
        </p>
        <label htmlFor="summary-symptoms">Sintomas e observações que quero relatar</label>
        <p className="summary-intro">{intro}</p>
        <textarea
          id="summary-symptoms"
          rows={8}
          value={notes.symptoms}
          onFocus={(event) => {
            beforeEdit.current = event.target.value;
          }}
          onBlur={(event) => {
            if (beforeEdit.current !== event.target.value)
              notifyAction('Anotações dos sintomas editadas no resumo.');
          }}
          onChange={(event) => onNotes({ ...notes, symptoms: event.target.value })}
          placeholder="Descreva livremente todos os sintomas, um por linha…"
        />
        <label htmlFor="summary-questions">Perguntas para a consulta</label>
        <textarea
          id="summary-questions"
          rows={4}
          value={notes.questions}
          onFocus={(event) => {
            beforeEdit.current = event.target.value;
          }}
          onBlur={(event) => {
            if (beforeEdit.current !== event.target.value)
              notifyAction('Perguntas para a consulta editadas no resumo.');
          }}
          onChange={(event) => onNotes({ ...notes, questions: event.target.value })}
          placeholder="O que gostaria de perguntar à equipe?"
        />
      </div>
      <SymptomDiary
        entries={notes.diary ?? []}
        owner={owner}
        place={place}
        onPlace={onPlace}
        onChange={(diary) => onNotes({ ...notes, diary })}
      />
      <div className="summary-print-notes">
        <h3>Sintomas e observações relatados pela pessoa</h3>
        {notes.symptoms.trim() && <p className="summary-intro">{intro}</p>}
        <p className="summary-text">{notes.symptoms.trim() || 'Nenhuma anotação informada.'}</p>
        <h3>Perguntas para a consulta</h3>
        <p className="summary-text">{notes.questions.trim() || 'Nenhuma pergunta informada.'}</p>
      </div>
      <div>
        <h3>Exames registrados{isExample ? ' · fictícios' : ''}</h3>
        {exams.length ? (
          <ul>
            {exams.map((exam) => (
              <li key={exam.date}>
                {patient.exam} — {date(exam.date)}. Sem laudo disponível neste resumo.
              </li>
            ))}
          </ul>
        ) : (
          <p>Nenhum exame registrado neste perfil.</p>
        )}
      </div>
      <div>
        <h3>Pendências de acompanhamento</h3>
        <p>
          {!isExample ? 'Nenhuma informação clínica cadastrada.' : statusLabels[patient.status]}
        </p>
        {isExample && patient.status !== 'em-dia' && (
          <p>Data prevista no cenário: {date(patient.dueDate)}.</p>
        )}
      </div>
      <div>
        <h3>Próximas datas e lembretes</h3>
        {entries.some((entry) => entry.upcoming) ? (
          <ul>
            {entries
              .filter((entry) => entry.upcoming)
              .map((entry, i) => (
                <li key={i}>
                  {date(entry.date)}
                  {entry.time ? `, ${entry.time}` : ''} — {entry.title}. {entry.detail}
                </li>
              ))}
          </ul>
        ) : (
          <p>Nenhuma consulta ou lembrete registrado neste perfil.</p>
        )}
      </div>
      <p className="summary-disclaimer">
        Relato para apoiar a conversa com a equipe. Os sintomas são anotações da pessoa, sem
        interpretação automática, diagnóstico ou avaliação médica. Nesta demonstração, o relato
        enviado aparece só na área da equipe deste mesmo navegador.
      </p>
      <div className="summary-no-print">
        <div className="diary-actions">
          <button
            className="text-button"
            disabled={!symptoms && !notes.questions.trim()}
            onClick={() => {
              onNotes({ symptoms: '', questions: '', diary: [] });
              notifyAction(
                'Anotações e diário do resumo apagados. O relato já enviado, se houver, permanece separado.',
              );
            }}
          >
            Limpar anotações do resumo
          </button>
          {onDelete && (
            <button className="text-button" onClick={onDelete}>
              Excluir relato enviado
            </button>
          )}
        </div>
        {onSend && (
          <div className="summary-send">
            <button className="button primary" disabled={empty || upToDate} onClick={onSend}>
              {upToDate ? <Check size={18} /> : <Send size={18} />}
              {upToDate
                ? 'Relato enviado'
                : sent
                  ? 'Atualizar relato enviado'
                  : 'Enviar para a equipe da UBS'}
            </button>
            <p role="status">
              {upToDate
                ? 'A equipe já vê o seu relato em “Relatos dos pacientes”.'
                : empty
                  ? 'Escreva um sintoma ou uma pergunta para poder enviar.'
                  : 'A enfermeira vê o que você escreveu antes da consulta.'}
            </p>
          </div>
        )}
        <div className="summary-share">
          <button className="button secondary" onClick={() => window.print()}>
            <Printer size={18} />
            Imprimir ou salvar em PDF
          </button>
          <a
            className="button secondary"
            href={`mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(shareText)}`}
          >
            <Mail size={18} />
            Enviar por e-mail
          </a>
          <a
            className="button secondary"
            href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
            target="_blank"
            rel="noreferrer"
          >
            <MessageCircle size={18} />
            Enviar pelo WhatsApp
          </a>
          {typeof navigator !== 'undefined' && 'share' in navigator && (
            <button className="button secondary" onClick={share}>
              <Share2 size={18} />
              Outros apps
            </button>
          )}
        </div>
        <p className="muted">
          Na janela de impressão, escolha a impressora ou “Salvar como PDF”. Revise o documento
          antes de compartilhar.
        </p>
      </div>
    </section>
  );
}
