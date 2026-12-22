import { properName } from '../../components/properName';
import { useState, type FormEvent } from 'react';
import Dialog from '../../components/Dialog';
import PhotoField from '../../components/PhotoField';
import { units } from '../../data/demo';

export interface Staff {
  name: string;
  job: string;
  unit: string;
  photo?: string;
}
export const wholeNetwork = 'Rede municipal';

export default function StaffProfileDialog({
  staff,
  onClose,
  onSave,
}: {
  staff: Staff;
  onClose: () => void;
  onSave: (staff: Staff) => void;
}) {
  const [name, setName] = useState(staff.name);
  const [job, setJob] = useState(staff.job);
  const [unit, setUnit] = useState(staff.unit);
  const [photo, setPhoto] = useState(staff.photo);
  const valid = name.trim() !== '' && job.trim() !== '';
  const save = (event: FormEvent) => {
    event.preventDefault();
    if (valid) onSave({ name: properName(name), job: job.trim(), unit, photo });
  };
  return (
    <Dialog title="Meu perfil" onClose={onClose} className="profile-dialog">
      <form className="profile-form" onSubmit={save} noValidate>
        <PhotoField name={name} value={photo} onChange={setPhoto} />
        <label className="profile-field">
          Nome
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={40} />
        </label>
        <label className="profile-field">
          Função
          <input
            value={job}
            onChange={(e) => setJob(e.target.value)}
            maxLength={40}
            placeholder="Ex.: Enfermeira, agente de saúde"
          />
        </label>
        <label className="profile-field">
          Onde trabalha
          <select value={unit} onChange={(e) => setUnit(e.target.value)}>
            <option>{wholeNetwork}</option>
            {units.map((item) => (
              <option key={item.id}>{item.name}</option>
            ))}
          </select>
        </label>
        <div className="profile-actions">
          <button type="submit" className="button primary" disabled={!valid}>
            Salvar alterações
          </button>
          <button type="button" className="button secondary" onClick={onClose}>
            Cancelar
          </button>
        </div>
      </form>
    </Dialog>
  );
}
