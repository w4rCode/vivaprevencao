import type { PatientStory } from '../data/stories';

export type CareStatus = 'em-dia' | 'atrasado' | 'pendente' | 'encaminhamento';
export type View = 'overview' | 'followups' | 'reports' | 'agenda' | 'indicators';
export interface CareEvent {
  date: string;
  title: string;
  description: string;
  kind: 'completed' | 'pending';
}
export interface Patient {
  id: string;
  name: string;
  initials: string;
  photo?: string;
  age: number;
  gender?: string;
  unitId: string;
  exam: string;
  symptoms?: string[];
  status: CareStatus;
  dueDate: string;
  updatedAt: string;
  nextVisit?: string;
  visitTime?: string;
  timeline: CareEvent[];
  story?: PatientStory;
}
export interface ExamEvent {
  patientId: string;
  unitId: string;
  date: string;
  completedFollowup: boolean;
}
export interface Filters {
  unitId: string;
  days: number;
}
