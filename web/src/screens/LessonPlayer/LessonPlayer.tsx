import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Play, Turtle } from 'lucide-react';
import { useAudio } from '../../audio/useAudio';
import { BackButton } from '../../components/BackButton/BackButton';
import { Button } from '../../components/Button/Button';
import { FeedbackSheet } from '../../components/FeedbackSheet/FeedbackSheet';
import { MiniKeyboard } from '../../components/MiniKeyboard/MiniKeyboard';
import { OptionCard, type OptionState } from '../../components/OptionCard/OptionCard';
import { PlayButton } from '../../components/PlayButton/PlayButton';
import { Sheet } from '../../components/Sheet/Sheet';
import { TopProgress } from '../../components/TopProgress/TopProgress';
import type { Midi, PlaySpec, Question } from '../../types';
import styles from './LessonPlayer.module.css';

export type AnswerRecord = {
  question: Question;
  chosenId: string;
  correct: boolean;
  /** Tempo entre a questão aparecer e o "Verificar", em ms */
  ms: number;
};

export type LessonResult = {
  answers: AnswerRecord[];
  /** Do "Começar" até a última questão, em ms */
  totalMs: number;
};

type LessonPlayerProps = {
  /** Quem monta a lição (gerador, revisão de erros...) decide as questões. O player não sabe de onde vêm. */
  questions: Question[];
  /** Rótulo do topo: "Intervalos" → "Intervalos · 6 de 10" */
  title: string;
  onFinish: (result: LessonResult) => void;
  onExit: () => void;
};

/** Toca mais devagar: dobra o intervalo entre as notas melódicas. */
function slowed(specs: PlaySpec[]): PlaySpec[] {
  return specs.map((s) => (s.mode === 'melodic' ? { ...s, gapMs: (s.gapMs ?? 600) * 2 } : s));
}

/** Teclado que cobre todas as notas, com pelo menos ~1 oitava e uma folga nas pontas. */
function keyboardRange(notes: Midi[]): [Midi, Midi] {
  const low = Math.min(...notes) - 2;
  const high = Math.max(Math.max(...notes) + 2, low + 14);
  return [low, high];
}

