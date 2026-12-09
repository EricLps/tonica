import type { Midi, PlaySpec } from '../types';

/** Intervalo entre o início de duas notas melódicas, quando o PlaySpec não diz. */
export const DEFAULT_GAP_MS = 600;
/** Quanto soa um acorde (notas juntas). */
export const HARMONIC_SECONDS = 1.6;
/** A última nota de uma sequência melódica dura um pouco mais, para não "cortar". */
export const LAST_NOTE_SECONDS = 1.2;
/** Silêncio entre um PlaySpec e o seguinte (ex.: entre a cadência e a nota da questão). */
export const PAUSE_BETWEEN_SPECS_SECONDS = 0.5;

/** Uma nota com instante de início e duração, em segundos a partir do começo da sequência. */
export type ScheduledNote = { midi: Midi; at: number; dur: number };

export type Schedule = { notes: ScheduledNote[]; totalSeconds: number };

/**
 * Transforma PlaySpec[] em uma lista de notas com tempo. É uma função pura (sem Tone.js):
 * o engine só precisa somar `Tone.now()` a cada `at`. Assim o ritmo é testável em Vitest.
 *
 * - melodic: notas em sequência, uma a cada `gapMs`.
 * - harmonic: todas as notas juntas, no mesmo instante.
 * - cada PlaySpec começa depois que o anterior termina, mais uma pequena pausa.
 */
export function buildSchedule(specs: PlaySpec[]): Schedule {
  const notes: ScheduledNote[] = [];
  let cursor = 0; // onde o próximo spec começa
  let end = 0; // fim do último spec com notas

  for (const spec of specs) {
    if (spec.notes.length === 0) continue;

    if (spec.mode === 'harmonic') {
      for (const midi of spec.notes) {
        notes.push({ midi, at: cursor, dur: HARMONIC_SECONDS });
      }
      end = cursor + HARMONIC_SECONDS;
    } else {
      const gap = (spec.gapMs ?? DEFAULT_GAP_MS) / 1000;
      spec.notes.forEach((midi, i) => {
        const isLast = i === spec.notes.length - 1;
        notes.push({ midi, at: cursor + i * gap, dur: isLast ? LAST_NOTE_SECONDS : gap });
      });
      end = cursor + (spec.notes.length - 1) * gap + LAST_NOTE_SECONDS;
    }

    cursor = end + PAUSE_BETWEEN_SPECS_SECONDS;
  }

  return { notes, totalSeconds: end };
}
