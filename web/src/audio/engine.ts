import * as Tone from 'tone';
import { midiToFrequency } from '../theory/midi';
import type { Midi } from '../types';

let synth: Tone.Synth | null = null;

/**
 * Toca uma nota com um sintetizador provisório (o Sampler de piano vem depois).
 * Tone.start() precisa ser chamado dentro de um gesto do usuário (clique/toque);
 * navegadores bloqueiam áudio antes disso. Por isso quem chama deve ser um handler de clique.
 */
export async function playNote(midi: Midi, seconds = 1): Promise<void> {
  await Tone.start();
  synth ??= new Tone.Synth().toDestination();
  synth.triggerAttackRelease(midiToFrequency(midi), seconds);
}