export function LessonPlayer({ questions, title, onFinish, onExit }: LessonPlayerProps) {
  const audio = useAudio();
  const { playSequence, playEffect, stop, preload } = audio;

  const [unlocked, setUnlocked] = useState(false);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [phase, setPhase] = useState<'answering' | 'feedback'>('answering');
  const [answers, setAnswers] = useState<AnswerRecord[]>([]);
  const [confirmingExit, setConfirmingExit] = useState(false);

  const question = questions[index];
  const lessonStart = useRef(0);
  const questionStart = useRef(0);
  // O efeito de "tocar sozinho" lê este ref em vez do estado: assim ele só dispara quando
  // o ÍNDICE muda, e não de novo no instante em que o "Começar" libera o som.
  const unlockedRef = useRef(false);

  // Baixa os samples já na abertura (não precisa de gesto); o som em si só depois do "Começar".
  useEffect(() => {
    void preload();
    return () => stop();
  }, [preload, stop]);

  // Som automático: ao trocar de questão (depois do Começar).
  useEffect(() => {
    if (unlockedRef.current) void playSequence(questions[index].play);
  }, [index, questions, playSequence]);

  // Navegadores bloqueiam áudio sem um gesto do usuário. O clique em "Começar" é esse gesto:
  // o playSequence chama Tone.start() dentro dele, e dali em diante o som automático funciona.
  const begin = () => {
    unlockedRef.current = true;
    setUnlocked(true);
    const now = Date.now();
    lessonStart.current = now;
    questionStart.current = now;
    void playSequence(question.play);
  };

  const replay = useCallback(() => {
    void playSequence(question.play);
  }, [playSequence, question]);

  const verify = useCallback(() => {
    if (phase !== 'answering' || selected === null) return;
    const correct = selected === question.answerId;
    setAnswers((prev) => [
      ...prev,
      { question, chosenId: selected, correct, ms: Date.now() - questionStart.current },
    ]);
    setPhase('feedback');
    void playEffect(correct ? 'correct' : 'wrong');
  }, [phase, selected, question, playEffect]);

  const next = useCallback(() => {
    if (phase !== 'feedback') return;
    if (index + 1 < questions.length) {
      setIndex(index + 1);
      setSelected(null);
      setPhase('answering');
      questionStart.current = Date.now();
    } else {
      void playEffect('complete');
      onFinish({ answers, totalMs: Date.now() - lessonStart.current });
    }
  }, [phase, index, questions.length, answers, onFinish, playEffect]);

  const compare = () => {
    const last = answers[answers.length - 1];
    const chosenPlay = question.optionPlay?.[last.chosenId];
    const rightPlay = question.optionPlay?.[question.answerId] ?? question.play;
    // sua resposta primeiro, depois a certa (o engine põe uma pausa entre os dois)
    void playSequence(chosenPlay ? [...chosenPlay, ...rightPlay] : rightPlay);
  };

  // Atalhos: espaço = ouvir, 1–4 = opção, Enter = verificar/continuar, Esc = sair.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      // Com a confirmação aberta, o <dialog> cuida do Esc e do foco.
      if (confirmingExit || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      if (!unlocked) {
        if (e.key === 'Escape') setConfirmingExit(true);
        return;
      }
      // preventDefault: se o foco está num botão, evita que Enter/espaço também o "cliquem".
      if (e.key === 'Escape') {
        e.preventDefault();
        setConfirmingExit(true);
      } else if (e.key === ' ') {
        e.preventDefault();
        replay();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (phase === 'answering') verify();
        else next();
      } else if (phase === 'answering' && /^[1-9]$/.test(e.key)) {
        const option = question.options[Number(e.key) - 1];
        if (option) setSelected(option.id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [confirmingExit, unlocked, phase, replay, verify, next, question]);

  const optionState = (id: string): OptionState => {
    if (phase === 'answering') return id === selected ? 'selected' : 'idle';
    if (id === question.answerId) return 'correct';
    if (id === selected) return 'wrong';
    return 'dimmed';
  };

  const last = answers[answers.length - 1];
  const wasCorrect = phase === 'feedback' && last?.correct;
  const allNotes = useMemo(() => question.play.flatMap((s) => s.notes), [question]);
  const chosenNotes = last && phase === 'feedback' ? (question.optionPlay?.[last.chosenId]?.flatMap((s) => s.notes) ?? []) : [];
  const keyboardNotes = [...allNotes, ...chosenNotes];

  const progress = (index + (phase === 'feedback' ? 1 : 0)) / questions.length;
  const longLabels = question.options.some((o) => o.label.length > 18);

  return (
    <main className={styles.screen}>
      <header className={styles.top}>
        <BackButton variant="close" onClick={() => setConfirmingExit(true)} />
        <TopProgress value={progress} />
      </header>

      <div className={styles.body}>
        <div className={styles.label}>
          {title} · {index + 1} de {questions.length}
        </div>
        <h1 className={styles.prompt}>{question.prompt}</h1>
        {question.context && <p className={styles.context}>{question.context}</p>}

        {!unlocked ? (
          <div className={styles.start}>
            <Button fullWidth icon={<Play fill="currentColor" strokeWidth={2.5} />} onClick={begin}>
              Começar
            </Button>
            <p className={styles.hint}>Toque para liberar o som. Use fones, se puder.</p>
          </div>
        ) : (
          <>
            <div className={styles.controls}>
              <PlayButton
                state={audio.status === 'loading' ? 'loading' : audio.playing ? 'playing' : 'idle'}
                onClick={replay}
              />
              <button
                type="button"
                className={styles.slow}
                aria-label="Ouvir devagar"
                onClick={() => void playSequence(slowed(question.play))}
              >
                <Turtle size={24} strokeWidth={2.5} />
              </button>
            </div>

            <div className={`${styles.options} ${longLabels ? styles.single : ''}`}>
              {question.options.map((option, i) => (
                <OptionCard
                  key={option.id}
                  label={option.label}
                  shortcut={String(i + 1)}
                  state={optionState(option.id)}
                  onClick={() => setSelected(option.id)}
                />
              ))}
            </div>

            {phase === 'feedback' && (
              <div className={styles.keyboard}>
                <MiniKeyboard
                  range={keyboardRange(keyboardNotes)}
                  highlight={chosenNotes}
                  answer={allNotes}
                />
              </div>
            )}
          </>
        )}
      </div>

      {unlocked && (
        <div className={styles.bottom}>
          {phase === 'answering' && selected !== null && (
            <div className={styles.verify}>
              <Button fullWidth onClick={verify}>
                Verificar
              </Button>
            </div>
          )}
          {phase === 'feedback' && (
            <FeedbackSheet
              result={wasCorrect ? 'correct' : 'wrong'}
              title={wasCorrect ? 'Muito bem!' : 'Quase'}
              detail={question.explain}
              onContinue={next}
              onCompare={wasCorrect ? undefined : compare}
            />
          )}
        </div>
      )}

      <Sheet open={confirmingExit} onClose={() => setConfirmingExit(false)} label="Sair da lição">
        <div className={styles.confirm}>
          <h2 className={styles.confirmTitle}>Sair da lição?</h2>
          <p className={styles.confirmText}>Você perde o progresso desta lição.</p>
          <Button fullWidth onClick={() => setConfirmingExit(false)}>
            Continuar lição
          </Button>
          <Button
            fullWidth
            variant="danger"
            onClick={() => {
              setConfirmingExit(false);
              onExit();
            }}
          >
            Sair
          </Button>
        </div>
      </Sheet>
    </main>
  );
}
