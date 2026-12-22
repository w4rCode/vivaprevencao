import { describe, expect, it } from 'vitest';
import { fagerstrom, nicotineLevel, recommendExams, type Sex } from '../../data/prevention';
import { buildIcs, monthDays, shiftMonth } from '../calendar/dates';

const now = (age: number, sex: Sex) =>
  recommendExams(age, sex)
    .filter((item) => item.moment === 'agora')
    .map((item) => item.exam.id);

describe('exames de prevenção por idade', () => {
  it('segue os limites de idade das fontes oficiais', () => {
    const hepB = 'vacina-hepatite-b';
    expect(now(8, 'feminino')).toEqual([hepB]);
    expect(now(9, 'masculino')).toEqual(['vacina-hpv', hepB]);
    expect(now(19, 'feminino')).toEqual(['vacina-hpv', hepB]);
    expect(now(20, 'feminino')).toEqual([hepB]);
    expect(now(24, 'feminino')).toEqual([hepB]);
    expect(now(25, 'feminino')).toEqual(['dna-hpv', hepB]);
    expect(now(39, 'feminino')).toEqual(['dna-hpv', hepB]);
    expect(now(40, 'feminino')).toEqual(['dna-hpv', 'hepatite-c', hepB]);
    expect(now(50, 'feminino')).toEqual(['dna-hpv', 'mamografia', 'fit', 'hepatite-c', hepB]);
    expect(now(74, 'feminino')).toEqual(['mamografia', 'fit', 'hepatite-c', hepB]);
    expect(now(75, 'feminino')).toEqual(['fit', 'hepatite-c', hepB]);
    expect(now(76, 'feminino')).toEqual(['hepatite-c', hepB]);
    expect(now(49, 'masculino')).toEqual(['hepatite-c', hepB]);
    expect(now(50, 'masculino')).toEqual(['fit', 'hepatite-c', hepB]);
  });
  it('trata a mamografia dos 40 aos 49 e após os 74 como conversa com a equipe', () => {
    for (const age of [40, 49, 75])
      expect(
        recommendExams(age, 'feminino').find((item) => item.exam.id === 'mamografia')?.moment,
      ).toBe('conversar');
  });
});
describe('teste de Fagerström', () => {
  it('soma no máximo 10 pontos e usa as faixas do INCA', () => {
    const max = fagerstrom.reduce(
      (sum, item) => sum + Math.max(...item.options.map((option) => option[1])),
      0,
    );
    expect(max).toBe(10);
    expect([0, 2, 3, 4, 5, 6, 7, 8, 10].map(nicotineLevel)).toEqual([
      'muito baixo',
      'muito baixo',
      'baixo',
      'baixo',
      'médio',
      'elevado',
      'elevado',
      'muito elevado',
      'muito elevado',
    ]);
  });
});
describe('calendário', () => {
  it('monta o mês começando no domingo e vira o ano', () => {
    const december = monthDays('2026-12');
    expect(december.indexOf('2026-12-01')).toBe(2);
    expect(december.at(-1)).toBe('2026-12-31');
    expect(monthDays('2028-02').at(-1)).toBe('2028-02-29');
    expect(shiftMonth('2026-12', 1)).toBe('2027-01');
    expect(shiftMonth('2027-01', -1)).toBe('2026-12');
  });
  it('gera arquivo de calendário com hora ou de dia inteiro', () => {
    const stamp = new Date('2026-12-21T12:00:00Z');
    const timed = buildIcs({ date: '2026-12-21', time: '08:00', title: 'Retorno, UBS' }, stamp);
    expect(timed).toContain('DTSTART:20261221T080000\r\n');
    expect(timed).toContain('SUMMARY:Retorno\\, UBS');
    expect(timed).toContain('DTSTAMP:20261221T120000Z');
    expect(buildIcs({ date: '2027-01-05', title: 'Lembrete' }, stamp)).toContain(
      'DTSTART;VALUE=DATE:20270105',
    );
  });
});

import hospitais from '../../data/hospitais.json';
import { describeKind, hospitalsIn, states, type HospitalList } from '../../data/places';
import { examsAt } from './AgeCells';

