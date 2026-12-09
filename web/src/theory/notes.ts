import type { Midi } from '../types';

export { midiToFrequency } from './midi';

/** Letra da nota (nome em inglês, usado internamente). Dó = C, Ré = D... */
export type Letter = 'C' | 'D' | 'E' | 'F' | 'G' | 'A' | 'B';

/**
 * Nota com grafia: letra + alteração (−2 𝄫, −1 ♭, 0, +1 ♯, +2 𝄪).
 * Um número MIDI sozinho não diz se a nota é Sol♯ ou Lá♭; a grafia diz.
 */
export type Spelled = { letter: Letter; accidental: number };

/** 'solfege' = Dó Ré Mi...; 'letters' = C D E... (ajuste do usuário). */
export type Notation = 'solfege' | 'letters';

/** Para um MIDI sem grafia, qual alteração usar nas teclas pretas. */
export type AccidentalPreference = 'sharp' | 'flat';

export const LETTERS: readonly Letter[] = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];

/** Classe de altura (0–11) de cada letra natural. */
export const LETTER_PC: Record<Letter, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

const SOLFEGE: Record<Letter, string> = {
  C: 'Dó',
  D: 'Ré',
  E: 'Mi',
  F: 'Fá',
  G: 'Sol',
  A: 'Lá',
  B: 'Si',
};

const ACCIDENTAL_SYMBOLS: Record<number, string> = { [-2]: '𝄫', [-1]: '♭', 0: '', 1: '♯', 2: '𝄪' };

function sp(letter: Letter, accidental: number): Spelled {
  return { letter, accidental };
}

// Grafia padrão de cada classe de altura (0 = Dó ... 11 = Si).
const SHARP_SPELLING: Spelled[] = [
  sp('C', 0), sp('C', 1), sp('D', 0), sp('D', 1), sp('E', 0), sp('F', 0),
  sp('F', 1), sp('G', 0), sp('G', 1), sp('A', 0), sp('A', 1), sp('B', 0),
];
const FLAT_SPELLING: Spelled[] = [
  sp('C', 0), sp('D', -1), sp('D', 0), sp('E', -1), sp('E', 0), sp('F', 0),
  sp('G', -1), sp('G', 0), sp('A', -1), sp('A', 0), sp('B', -1), sp('B', 0),
];

/** Oitava científica de um MIDI (Dó4 = 60 → 4). */
export function midiOctave(midi: Midi): number {
  return Math.floor(midi / 12) - 1;
}

/** Classe de altura (0–11) de um MIDI. */
export function pitchClass(midi: Midi): number {
  return ((midi % 12) + 12) % 12;
}

/** MIDI de uma nota com grafia. A oitava segue a letra: Cb4 = 59, B♯3 = 60. */
export function spelledToMidi(note: Spelled, octave: number): Midi {
  return 12 * (octave + 1) + LETTER_PC[note.letter] + note.accidental;
}

/** Grafia de um MIDI sem contexto de tom (escolhe ♯ ou ♭ pela preferência). */
export function midiToSpelled(midi: Midi, prefer: AccidentalPreference = 'sharp'): Spelled {
  const table = prefer === 'sharp' ? SHARP_SPELLING : FLAT_SPELLING;
  return table[pitchClass(midi)];
}

/** Nome de uma nota com grafia: "Sol♯", "B♭", "Fá𝄪". */
export function spelledName(note: Spelled, notation: Notation = 'solfege'): string {
  const symbol = ACCIDENTAL_SYMBOLS[note.accidental];
  if (symbol === undefined) {
    throw new Error(`Alteração fora do intervalo suportado: ${note.accidental}`);
  }
  const base = notation === 'solfege' ? SOLFEGE[note.letter] : note.letter;
  return base + symbol;
}

export type MidiNameOptions = {
  notation?: Notation;
  prefer?: AccidentalPreference;
  /** Se true, acrescenta a oitava: "Lá4". */
  octave?: boolean;
};

/** Nome de um MIDI para exibição quando não há tom: "Dó♯", "D♭", "Lá4". */
export function midiToName(midi: Midi, options: MidiNameOptions = {}): string {
  const { notation = 'solfege', prefer = 'sharp', octave = false } = options;
  const name = spelledName(midiToSpelled(midi, prefer), notation);
  return octave ? `${name}${midiOctave(midi)}` : name;
}

/** Lê "C", "F#", "Bb", "Ebb" (letras em inglês). Útil em testes e conteúdo. */
export function parseNote(text: string): Spelled {
  const match = /^([A-G])(#{0,2}|b{0,2})$/.exec(text);
  if (!match) throw new Error(`Nota inválida: "${text}"`);
  const marks = match[2];
  const accidental = marks.startsWith('#') ? marks.length : -marks.length;
  return { letter: match[1] as Letter, accidental };
}
