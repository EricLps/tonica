import { describe, expect, it } from 'vitest';
import { midiToFrequency } from './midi';

describe('midiToFrequency', () => {
  it('Lá4 (MIDI 69) é 440 Hz', () => {
    expect(midiToFrequency(69)).toBe(440);
  });

  it('Dó4 (MIDI 60) é ~261,63 Hz', () => {
    expect(midiToFrequency(60)).toBeCloseTo(261.63, 2);
  });

  it('subir uma oitava (12 semitons) dobra a frequência', () => {
    expect(midiToFrequency(81)).toBeCloseTo(880, 6);
  });
});
