import * as Tone from 'tone';
import { midiToFrequency } from '../theory/midi';
import type { ScheduledNote } from './schedule';

/**
 * Efeitos curtos de interface (docs/UI.md seção 9). Usam um sintetizador próprio, com volume
 * separado do piano, para poderem ser ajustados ou desligados sem mexer nos exercícios.
 */
export type EffectId = 'correct' | 'wrong' | 'complete' | 'star';

const EFFECTS_VOLUME_DB = -14;

const EFFECTS: Record<EffectId, ScheduledNote[]> = {
  // Sol5 → Dó6: sobe uma quarta, soa "positivo".
  correct: [
    { midi: 79, at: 0, dur: 0.1 },
    { midi: 84, at: 0.09, dur: 0.3 },
  ],
  // Dó4 → Fá♯3: desce uma quarta aumentada (trítono), soa "tenso", sem ser agressivo.
  wrong: [
    { midi: 60, at: 0, dur: 0.12 },
    { midi: 54, at: 0.12, dur: 0.35 },
  ],
  // Arpejo de Dó maior subindo até a oitava.
  complete: [
    { midi: 72, at: 0, dur: 0.1 },
    { midi: 76, at: 0.11, dur: 0.1 },
    { midi: 79, at: 0.22, dur: 0.1 },
    { midi: 84, at: 0.33, dur: 0.6 },
  ],
  // Brilho agudo: Dó6 → Sol6.
  star: [
    { midi: 84, at: 0, dur: 0.08 },
    { midi: 91, at: 0.08, dur: 0.35 },
  ],
};

// Padrões de vibração em ms (vibrar, pausar, vibrar...). Só acerto e erro vibram.
const VIBRATION: Partial<Record<EffectId, number | number[]>> = {
  correct: 15,
  wrong: [30, 40, 30],
};

let synth: Tone.Synth | null = null;

function getSynth(): Tone.Synth {
  if (!synth) {
    synth = new Tone.Synth({
      oscillator: { type: 'triangle' },
      envelope: { attack: 0.005, decay: 0.1, sustain: 0.3, release: 0.2 },
    }).toDestination();
    synth.volume.value = EFFECTS_VOLUME_DB;
  }
  return synth;
}

function vibrate(pattern: number | number[]): void {
  // iOS Safari não tem navigator.vibrate; ali simplesmente não vibra.
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    navigator.vibrate(pattern);
  }
}

/** Toca um efeito de interface. Chame dentro de um gesto do usuário. */
export async function playEffect(id: EffectId): Promise<void> {
  const unlocking = Tone.start();

  const pattern = VIBRATION[id];
  if (pattern !== undefined) vibrate(pattern);

  try {
    await unlocking;
  } catch (error) {
    console.warn('Tônica: o navegador bloqueou o áudio', error);
    return;
  }

  const instrument = getSynth();
  const start = Tone.now() + 0.02;
  for (const note of EFFECTS[id]) {
    instrument.triggerAttackRelease(midiToFrequency(note.midi), note.dur, start + note.at);
  }
}
