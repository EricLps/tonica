import { describe, expect, it } from 'vitest';
import { chordSymbol } from './chords';
import { harmonicField, keyScaleMidi, keyScaleSpelled, romanChord, type Key } from './keys';
import { parseNote, pitchClass, spelledName } from './notes';
import { SCALES, type HeptatonicScaleId } from './scales';

const key = (tonic: string, mode: HeptatonicScaleId): Key => ({ tonic: parseNote(tonic), mode });
const pcs = (midi: number[]) => midi.map(pitchClass);

describe('escala do tom', () => {
  it('Dó maior em MIDI', () => {
    expect(keyScaleMidi(key('C', 'major'))).toEqual([60, 62, 64, 65, 67, 69, 71]);
  });

  it('Sol maior tem Fá♯', () => {
    expect(keyScaleSpelled(key('G', 'major')).map((n) => spelledName(n, 'letters'))).toEqual([
      'G', 'A', 'B', 'C', 'D', 'E', 'F♯',
    ]);
    expect(keyScaleMidi(key('G', 'major'))).toEqual([67, 69, 71, 72, 74, 76, 78]);
  });
});

describe('campo harmônico de Sol maior', () => {
  const field = harmonicField(key('G', 'major'));

  it('tríades: G Am Bm C D Em F♯dim', () => {
    const symbols = field.map((f) => chordSymbol(f.root, f.triad, 'letters'));
    expect(symbols).toEqual(['G', 'Am', 'Bm', 'C', 'D', 'Em', 'F♯dim']);
  });

  it('tétrades: Gmaj7 Am7 Bm7 Cmaj7 D7 Em7 F♯m7♭5', () => {
    const symbols = field.map((f) => chordSymbol(f.root, f.tetrad, 'letters'));
    expect(symbols).toEqual(['Gmaj7', 'Am7', 'Bm7', 'Cmaj7', 'D7', 'Em7', 'F♯m7♭5']);
  });

  it('numerais romanos: I ii iii IV V vi vii°', () => {
    expect(field.map((f) => f.roman)).toEqual(['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°']);
  });

  it('notas MIDI do I (Sol Si Ré) e do V7 (Ré Fá♯ Lá Dó)', () => {
    expect(field[0].triadMidi).toEqual([67, 71, 74]);
    expect(field[4].tetradMidi).toEqual([74, 78, 81, 84]);
  });
});

describe('campo harmônico de Dó maior', () => {
  it('Dó Rém Mim Fá Sol Lám Sidim', () => {
    const field = harmonicField(key('C', 'major'));
    expect(field.map((f) => chordSymbol(f.root, f.triad))).toEqual([
      'Dó', 'Rém', 'Mim', 'Fá', 'Sol', 'Lám', 'Sidim',
    ]);
    expect(field[0].triadMidi).toEqual([60, 64, 67]);
  });
});

describe('campo harmônico de Lá menor', () => {
  it('natural: Am Bdim C Dm Em F G', () => {
    const field = harmonicField(key('A', 'natural-minor'));
    expect(field.map((f) => chordSymbol(f.root, f.triad, 'letters'))).toEqual([
      'Am', 'Bdim', 'C', 'Dm', 'Em', 'F', 'G',
    ]);
    expect(field.map((f) => f.roman)).toEqual(['i', 'ii°', 'III', 'iv', 'v', 'VI', 'VII']);
  });

  it('harmônica: o V é Mi Sol♯ Si (maior) e o vii° é Sol♯ dim', () => {
    const field = harmonicField(key('A', 'harmonic-minor'));
    const v = field[4];
    expect(chordSymbol(v.root, v.triad, 'letters')).toBe('E');
    expect(pcs(v.triadMidi)).toEqual([4, 8, 11]); // Mi, Sol♯, Si
    expect(field.map((f) => chordSymbol(f.root, f.tetrad, 'letters'))).toEqual([
      'Am(maj7)', 'Bm7♭5', 'Cmaj7♯5', 'Dm7', 'E7', 'Fmaj7', 'G♯dim7',
    ]);
  });
});

describe('campos harmônicos completos', () => {
  const rows = (k: Key) =>
    harmonicField(k).map((f) => [
      spelledName(f.root, 'letters'),
      f.roman,
      f.triad,
      f.tetrad,
    ]);

  it('Dó menor melódica: i(mMaj7) ii(m7) III+(augMaj7) IV(dom7) V(dom7) vi°(m7b5) vii°(m7b5)', () => {
    expect(rows(key('C', 'melodic-minor'))).toEqual([
      ['C', 'i', 'minor', 'mMaj7'],
      ['D', 'ii', 'minor', 'm7'],
      ['E♭', 'III+', 'aug', 'augMaj7'],
      ['F', 'IV', 'major', 'dom7'],
      ['G', 'V', 'major', 'dom7'],
      ['A', 'vi°', 'dim', 'm7b5'],
      ['B', 'vii°', 'dim', 'm7b5'],
    ]);
  });

  it('Mi frígio: i(m7) II(maj7) III(dom7) iv(m7) v°(m7b5) VI(maj7) vii(m7)', () => {
    expect(rows(key('E', 'phrygian'))).toEqual([
      ['E', 'i', 'minor', 'm7'],
      ['F', 'II', 'major', 'maj7'],
      ['G', 'III', 'major', 'dom7'],
      ['A', 'iv', 'minor', 'm7'],
      ['B', 'v°', 'dim', 'm7b5'],
      ['C', 'VI', 'major', 'maj7'],
      ['D', 'vii', 'minor', 'm7'],
    ]);
  });
});

