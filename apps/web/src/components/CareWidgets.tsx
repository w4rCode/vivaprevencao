import type { Patient, CareStatus } from '../types';
import { statusLabels } from '../data/demo';
import Avatar from './Avatar';

export function PatientAvatar({ patient }: { patient: Patient }) {
  return (
    <Avatar
      name={patient.name}
      photo={patient.photo}
      className={`patient-avatar color-${Number(patient.id.slice(3)) % 4}`}
    />
  );
}
export function StatusBadge({ status }: { status: CareStatus }) {
  return (
    <span className="status-badge">
      <i className={`swatch ${status}`} />
      {statusLabels[status]}
    </span>
  );
}