describe('hospitais por estado', () => {
  const list: HospitalList = hospitais;
  it('tem pelo menos um hospital em cada um dos 27 estados', () => {
    expect(states).toHaveLength(27);
    for (const [uf] of states) expect(list[uf]?.length, uf).toBeGreaterThan(0);
  });
  it('põe primeiro os da cidade, sem diferenciar acento ou maiúscula', () => {
    const { here, rest } = hospitalsIn(list, 'AL', 'maceio');
    expect(here.length).toBeGreaterThan(0);
    expect(here.every((h) => h.city === 'Maceió')).toBe(true);
    expect(rest.some((h) => h.city === 'Maceió')).toBe(false);
    expect(here.length + rest.length).toBe(list.AL.length);
  });
  it('traduz o tipo de habilitação para palavras simples', () => {
    expect(describeKind('CACON com Serviço de Oncologia Pediátrica')).toEqual({
      label: 'Trata todos os tipos de câncer',
      tags: ['crianças'],
    });
    expect(describeKind('UNACON Exclusiva de Oncologia Pediátrica').label).toBe('Câncer infantil');
    expect(describeKind('UNACON com Serviço de Radioterapia')).toEqual({
      label: 'Trata os cânceres mais comuns',
      tags: ['radioterapia'],
    });
  });
});
describe('células da idade', () => {
  it('conta os exames e vacinas de cada idade', () => {
    expect(examsAt(30, 'feminino')).toBe(2);
    expect(examsAt(55, 'feminino')).toBe(5);
    expect(examsAt(55, 'masculino')).toBe(3);
    expect(examsAt(80, 'feminino')).toBe(2);
  });
});

import cidadesJson from '../../data/cidades.json';
import { fold, nearestHospitals, searchCities, type CityList } from '../../data/places';

const cidades = cidadesJson as unknown as CityList;
import { cancerTypes, groups } from '../../data/cancerTypes';

describe('busca de cidade', () => {
  it('acha a cidade sem acento e põe o nome exato primeiro', () => {
    const withHospital = (city: string, uf: string) =>
      (hospitais as HospitalList)[uf]?.filter(([c]) => fold(c) === fold(city)).length ?? 0;
    expect(searchCities(cidades, 'santo andre', 7, withHospital)[0]).toEqual({
      city: 'Santo André',
      uf: 'SP',
    });
    expect(searchCities(cidades, 'sao paulo')[0]).toEqual({ city: 'São Paulo', uf: 'SP' });
  });
  it('filtra pelo estado quando a pessoa digita a sigla', () => {
    const found = searchCities(cidades, 'Bom Jesus - PI');
    expect(found.every((place) => place.uf === 'PI')).toBe(true);
    expect(found.length).toBeGreaterThan(0);
  });
  it('tem as 5.571 cidades do IBGE e todas as cidades dos hospitais', () => {
    expect(Object.values(cidades).flat()).toHaveLength(5571);
    for (const [uf, rows] of Object.entries(hospitais as HospitalList))
      for (const [city] of rows)
        expect(fold(searchCities(cidades, `${city} - ${uf}`)[0]?.city ?? ''), city).toBe(
          fold(city),
        );
  });
});
describe('tipos de câncer', () => {
  it('cada tipo tem grupo, sinais, prevenção e fonte do INCA, sem repetir', () => {
    expect(cancerTypes.length).toBe(25);
    expect(new Set(cancerTypes.map((t) => t.id)).size).toBe(25);
    for (const type of cancerTypes) {
      expect(groups, type.id).toContain(type.group);
      expect(type.signs.length, type.id).toBeGreaterThan(1);
      expect(type.prevention.length, type.id).toBeGreaterThan(0);
      expect(type.link).toContain('gov.br/inca');
    }
  });
  it('perto de Belo Horizonte, os primeiros hospitais são da própria cidade', () => {
    const near = nearestHospitals(hospitais as HospitalList, cidades, {
      city: 'Belo Horizonte',
      uf: 'MG',
    });
    expect(near[0].city).toBe('Belo Horizonte');
    expect(near.every((h, i) => i === 0 || h.km >= near[i - 1].km)).toBe(true);
  });
});
