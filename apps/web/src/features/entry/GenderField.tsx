import { useId } from 'react';
import { Choice } from '../patient/PreventionParts';
import type { Sex } from '../../data/prevention';

export type GenderKind = 'feminino' | 'masculino' | 'outro' | 'nao';
export interface Gender {
  kind: GenderKind;
  other: string;
}

export const noGender: Gender = { kind: 'nao', other: '' };

export const genderLabel = (gender?: Gender | null) =>
  !gender || gender.kind === 'nao'
    ? 'Não informado'
    : gender.kind === 'feminino'
      ? 'Feminino'
      : gender.kind === 'masculino'
        ? 'Masculino'
        : gender.other.trim() || 'Outro';

export const sexFrom = (gender?: Gender | null): Sex | null =>
  gender?.kind === 'feminino' || gender?.kind === 'masculino' ? gender.kind : null;

export const GenderNote = () => (
  <p className="gender-note">
    É o que define exames como mamografia, preventivo e próstata. Homens trans e pessoas não
    binárias com colo do útero ou mamas seguem as idades do sexo feminino.
  </p>
);

export default function GenderField({
  value,
  onChange,
  className = '',
  note = true,
}: {
  value: Gender;
  onChange: (gender: Gender) => void;
  className?: string;
  note?: boolean;
}) {
  const id = useId();
  return (
    <fieldset className={`gender-field ${className}`}>
      <legend>Sexo</legend>
      <Choice
        name={`${id}-genero`}
        value={value.kind}
        options={[
          ['feminino', 'Feminino'],
          ['masculino', 'Masculino'],
        ]}
        onChange={(kind) => onChange({ ...value, kind })}
      />
      {note && <GenderNote />}
    </fieldset>
  );
}
