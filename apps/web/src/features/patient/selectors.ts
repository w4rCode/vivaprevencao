import { demoProfiles, examEvents, patients } from '../../data/demo';
import type { Visitor } from '../entry/Welcome';
import type { Patient } from '../../types';

export function getPortalRecord(visitor: Visitor | null) {
  if (!visitor) return { ...getPatientDemo(demoProfiles.patient.patientId)!, isExample: true };
  // A visitor is a separate, empty local profile. Never attach a demo person's records.
  const patient: Patient = {
    id: 'visitante-local',
    name: visitor.name,
    age: visitor.age,
    initials: visitor.name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join(''),
    unitId: '',
    exam: '',
    status: 'em-dia',
    dueDate: '',
    updatedAt: '',
    timeline: [],
  };
  return { patient, exams: [], isExample: false };
}

export function getPatientDemo(patientId: string) {
  const patient = patients.find((person) => person.id === patientId);
  if (!patient) return null;
  return {
    patient,
    exams: examEvents
      .filter((exam) => exam.patientId === patient.id)
      .sort((a, b) => b.date.localeCompare(a.date)),
  };
}
