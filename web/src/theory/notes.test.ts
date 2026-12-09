import { describe, expect, it } from 'vitest';
import {
  midiToFrequency,
  midiToName,
  midiToSpelled,
  parseNote,
  spelledName,
  spelledToMidi,
} from './notes';

describe('midiToName', () => {
  it('Dó4 (60) em solfejo e em letras', () => {
    expect(midiToName(60)).toBe('Dó');
    expect(midiToName(60, { notation: 'letters' })).toBe('C');
  });

  it('tecla preta: ♯ por padrão, ♭ se pedido', () => {
    expect(midiToName(61)).toBe('Dó♯');
    expect(midiToName(61, { prefer: 'flat' })).toBe('Ré♭');
    expect(midiToName(70, { notation: 'letters', prefer: 'flat' })).toBe('B♭');
  });

  it('com oitava: Lá4 = 69, Dó4 = 60', () => {
    expect(midiToName(69, { octave: true })).toBe('Lá4');
    expect(midiToName(60, { octave: true, notation: 'letters' })).toBe('C4');
    expect(midiToName(59, { octave: true })).toBe('Si3');
  });
});

describe('spelledName', () => {
  it('alterações simples e duplas', () => {
    expect(spelledName(parseNote('G#'))).toBe('Sol♯');
    expect(spelledName(parseNote('Bb'), 'letters')).toBe('B♭');
    expect(spelledName({ letter: 'F', accidental: 2 })).toBe('Fá𝄪');
    expect(spelledName(parseNote('Bbb'))).toBe('Si𝄫');
  });
});

describe('spelledToMidi / midiToSpelled', () => {
  it('Dó4 = 60, Lá4 = 69, Dó♯4 = 61', () => {
    expect(spelledToMidi(parseNote('C'), 4)).toBe(60);
    expect(spelledToMidi(parseNote('A'), 4)).toBe(69);
    expect(spelledToMidi(parseNote('C#'), 4)).toBe(61);
  });

  it('a oitava segue a letra: Dó♭4 = 59 e Si♯3 = 60', () => {
    expect(spelledToMidi(parseNote('Cb'), 4)).toBe(59);
    expect(spelledToMidi(parseNote('B#'), 3)).toBe(60);
  });

  it('ida e volta preserva o número MIDI', () => {
    for (let midi = 48; midi < 84; midi++) {
      for (const prefer of ['sharp', 'flat'] as const) {
        const spelled = midiToSpelled(midi, prefer);
        const octave = Math.floor(midi / 12) - 1;
        // Dó♭ e Si♯ não aparecem nas tabelas, então a oitava da letra é a do MIDI.
        expect(spelledToMidi(spelled, octave)).toBe(midi);
      }
    }
  });
});

describe('parseNote', () => {
  it('lê letras com ♯ e ♭ em ASCII', () => {
    expect(parseNote('F#')).toEqual({ letter: 'F', accidental: 1 });
    expect(parseNote('Eb')).toEqual({ letter: 'E', accidental: -1 });
  });

  it('rejeita entrada inválida', () => {
    expect(() => parseNote('H')).toThrow();
    expect(() => parseNote('Dó')).toThrow();
  });
});

describe('midiToFrequency', () => {
  it('Lá4 = 440 Hz e Dó4 ≈ 261,63 Hz', () => {
    expect(midiToFrequency(69)).toBe(440);
    expect(midiToFrequency(60)).toBeCloseTo(261.63, 2);
  });
});
