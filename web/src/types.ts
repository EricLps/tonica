// Tipos principais do front (docs/SPEC.md). Ponto de partida: ajuste conforme o app cresce.

/** Nota como número MIDI (C4 = 60). Nomes (Dó, C♯...) só na exibição. */
export type Midi = number;

export type PlaySpec = { notes: Midi[]; mode: 'melodic' | 'harmonic'; gapMs?: number };

export type Option = { id: string; label: string };

export type Question = {
  id: string;
  itemKey: string;
  prompt: string; // "Qual é o intervalo?"
  context?: string; // "Ascendente · piano"
  play: PlaySpec[]; // pode ter cadência antes da questão
  options: Option[];
  answerId: string;
  explain: string; // "Dó → Mi · 4 semitons"
  /** Nome do item na lista "Pra revisar" do resultado ("5ª justa ascendente") */
  reviewLabel: string;
  /** Como soa cada opção (id da opção → o que tocar). Usado pelo "Comparar" no erro. */
  optionPlay?: Record<string, PlaySpec[]>;
};

export type AppEvent =
  | {
      id: string;
      type: 'answer';
      ts: number;
      itemKey: string;
      correct: boolean;
      chosen: string;
      ms: number;
      lessonId?: string;
    }
  | {
      id: string;
      type: 'lesson_completed';
      ts: number;
      skill: string;
      nodeId: string;
      stars: 0 | 1 | 2 | 3;
      xp: number;
      accuracy: number;
    }
  | { id: string; type: 'bookmark'; ts: number; nodeId: string; on: boolean };