describe('graus emprestados em Dó maior', () => {
  const c = key('C', 'major');
  const describeRoman = (roman: string) => {
    const result = romanChord(c, roman);
    return [spelledName(result.root, 'letters'), result.chord];
  };

  it('♭VII = Si♭ maior, ♭VI = Lá♭ maior, ♭III = Mi♭ maior', () => {
    expect(describeRoman('♭VII')).toEqual(['B♭', 'major']);
    expect(describeRoman('♭VI')).toEqual(['A♭', 'major']);
    expect(describeRoman('♭III')).toEqual(['E♭', 'major']);
  });

  it('iv = Fá menor, V7 = Sol dom7, viiø7 = Si m7b5', () => {
    expect(describeRoman('iv')).toEqual(['F', 'minor']);
    expect(describeRoman('V7')).toEqual(['G', 'dom7']);
    expect(describeRoman('viiø7')).toEqual(['B', 'm7b5']);
  });

  it('notas MIDI dos graus emprestados', () => {
    expect(romanChord(c, '♭VI').midi).toEqual([68, 72, 75]); // Lá♭ Dó Mi♭
    expect(romanChord(c, '♭III').midi).toEqual([63, 67, 70]); // Mi♭ Sol Si♭
    expect(romanChord(c, 'iv').midi).toEqual([65, 68, 72]); // Fá Lá♭ Dó
  });
});

describe('campo harmônico: todos os modos', () => {
  it('cada grau de cada modo cai em um acorde catalogado', () => {
    for (const mode of Object.keys(SCALES) as HeptatonicScaleId[]) {
      if (SCALES[mode].degrees.length !== 7) continue;
      expect(() => harmonicField(key('C', mode))).not.toThrow();
    }
  });

  it('Ré dórico tem as mesmas notas do campo de Dó maior', () => {
    const dorian = harmonicField(key('D', 'dorian')).map((f) => chordSymbol(f.root, f.triad));
    expect(dorian).toEqual(['Rém', 'Mim', 'Fá', 'Sol', 'Lám', 'Sidim', 'Dó']);
  });
});

describe('romanChord', () => {
  const c = key('C', 'major');

  it('vi em Dó maior = Lá Dó Mi', () => {
    expect(romanChord(c, 'vi').midi).toEqual([69, 72, 76]);
  });

  it('♭VII em Dó maior = Si♭ Ré Fá (aceita ♭ e b)', () => {
    expect(romanChord(c, '♭VII').midi).toEqual([70, 74, 77]);
    expect(romanChord(c, 'bVII').midi).toEqual([70, 74, 77]);
    expect(spelledName(romanChord(c, '♭VII').root, 'letters')).toBe('B♭');
  });

  it('V7 em Dó maior = Sol Si Ré Fá', () => {
    expect(pcs(romanChord(c, 'V7').midi)).toEqual([7, 11, 2, 5]);
  });

  it('ii7, vii°, viiø7, I, IV', () => {
    expect(romanChord(c, 'ii7').chord).toBe('m7');
    expect(romanChord(c, 'vii°').chord).toBe('dim');
    expect(romanChord(c, 'viiø7').chord).toBe('m7b5');
    expect(romanChord(c, 'I').midi).toEqual([60, 64, 67]);
    expect(pcs(romanChord(c, 'IV').midi)).toEqual([5, 9, 0]);
  });

  it('♯iv°: grau alterado para cima', () => {
    const chord = romanChord(c, '♯iv°');
    expect(spelledName(chord.root, 'letters')).toBe('F♯');
    expect(chord.chord).toBe('dim');
  });

  it('V de Lá menor harmônica = Mi Sol♯ Si', () => {
    const chord = romanChord(key('A', 'harmonic-minor'), 'V');
    expect(pcs(chord.midi)).toEqual([4, 8, 11]);
  });

  it('em Lá menor: i–♭VI–♭VII = Lá menor, Fá maior, Sol maior', () => {
    const a = key('A', 'natural-minor');
    expect(['i', '♭VI', '♭VII'].map((r) => chordSymbol(romanChord(a, r).root, romanChord(a, r).chord, 'letters'))).toEqual([
      'Am', 'F', 'G',
    ]);
  });

  it('rejeita numeral inválido', () => {
    expect(() => romanChord(c, 'VIII')).toThrow();
    expect(() => romanChord(c, 'x')).toThrow();
  });
});
