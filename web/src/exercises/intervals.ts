import { applyInterval, getInterval, transposeSpelled, type IntervalId } from '../theory/intervals';
import { midiToSpelled, spelledName } from '../theory/notes';
import type { Midi, Option, PlaySpec, Question } from '../types';

/**
 * Exercício "Qual é o intervalo?" (ascendente, melódico).
 *
 * ATENÇÃO — o formato do itemKey é PERMANENTE: `interval:<id>:<direção>`
 * (ex.: `interval:M3:asc`). Ele é gravado nos eventos `answer`, que ficam no aparelho e
 * na API e alimentam a "força" de cada item. Se mudar, o histórico antigo deixa de
 * casar com os itens novos. Para um item novo, crie uma chave nova; nunca renomeie.
 */
export function intervalItemKey(id: IntervalId, direction: 'asc' | 'desc'): string {
  return `interval:${id}:${direction}`;
}

/** Nível 1: 3ª maior, 5ª justa e 8ª justa, só ascendentes. */
const LEVEL_1: IntervalId[] = ['M3', 'P5', 'P8'];

const WIDEST = Math.max(...LEVEL_1.map((id) => getInterval(id).semitones));

/** Rótulos como na referência visual: "3ª maior", "5ª justa", "8ª justa". */
const LABELS: Record<IntervalId, string> = {
  P1: '1ª justa',
  m2: '2ª menor',
  M2: '2ª maior',
  m3: '3ª menor',
  M3: '3ª maior',
  P4: '4ª justa',
  TT: 'Trítono',
  P5: '5ª justa',
  m6: '6ª menor',
  M6: '6ª maior',
  m7: '7ª menor',
  M7: '7ª maior',
  P8: '8ª justa',
};

export type IntervalsConfig = {
  level: 1;
  count: number;
  /** Tessitura: a nota de baixo e a de cima ficam entre estes MIDIs (inclusive). */
  range: [Midi, Midi];
};

export const DEFAULT_INTERVALS_CONFIG: IntervalsConfig = {
  level: 1,
  count: 10,
  range: [48, 72], // Dó3 a Dó5
};

/**
 * Nomes das duas notas com grafia correta. A nota de baixo usa bemol nas teclas pretas
 * (Si♭, não Lá♯): assim 3ª maior, 5ª justa e 8ª justa nunca caem em Mi♯ ou Si♯ (o ♯ só
 * aparece quando é legítimo, como Fá♯ = 3ª maior de Ré), e a nota de cima é escrita pela contagem das letras (transposeSpelled), não por "soa igual".
 */
export function intervalNames(root: Midi, id: IntervalId): { from: string; to: string } {
  const { number, semitones } = getInterval(id);
  const from = midiToSpelled(root, 'flat');
  return {
    from: spelledName(from),
    to: spelledName(transposeSpelled(from, { number, semitones })),
  };
}

/** Força de cada item (0–1), por itemKey. Item ausente = nunca visto = força 0. */
export type Strength = Record<string, number>;

const MIN_WEIGHT = 0.1;

/** Mais peso para o que está fraco; o piso garante que o item forte ainda pode sair. */
function weightOf(itemKey: string, strength: Strength): number {
  const value = Math.min(1, Math.max(0, strength[itemKey] ?? 0));
  return Math.max(MIN_WEIGHT, 1 - value);
}

function pickWeighted<T>(items: T[], weights: number[]): T {
  const total = weights.reduce((sum, w) => sum + w, 0);
  let roll = Math.random() * total;
  for (let i = 0; i < items.length; i++) {
    roll -= weights[i];
    if (roll < 0) return items[i];
  }
  return items[items.length - 1];
}

function randomInt(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}

export function generate(
  config: IntervalsConfig = DEFAULT_INTERVALS_CONFIG,
  strength: Strength = {},
): Question[] {
  const [low, high] = config.range;
  const options: Option[] = LEVEL_1.map((id) => ({ id, label: LABELS[id] }));

  const questions: Question[] = [];
  let previous = '';

  for (let i = 0; i < config.count; i++) {
    // Nunca repete a mesma questão (mesmo intervalo E mesma nota) duas vezes seguidas.
    let id: IntervalId;
    let root: Midi;
    let signature: string;
    do {
      id = pickWeighted(
        LEVEL_1,
        LEVEL_1.map((candidate) => weightOf(intervalItemKey(candidate, 'asc'), strength)),
      );
      // O limite usa o MAIOR intervalo das opções (não só o da resposta): o "Comparar"
      // toca qualquer opção a partir desta nota, e todas precisam caber na tessitura.
      root = randomInt(low, high - WIDEST);
      signature = `${id}:${root}`;
    } while (signature === previous);
    previous = signature;

    const interval = getInterval(id);
    const names = intervalNames(root, id);

    // Como soa cada opção a partir da mesma nota inicial (para o "Comparar").
    const optionPlay: Record<string, PlaySpec[]> = {};
    for (const optionId of LEVEL_1) {
      optionPlay[optionId] = [
        { notes: [root, applyInterval(root, optionId, 'asc')], mode: 'melodic' },
      ];
    }

    questions.push({
      id: `interval-${i}-${id}-${root}`,
      itemKey: intervalItemKey(id, 'asc'),
      prompt: 'Qual é o intervalo?',
      context: 'Ascendente · piano',
      play: optionPlay[id],
      options,
      answerId: id,
      explain: `Era uma ${LABELS[id]}: ${names.from} → ${names.to} · ${interval.semitones} semitons.`,
      reviewLabel: `${LABELS[id]} ascendente`,
      optionPlay,
    });
  }

  return questions;
}
