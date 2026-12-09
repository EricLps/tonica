import type { Midi } from '../types';

/** Frequência em Hz de uma nota MIDI (temperamento igual, Lá4 = MIDI 69 = 440 Hz). */
export function midiToFrequency(midi: Midi): number {
  return 440 * 2 ** ((midi - 69) / 12);
}
