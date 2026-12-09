import type { Midi } from '../types';
import { parseFormula, transposeSpelled, type Degree } from './intervals';
import type { Spelled } from './notes';

/** Escalas de 7 notas: servem de modo para um tom (keys.ts). */
export type HeptatonicScaleId =
  | 'major'
  | 'natural-minor'
  | 'harmonic-minor'
  | 'melodic-minor'
  | 'dorian'
  | 'phrygian'
  | 'lydian'
  | 'mixolydian'
  | 'locrian';

export type ScaleId = HeptatonicScaleId | 'major-pentatonic' | 'minor-pentatonic' | 'blues';

export type ScaleDef = { id: ScaleId; name: string; degrees: Degree[] };

function scale(id: ScaleId, name: string, formula: string): ScaleDef {
  return { id, name, degrees: parseFormula(formula) };
}

export const SCALES: Record<ScaleId, ScaleDef> = {
  major: scale('major', 'Maior', '1 2 3 4 5 6 7'),
  'natural-minor': scale('natural-minor', 'Menor natural', '1 2 b3 4 5 b6 b7'),
  'harmonic-minor': scale('harmonic-minor', 'Menor harmônica', '1 2 b3 4 5 b6 7'),
  // Só a forma ascendente; descendo, a melódica é igual à natural.
  'melodic-minor': scale('melodic-minor', 'Menor melódica', '1 2 b3 4 5 6 7'),
  'major-pentatonic': scale('major-pentatonic', 'Pentatônica maior', '1 2 3 5 6'),
  'minor-pentatonic': scale('minor-pentatonic', 'Pentatônica menor', '1 b3 4 5 b7'),
  blues: scale('blues', 'Blues', '1 b3 4 b5 5 b7'),
  dorian: scale('dorian', 'Dórico', '1 2 b3 4 5 6 b7'),
  phrygian: scale('phrygian', 'Frígio', '1 b2 b3 4 5 b6 b7'),
  lydian: scale('lydian', 'Lídio', '1 2 3 #4 5 6 7'),
  mixolydian: scale('mixolydian', 'Mixolídio', '1 2 3 4 5 6 b7'),
  locrian: scale('locrian', 'Lócrio', '1 b2 b3 4 b5 b6 b7'),
};

/** Semitons de cada nota a partir da tônica (a tônica é 0). */
export function scaleSemitones(id: ScaleId): number[] {
  return SCALES[id].degrees.map((degree) => degree.semitones);
}

/** Notas MIDI subindo a partir da tônica; `includeOctave` acrescenta a tônica uma oitava acima. */
export function scaleMidi(tonicMidi: Midi, id: ScaleId, includeOctave = false): Midi[] {
  const notes = scaleSemitones(id).map((semitones) => tonicMidi + semitones);
  return includeOctave ? [...notes, tonicMidi + 12] : notes;
}

/** Notas com grafia correta (Lá menor harmônica = Lá Si Dó Ré Mi Fá Sol♯). */
export function scaleSpelled(tonic: Spelled, id: ScaleId): Spelled[] {
  return SCALES[id].degrees.map((degree) => transposeSpelled(tonic, degree));
}
