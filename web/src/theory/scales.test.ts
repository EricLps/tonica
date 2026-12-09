import { describe, expect, it } from 'vitest';
import { parseNote, spelledName } from './notes';
import { SCALES, scaleMidi, scaleSpelled, type ScaleId } from './scales';

const names = (tonic: string, id: ScaleId) =>
  scaleSpelled(parseNote(tonic), id).map((n) => spelledName(n, 'letters'));

describe('scaleMidi (Dó4 = 60)', () => {
  it('Dó maior = teclas brancas de Dó a Si', () => {
    expect(scaleMidi(60, 'major')).toEqual([60, 62, 64, 65, 67, 69, 71]);
  });

  it('includeOctave acrescenta a tônica oitava acima', () => {
    expect(scaleMidi(60, 'major', true)).toEqual([60, 62, 64, 65, 67, 69, 71, 72]);
  });

  it('Lá menor natural = teclas brancas de Lá a Sol', () => {
    expect(scaleMidi(69, 'natural-minor')).toEqual([69, 71, 72, 74, 76, 77, 79]);
  });

  it('Dó pentatônica menor = Dó Mi♭ Fá Sol Si♭', () => {
    expect(scaleMidi(60, 'minor-pentatonic')).toEqual([60, 63, 65, 67, 70]);
  });

  it('Dó pentatônica maior = Dó Ré Mi Sol Lá', () => {
    expect(scaleMidi(60, 'major-pentatonic')).toEqual([60, 62, 64, 67, 69]);
  });

  it('todas as escalas começam na tônica e sobem', () => {
    for (const id of Object.keys(SCALES) as ScaleId[]) {
      const notes = scaleMidi(60, id);
      expect(notes[0]).toBe(60);
      expect([...notes].sort((a, b) => a - b)).toEqual(notes);
      expect(notes[notes.length - 1]).toBeLessThan(72);
    }
  });
});

describe('scaleSpelled (grafia)', () => {
  it('Lá menor harmônica = Lá Si Dó Ré Mi Fá Sol♯', () => {
    expect(names('A', 'harmonic-minor')).toEqual(['A', 'B', 'C', 'D', 'E', 'F', 'G♯']);
  });

  it('Lá menor melódica = Lá Si Dó Ré Mi Fá♯ Sol♯', () => {
    expect(names('A', 'melodic-minor')).toEqual(['A', 'B', 'C', 'D', 'E', 'F♯', 'G♯']);
  });

  it('Sol maior tem Fá♯', () => {
    expect(names('G', 'major')).toEqual(['G', 'A', 'B', 'C', 'D', 'E', 'F♯']);
  });

  it('Fá♯ maior tem Mi♯ e Sol♭ maior tem Dó♭ (uma letra por grau)', () => {
    expect(names('F#', 'major')).toEqual(['F♯', 'G♯', 'A♯', 'B', 'C♯', 'D♯', 'E♯']);
    expect(names('Gb', 'major')).toEqual(['G♭', 'A♭', 'B♭', 'C♭', 'D♭', 'E♭', 'F']);
  });

  it('Dó blues = Dó Mi♭ Fá Sol♭ Sol Si♭', () => {
    expect(names('C', 'blues')).toEqual(['C', 'E♭', 'F', 'G♭', 'G', 'B♭']);
  });

  it('modos: Ré dórico, Mi frígio, Fá lídio, Sol mixolídio, Si lócrio = teclas brancas', () => {
    expect(names('D', 'dorian')).toEqual(['D', 'E', 'F', 'G', 'A', 'B', 'C']);
    expect(names('E', 'phrygian')).toEqual(['E', 'F', 'G', 'A', 'B', 'C', 'D']);
    expect(names('F', 'lydian')).toEqual(['F', 'G', 'A', 'B', 'C', 'D', 'E']);
    expect(names('G', 'mixolydian')).toEqual(['G', 'A', 'B', 'C', 'D', 'E', 'F']);
    expect(names('B', 'locrian')).toEqual(['B', 'C', 'D', 'E', 'F', 'G', 'A']);
  });

  it('Fá♯ maior termina em Mi♯, não Fá', () => {
    const notes = names('F#', 'major');
    expect(notes).toEqual(['F♯', 'G♯', 'A♯', 'B', 'C♯', 'D♯', 'E♯']);
    expect(notes).not.toContain('F');
  });

  it('Si♭ menor natural = B♭ C D♭ E♭ F G♭ A♭', () => {
    expect(names('Bb', 'natural-minor')).toEqual(['B♭', 'C', 'D♭', 'E♭', 'F', 'G♭', 'A♭']);
  });

  it('Mi♭ menor harmônica = E♭ F G♭ A♭ B♭ C♭ D', () => {
    expect(names('Eb', 'harmonic-minor')).toEqual(['E♭', 'F', 'G♭', 'A♭', 'B♭', 'C♭', 'D']);
  });

  it('Mi blues = E G A B♭ B D', () => {
    expect(names('E', 'blues')).toEqual(['E', 'G', 'A', 'B♭', 'B', 'D']);
  });

  it('Dó dórico = Dó Ré Mi♭ Fá Sol Lá Si♭', () => {
    expect(names('C', 'dorian')).toEqual(['C', 'D', 'E♭', 'F', 'G', 'A', 'B♭']);
  });
});
