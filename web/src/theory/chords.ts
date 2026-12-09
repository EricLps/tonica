import type { Midi } from '../types';
import { parseFormula, transposeSpelled, type Degree } from './intervals';
import { spelledName, type Notation, type Spelled } from './notes';

export type ChordId =
  | 'major'
  | 'minor'
  | 'dim'
  | 'aug'
  | 'dom7'
  | 'maj7'
  | 'm7'
  | 'm7b5'
  // Os três abaixo existem para o campo harmônico das menores harmônica e melódica.
  | 'mMaj7'
  | 'dim7'
  | 'augMaj7';

export type ChordDef = {
  id: ChordId;
  name: string;
  /** Sufixo da cifra: '', 'm', 'dim', '7', 'maj7'... */
  symbol: string;
  /** Graus relativos à escala maior da fundamental. */
  degrees: Degree[];
};

function chord(id: ChordId, name: string, symbol: string, formula: string): ChordDef {
  return { id, name, symbol, degrees: parseFormula(formula) };
}

export const CHORDS: Record<ChordId, ChordDef> = {
  major: chord('major', 'Maior', '', '1 3 5'),
  minor: chord('minor', 'Menor', 'm', '1 b3 5'),
  dim: chord('dim', 'Diminuto', 'dim', '1 b3 b5'),
  aug: chord('aug', 'Aumentado', 'aug', '1 3 #5'),
  dom7: chord('dom7', 'Dominante (com sétima)', '7', '1 3 5 b7'),
  maj7: chord('maj7', 'Sétima maior', 'maj7', '1 3 5 7'),
  m7: chord('m7', 'Menor com sétima', 'm7', '1 b3 5 b7'),
  m7b5: chord('m7b5', 'Meio-diminuto', 'm7♭5', '1 b3 b5 b7'),
  mMaj7: chord('mMaj7', 'Menor com sétima maior', 'm(maj7)', '1 b3 5 7'),
  dim7: chord('dim7', 'Diminuto com sétima', 'dim7', '1 b3 b5 bb7'),
  augMaj7: chord('augMaj7', 'Aumentado com sétima maior', 'maj7♯5', '1 3 #5 7'),
};

/** Notas MIDI do acorde, em posição fundamental, a partir da fundamental. */
export function chordMidi(rootMidi: Midi, id: ChordId): Midi[] {
  return CHORDS[id].degrees.map((degree) => rootMidi + degree.semitones);
}

/** Notas com grafia correta (Sol7 = Sol Si Ré Fá; Dó dim7 = Dó Mi♭ Sol♭ Si𝄫). */
export function chordSpelled(root: Spelled, id: ChordId): Spelled[] {
  return CHORDS[id].degrees.map((degree) => transposeSpelled(root, degree));
}

/** Cifra: "Dó", "Rém7", "G7", "Bm7♭5". */
export function chordSymbol(root: Spelled, id: ChordId, notation: Notation = 'solfege'): string {
  return spelledName(root, notation) + CHORDS[id].symbol;
}

/** Descobre o acorde pelos semitons a partir da fundamental: [0, 4, 7] → 'major'. */
export function identifyChord(semitonesFromRoot: number[]): ChordId | undefined {
  const key = semitonesFromRoot.join(',');
  return (Object.values(CHORDS) as ChordDef[]).find(
    (def) => def.degrees.map((d) => d.semitones).join(',') === key,
  )?.id;
}
