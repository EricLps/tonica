import * as Tone from 'tone';
import { midiToFrequency } from '../theory/midi';
import type { Midi, PlaySpec } from '../types';
import { loadInstrument, type InstrumentId } from './instruments';
import { buildSchedule } from './schedule';

/**
 * Única porta de entrada do áudio: telas e exercícios nunca falam direto com o Tone.js.
 * Regras (.claude/rules/audio.md): Tone.start() só funciona dentro de um gesto do usuário
 * e cada nova reprodução para a anterior.
 */

export type AudioStatus = 'idle' | 'loading' | 'ready' | 'error';
export type AudioState = { status: AudioStatus; playing: boolean };
export type PlayOptions = { mode: 'melodic' | 'harmonic'; gapMs?: number };

const INSTRUMENT: InstrumentId = 'piano';

// --- Estado observável --------------------------------------------------------------------
// O React lê isto com useSyncExternalStore (ver useAudio.ts). O objeto é substituído a cada
// mudança (nunca alterado no lugar): é assim que o React percebe que algo mudou.
let state: AudioState = { status: 'idle', playing: false };
const listeners = new Set<() => void>();

function setState(patch: Partial<AudioState>): void {
  state = { ...state, ...patch };
  listeners.forEach((listener) => listener());
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getState(): AudioState {
  return state;
}

// --- Carregamento -------------------------------------------------------------------------
let sampler: Tone.Sampler | null = null;

async function ensureLoaded(): Promise<Tone.Sampler | null> {
  if (sampler) return sampler;
  setState({ status: 'loading' });
  try {
    sampler = await loadInstrument(INSTRUMENT);
    setState({ status: 'ready' });
    return sampler;
  } catch (error) {
    console.warn('Tônica: não foi possível carregar os samples', error);
    setState({ status: 'error' });
    return null;
  }
}

/** Baixa os samples antes do primeiro toque. Não precisa de gesto do usuário. */
export async function preload(): Promise<void> {
  await ensureLoaded();
}

// --- Reprodução ---------------------------------------------------------------------------
// Cada reprodução recebe um número. Parar ou começar outra incrementa `runId`; uma
// reprodução antiga que acorda depois do `await` vê que o número mudou e desiste.
let runId = 0;
let endTimer: ReturnType<typeof setTimeout> | undefined;
let finishCurrent: (() => void) | undefined;

/** Corta tudo que está soando ou agendado e invalida a reprodução em andamento. */
export function stop(): void {
  runId++;
  clearTimeout(endTimer);
  // releaseAll cancela também as notas já agendadas para o futuro (conferido no código do Tone).
  sampler?.releaseAll();
  finishCurrent?.();
  finishCurrent = undefined;
  if (state.playing) setState({ playing: false });
}

/**
 * Toca uma sequência de PlaySpec (ex.: cadência + nota da questão). A Promise resolve quando
 * termina ou quando é interrompida. Chame sempre de dentro de um handler de clique/toque.
 */
export async function playSequence(specs: PlaySpec[]): Promise<void> {
  // Tone.start() tem que ser a PRIMEIRA coisa, antes de qualquer await: o iOS só aceita
  // retomar o áudio na mesma "pilha" do gesto do usuário.
  const unlocking = Tone.start();

  stop();
  const myRun = runId;

  try {
    await unlocking;
  } catch (error) {
    console.warn('Tônica: o navegador bloqueou o áudio', error);
    return;
  }

  const instrument = await ensureLoaded();
  if (!instrument || myRun !== runId) return; // falhou ao carregar, ou parou/trocou no meio

  const { notes, totalSeconds } = buildSchedule(specs);
  if (notes.length === 0) return;

  // Os tempos são do relógio de áudio (preciso), não de setTimeout (que oscila).
  const start = Tone.now() + 0.05;
  for (const note of notes) {
    instrument.triggerAttackRelease(midiToFrequency(note.midi), note.dur, start + note.at);
  }

  setState({ playing: true });
  await new Promise<void>((resolve) => {
    finishCurrent = resolve;
    endTimer = setTimeout(resolve, (totalSeconds + 0.05) * 1000);
  });
  if (myRun === runId) {
    finishCurrent = undefined;
    setState({ playing: false });
  }
}

/** Atalho para um único PlaySpec: `play([60, 64], { mode: 'melodic' })`. */
export function play(notes: Midi[], opts: PlayOptions): Promise<void> {
  return playSequence([{ notes, mode: opts.mode, gapMs: opts.gapMs }]);
}
