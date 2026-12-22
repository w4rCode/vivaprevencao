import type { Patient, CareStatus } from '../types';
import { statusLabels } from '../data/demo';

export function PatientAvatar({ patient }: { patient: Patient }) {
  return (
    <span className={`patient-avatar color-${Number(patient.id.slice(3)) % 4}`}>
      {patient.initials}
    </span>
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
