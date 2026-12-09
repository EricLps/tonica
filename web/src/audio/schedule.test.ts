import { describe, expect, it } from 'vitest';
import {
  buildSchedule,
  DEFAULT_GAP_MS,
  HARMONIC_SECONDS,
  LAST_NOTE_SECONDS,
  PAUSE_BETWEEN_SPECS_SECONDS,
} from './schedule';

describe('buildSchedule', () => {
  it('melódico: uma nota a cada gapMs (3ª maior Dó → Mi)', () => {
    const { notes, totalSeconds } = buildSchedule([{ notes: [60, 64], mode: 'melodic', gapMs: 500 }]);
    expect(notes).toEqual([
      { midi: 60, at: 0, dur: 0.5 },
      { midi: 64, at: 0.5, dur: LAST_NOTE_SECONDS },
    ]);
    expect(totalSeconds).toBeCloseTo(0.5 + LAST_NOTE_SECONDS);
  });

  it('melódico sem gapMs usa o padrão', () => {
    const { notes } = buildSchedule([{ notes: [60, 62, 64], mode: 'melodic' }]);
    const gap = DEFAULT_GAP_MS / 1000;
    expect(notes.map((n) => n.at)).toEqual([0, gap, gap * 2]);
  });

  it('harmônico: todas as notas no mesmo instante (Dó maior = Dó Mi Sol)', () => {
    const { notes, totalSeconds } = buildSchedule([{ notes: [60, 64, 67], mode: 'harmonic' }]);
    expect(notes.map((n) => n.midi)).toEqual([60, 64, 67]);
    expect(notes.every((n) => n.at === 0 && n.dur === HARMONIC_SECONDS)).toBe(true);
    expect(totalSeconds).toBe(HARMONIC_SECONDS);
  });

  it('sequência: o segundo spec começa depois do primeiro mais a pausa', () => {
    const { notes } = buildSchedule([
      { notes: [60, 64, 67], mode: 'harmonic' },
      { notes: [64], mode: 'melodic' },
    ]);
    expect(notes[3]).toEqual({ midi: 64, at: HARMONIC_SECONDS + PAUSE_BETWEEN_SPECS_SECONDS, dur: LAST_NOTE_SECONDS });
  });

  it('ignora specs vazios e devolve total 0 sem notas', () => {
    expect(buildSchedule([])).toEqual({ notes: [], totalSeconds: 0 });
    expect(buildSchedule([{ notes: [], mode: 'melodic' }]).notes).toEqual([]);
  });
});
