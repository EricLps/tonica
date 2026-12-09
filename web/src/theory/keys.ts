import type { Midi } from '../types';
import { chordMidi, identifyChord, type ChordId } from './chords';
import { makeDegree, transposeSpelled } from './intervals';
import { spelledToMidi, type Spelled } from './notes';
import { scaleMidi, scaleSemitones, scaleSpelled, type HeptatonicScaleId } from './scales';

/** Tom = tônica (com grafia, ex. Fá♯) + modo (escala de 7 notas). */
export type Key = { tonic: Spelled; mode: HeptatonicScaleId };

/** Escala do tom, subindo a partir da tônica na oitava dada (Dó4 = 60). */
export function keyScaleMidi(key: Key, octave = 4, includeOctave = false): Midi[] {
  return scaleMidi(spelledToMidi(key.tonic, octave), key.mode, includeOctave);
}

export function keyScaleSpelled(key: Key): Spelled[] {
  return scaleSpelled(key.tonic, key.mode);
}

export type FieldChord = {
  /** 1–7 */
  degree: number;
  /** Numeral da tríade: I, ii, iii, IV, V, vi, vii° */
  roman: string;
  root: Spelled;
  triad: ChordId;
  tetrad: ChordId;
  triadMidi: Midi[];
  tetradMidi: Midi[];
};

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];

function romanForTriad(index: number, triad: ChordId): string {
  const numeral = ROMAN[index];
  switch (triad) {
    case 'major':
      return numeral;
    case 'aug':
      return `${numeral}+`;
    case 'dim':
      return `${numeral.toLowerCase()}°`;
    default:
      return numeral.toLowerCase();
  }
}

/**
 * Campo harmônico: em cada grau, empilha terças usando só as notas da escala
 * (graus i, i+2, i+4 para a tríade; mais i+6 para a tétrade).
 */
export function harmonicField(key: Key, octave = 4): FieldChord[] {
  const offsets = scaleSemitones(key.mode);
  const roots = keyScaleSpelled(key);
  const tonicMidi = spelledToMidi(key.tonic, octave);

  return offsets.map((rootOffset, i) => {
    // Semitons, a partir do grau i, da nota `steps` graus acima (pode passar da oitava).
    const above = (steps: number) =>
      offsets[(i + steps) % 7] + 12 * Math.floor((i + steps) / 7) - rootOffset;
    const triad = identifyChord([0, above(2), above(4)]);
    const tetrad = identifyChord([0, above(2), above(4), above(6)]);
    if (!triad || !tetrad) {
      throw new Error(`Acorde não catalogado no grau ${i + 1} de ${key.mode}`);
    }
    const rootMidi = tonicMidi + rootOffset;
    return {
      degree: i + 1,
      roman: romanForTriad(i, triad),
      root: roots[i],
      triad,
      tetrad,
      triadMidi: chordMidi(rootMidi, triad),
      tetradMidi: chordMidi(rootMidi, tetrad),
    };
  });
}

// Sufixo → acorde, conforme o numeral seja maiúsculo (maior) ou minúsculo (menor).
const ROMAN_SUFFIX: Record<string, { upper: ChordId; lower: ChordId }> = {
  '': { upper: 'major', lower: 'minor' },
  '7': { upper: 'dom7', lower: 'm7' },
  maj7: { upper: 'maj7', lower: 'mMaj7' },
  '+': { upper: 'aug', lower: 'aug' },
  '+maj7': { upper: 'augMaj7', lower: 'augMaj7' },
  '°': { upper: 'dim', lower: 'dim' },
  '°7': { upper: 'dim7', lower: 'dim7' },
  ø: { upper: 'm7b5', lower: 'm7b5' },
  ø7: { upper: 'm7b5', lower: 'm7b5' },
};

const ROMAN_PATTERN =
  /^([♭♯b#]*)(VII|VI|IV|V|III|II|I|vii|vi|iv|v|iii|ii|i)(°7|°|ø7|ø|\+maj7|\+|maj7|7)?$/;

export type RomanChord = { root: Spelled; chord: ChordId; midi: Midi[] };

/**
 * Acorde de um grau em numeral romano: "vi", "♭VII", "V7", "ii7", "vii°", "viiø7".
 *
 * Convenção (a mesma de docs/SPEC.md, "i–♭VI–♭VII"): a fundamental é medida na
 * escala MAIOR da tônica, e ♭/♯ alteram a partir dela. Maiúscula = acorde maior,
 * minúscula = menor. Por isso só a tônica importa (o modo não): em Lá menor,
 * "♭VII" = Sol maior e "V" = Mi maior.
 */
export function romanChord(key: Pick<Key, 'tonic'>, roman: string, octave = 4): RomanChord {
  const match = ROMAN_PATTERN.exec(roman);
  if (!match) throw new Error(`Numeral romano inválido: "${roman}"`);
  const [, marks, numeral, suffix = ''] = match;

  const isUpper = numeral === numeral.toUpperCase();
  const entry = ROMAN_SUFFIX[suffix];
  const chord = isUpper ? entry.upper : entry.lower;

  const flats = (marks.match(/[♭b]/g) ?? []).length;
  const sharps = (marks.match(/[♯#]/g) ?? []).length;
  const degree = makeDegree(ROMAN.indexOf(numeral.toUpperCase()) + 1, sharps - flats);

  const rootMidi = spelledToMidi(key.tonic, octave) + degree.semitones;
  return {
    root: transposeSpelled(key.tonic, degree),
    chord,
    midi: chordMidi(rootMidi, chord),
  };
}
