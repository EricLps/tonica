import { describe, expect, it } from 'vitest';
import {
  INTERVALS,
  applyInterval,
  getInterval,
  intervalBetween,
  makeDegree,
  parseDegree,
  transposeSpelled,
} from './intervals';
import { parseNote, spelledName } from './notes';

describe('tabela de intervalos', () => {
  it('semitons, nomes e abreviações em pt-BR', () => {
    expect(getInterval('m3')).toMatchObject({ semitones: 3, name: 'Terça menor', abbr: '3m' });
    expect(getInterval('P5')).toMatchObject({ semitones: 7, name: 'Quinta justa', abbr: '5J' });
    expect(getInterval('TT')).toMatchObject({ semitones: 6, name: 'Trítono' });
    expect(getInterval('P8').semitones).toBe(12);
  });

  it('tem um intervalo para cada semitom de 0 a 12', () => {
    expect(INTERVALS.map((i) => i.semitones)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  });
});

describe('applyInterval', () => {
  it('Dó4 + 3M = Mi4 (ascendente) e Dó4 − 3M = 56 (descendente)', () => {
    expect(applyInterval(60, 'M3')).toBe(64);
    expect(applyInterval(60, 'M3', 'desc')).toBe(56);
  });

  it('Dó4 + 5J = Sol4 e 8J dobra a frequência (12 semitons)', () => {
    expect(applyInterval(60, 'P5')).toBe(67);
    expect(applyInterval(60, 'P8')).toBe(72);
    expect(applyInterval(72, getInterval('P8'), 'desc')).toBe(60);
  });
});

describe('intervalBetween', () => {
  it('identifica intervalo e direção', () => {
    expect(intervalBetween(60, 67)).toMatchObject({ interval: { id: 'P5' }, direction: 'asc' });
    expect(intervalBetween(67, 60)).toMatchObject({ interval: { id: 'P5' }, direction: 'desc' });
  });

  it('além de uma oitava não é intervalo simples', () => {
    expect(intervalBetween(60, 75)).toBeUndefined();
  });
});

describe('graus', () => {
  it('parseDegree lê alterações', () => {
    expect(parseDegree('1')).toEqual({ number: 1, semitones: 0 });
    expect(parseDegree('b3')).toEqual({ number: 3, semitones: 3 });
    expect(parseDegree('#4')).toEqual({ number: 4, semitones: 6 });
    expect(parseDegree('bb7')).toEqual({ number: 7, semitones: 9 });
    expect(parseDegree('9')).toEqual({ number: 9, semitones: 14 });
    expect(() => parseDegree('x3')).toThrow();
  });

  it('makeDegree(7, -1) é a sétima menor', () => {
    expect(makeDegree(7, -1)).toEqual({ number: 7, semitones: 10 });
  });
});

describe('transposeSpelled (grafia correta)', () => {
  const up = (note: string, interval: Parameters<typeof getInterval>[0]) =>
    spelledName(transposeSpelled(parseNote(note), getInterval(interval)), 'letters');

  it('3ª menor de Mi é Sol, não Fá𝄪', () => {
    expect(up('E', 'm3')).toBe('G');
  });

  it('3ª maior de Mi é Sol♯', () => {
    expect(up('E', 'M3')).toBe('G♯');
  });

  it('5ª justa de Si é Fá♯; 5ª justa de Fá♯ é Dó♯', () => {
    expect(up('B', 'P5')).toBe('F♯');
    expect(up('F#', 'P5')).toBe('C♯');
  });

  it('7ª maior de Fá♯ é Mi♯ e 3ª maior de Sol♭ é Si♭', () => {
    expect(up('F#', 'M7')).toBe('E♯');
    expect(up('Gb', 'M3')).toBe('B♭');
  });

  it('enarmonia: 3ª menor de Mi é Sol (não Fá𝄪)', () => {
    const result = up('E', 'm3');
    expect(result).toBe('G');
    expect(result).not.toBe('F𝄪');
  });

  it('enarmonia: 6ª menor de Dó é Lá♭ (não Sol♯)', () => {
    const result = up('C', 'm6');
    expect(result).toBe('A♭');
    expect(result).not.toBe('G♯');
  });

  it('trítono conta como 4ª aumentada: Dó → Fá♯', () => {
    expect(up('C', 'TT')).toBe('F♯');
  });
});
