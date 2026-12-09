import type { Midi } from '../types';
import { LETTER_PC, LETTERS, type Spelled } from './notes';

/**
 * Um intervalo "escrito": o número (3 = terça) e os semitons. Os dois juntos
 * permitem grafar certo: a 3ª menor de Mi é Sol (3ª = duas letras acima, E→G),
 * nunca Fá𝄪, mesmo que soem iguais.
 */
export type Degree = { number: number; semitones: number };

const MAJOR_OFFSETS = [0, 2, 4, 5, 7, 9, 11];

/** Grau `number` (1–15) da escala maior, alterado por `accidental` (−1 = ♭, +1 = ♯). */
export function makeDegree(number: number, accidental = 0): Degree {
  const octaves = Math.floor((number - 1) / 7);
  return { number, semitones: MAJOR_OFFSETS[(number - 1) % 7] + 12 * octaves + accidental };
}

/** Lê "1", "b3", "#4", "bb7" (grau relativo à escala maior). */
export function parseDegree(text: string): Degree {
  const match = /^(b*|#*)(\d{1,2})$/.exec(text);
  if (!match) throw new Error(`Grau inválido: "${text}"`);
  const marks = match[1];
  const accidental = marks.startsWith('#') ? marks.length : -marks.length;
  return makeDegree(Number(match[2]), accidental);
}

/** "1 3 b5" → graus. */
export function parseFormula(formula: string): Degree[] {
  return formula.split(/\s+/).map(parseDegree);
}

/**
 * Sobe a nota pelo grau dado mantendo a grafia correta: a letra avança
 * `number - 1` posições e a alteração é o que falta para chegar nos semitons.
 */
export function transposeSpelled(note: Spelled, degree: Degree): Spelled {
  const letter = LETTERS[(LETTERS.indexOf(note.letter) + degree.number - 1) % 7];
  const targetPc = (LETTER_PC[note.letter] + note.accidental + degree.semitones) % 12;
  // Diferença normalizada para −6..5 (a alteração é sempre pequena).
  const accidental = ((((targetPc - LETTER_PC[letter] + 6) % 12) + 12) % 12) - 6;
  if (Math.abs(accidental) > 2) {
    throw new Error('Grafia exigiria mais de duas alterações');
  }
  return { letter, accidental };
}

export type IntervalId =
  | 'P1'
  | 'm2'
  | 'M2'
  | 'm3'
  | 'M3'
  | 'P4'
  | 'TT'
  | 'P5'
  | 'm6'
  | 'M6'
  | 'm7'
  | 'M7'
  | 'P8';

export type Interval = {
  id: IntervalId;
  semitones: number;
  /** Número do intervalo (3 = terça). O trítono conta como 4ª aumentada. */
  number: number;
  name: string;
  /** Abreviação pt-BR: "3m", "5J", "TT". */
  abbr: string;
};

export type Direction = 'asc' | 'desc';

export const INTERVALS: readonly Interval[] = [
  { id: 'P1', semitones: 0, number: 1, name: 'Uníssono', abbr: '1J' },
  { id: 'm2', semitones: 1, number: 2, name: 'Segunda menor', abbr: '2m' },
  { id: 'M2', semitones: 2, number: 2, name: 'Segunda maior', abbr: '2M' },
  { id: 'm3', semitones: 3, number: 3, name: 'Terça menor', abbr: '3m' },
  { id: 'M3', semitones: 4, number: 3, name: 'Terça maior', abbr: '3M' },
  { id: 'P4', semitones: 5, number: 4, name: 'Quarta justa', abbr: '4J' },
  { id: 'TT', semitones: 6, number: 4, name: 'Trítono', abbr: 'TT' },
  { id: 'P5', semitones: 7, number: 5, name: 'Quinta justa', abbr: '5J' },
  { id: 'm6', semitones: 8, number: 6, name: 'Sexta menor', abbr: '6m' },
  { id: 'M6', semitones: 9, number: 6, name: 'Sexta maior', abbr: '6M' },
  { id: 'm7', semitones: 10, number: 7, name: 'Sétima menor', abbr: '7m' },
  { id: 'M7', semitones: 11, number: 7, name: 'Sétima maior', abbr: '7M' },
  { id: 'P8', semitones: 12, number: 8, name: 'Oitava justa', abbr: '8J' },
];

export function getInterval(id: IntervalId): Interval {
  const found = INTERVALS.find((interval) => interval.id === id);
  if (!found) throw new Error(`Intervalo desconhecido: ${id}`);
  return found;
}

/** Intervalo simples (0–12 semitons) com essa distância, ou undefined se maior. */
export function intervalFromSemitones(semitones: number): Interval | undefined {
  return INTERVALS.find((interval) => interval.semitones === Math.abs(semitones));
}

/** Aplica o intervalo a uma nota, para cima ('asc') ou para baixo ('desc'). */
export function applyInterval(
  midi: Midi,
  interval: Interval | IntervalId,
  direction: Direction = 'asc',
): Midi {
  const { semitones } = typeof interval === 'string' ? getInterval(interval) : interval;
  return direction === 'asc' ? midi + semitones : midi - semitones;
}

/** Intervalo e direção entre duas notas (undefined se passar de uma oitava). */
export function intervalBetween(
  from: Midi,
  to: Midi,
): { interval: Interval; direction: Direction } | undefined {
  const interval = intervalFromSemitones(to - from);
  return interval && { interval, direction: to >= from ? 'asc' : 'desc' };
}
