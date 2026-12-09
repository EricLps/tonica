import { describe, expect, it } from 'vitest';
import {
  CHORDS,
  chordMidi,
  chordSpelled,
  chordSymbol,
  identifyChord,
  type ChordId,
} from './chords';
import { parseNote, spelledName } from './notes';

const names = (root: string, id: ChordId) =>
  chordSpelled(parseNote(root), id).map((n) => spelledName(n, 'letters'));

describe('chordMidi (a partir de Dó4 = 60)', () => {
  it('Dó maior = Dó Mi Sol', () => {
    expect(chordMidi(60, 'major')).toEqual([60, 64, 67]);
  });

  it('Dó menor = Dó Mi♭ Sol', () => {
    expect(chordMidi(60, 'minor')).toEqual([60, 63, 67]);
  });

  it('Dó diminuto = Dó Mi♭ Sol♭; Dó aumentado = Dó Mi Sol♯', () => {
    expect(chordMidi(60, 'dim')).toEqual([60, 63, 66]);
    expect(chordMidi(60, 'aug')).toEqual([60, 64, 68]);
  });

  it('Sol7 = Sol Si Ré Fá', () => {
    expect(chordMidi(67, 'dom7')).toEqual([67, 71, 74, 77]);
  });

  it('Dómaj7 = Dó Mi Sol Si; Rém7 = Ré Fá Lá Dó', () => {
    expect(chordMidi(60, 'maj7')).toEqual([60, 64, 67, 71]);
    expect(chordMidi(62, 'm7')).toEqual([62, 65, 69, 72]);
  });

  it('Sim7♭5 = Si Ré Fá Lá', () => {
    expect(chordMidi(71, 'm7b5')).toEqual([71, 74, 77, 81]);
  });
});

describe('chordSpelled (grafia)', () => {
  it('Mi maior = Mi Sol♯ Si', () => {
    expect(names('E', 'major')).toEqual(['E', 'G♯', 'B']);
  });

  it('Si♭7 = Si♭ Ré Fá Lá♭', () => {
    expect(names('Bb', 'dom7')).toEqual(['B♭', 'D', 'F', 'A♭']);
  });

  it('Si m7♭5 = Si Ré Fá Lá', () => {
    expect(names('B', 'm7b5')).toEqual(['B', 'D', 'F', 'A']);
  });

  it('Dó dim7 = Dó Mi♭ Sol♭ Si𝄫', () => {
    expect(names('C', 'dim7')).toEqual(['C', 'E♭', 'G♭', 'B𝄫']);
  });

  it('Dó aumentado = Dó Mi Sol♯', () => {
    expect(names('C', 'aug')).toEqual(['C', 'E', 'G♯']);
  });
});

describe('chordSymbol', () => {
  it('cifras em solfejo e em letras', () => {
    expect(chordSymbol(parseNote('C'), 'major')).toBe('Dó');
    expect(chordSymbol(parseNote('D'), 'm7')).toBe('Rém7');
    expect(chordSymbol(parseNote('G'), 'dom7', 'letters')).toBe('G7');
    expect(chordSymbol(parseNote('B'), 'm7b5', 'letters')).toBe('Bm7♭5');
  });
});

describe('identifyChord', () => {
  it('reconhece cada acorde pelos semitons', () => {
    for (const def of Object.values(CHORDS)) {
      expect(identifyChord(def.degrees.map((d) => d.semitones))).toBe(def.id);
    }
    expect(identifyChord([0, 1, 2])).toBeUndefined();
  });
});
