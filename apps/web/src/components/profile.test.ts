import { describe, expect, it } from 'vitest';
import { initialsOf } from './Avatar';
import { properName } from './properName';
import { demoProfiles } from '../data/demo';
import { defaultPlace } from '../data/places';
import { getPortalRecord, ownPatient } from '../features/patient/selectors';

const person = {
  name: '  bia  exemplo souza ',
  age: 45,
  place: defaultPlace,
  role: 'patient' as const,
  photo: 'data:image/jpeg;base64,x',
};

describe('profile editing', () => {
  it('uses the first two names for the initials', () => {
    expect(initialsOf(person.name)).toBe('BE');
    expect(initialsOf('')).toBe('');
  });

  it('always starts names with a capital letter', () => {
    expect(properName('  ana  maria DA silva ')).toBe('Ana Maria da Silva');
    expect(properName('érica')).toBe('Érica');
    expect(properName('Beatriz')).toBe('Beatriz');
    expect(properName('  ')).toBe('');
  });

  it('applies the edited data to the demo patient without changing her records', () => {
    const before = getPortalRecord(null)!.patient;
    const after = { ...before, ...ownPatient(person) };
    expect(after).toMatchObject({
      id: demoProfiles.patient.patientId,
      age: 45,
      photo: person.photo,
    });
    expect(after.timeline).toBe(before.timeline);
    expect(after.dueDate).toBe(before.dueDate);
  });
});
