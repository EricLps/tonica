import { Star, Volume2 } from 'lucide-react';
import { useAudio } from '../../audio/useAudio';
import { Button } from '../../components/Button/Button';
import { StatTile } from '../../components/StatTile/StatTile';
import { starsFor } from '../../data/stars';
import type { Question } from '../../types';
import type { LessonResult } from '../LessonPlayer/LessonPlayer';
import styles from './Resultado.module.css';

type ResultadoProps = {
  result: LessonResult;
  onContinue: () => void;
  /** Recomeça só com as questões erradas */
  onReviewMistakes: (questions: Question[]) => void;
};

// Provisório: a regra de XP de verdade vem com a camada de dados (fase 5).
const XP_PER_CORRECT = 10;

function formatTime(ms: number): string {
  const total = Math.round(ms / 1000);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

export function Resultado({ result, onContinue, onReviewMistakes }: ResultadoProps) {
  const { playSequence } = useAudio();
  const total = result.answers.length;
  const correct = result.answers.filter((a) => a.correct).length;
  const stars = starsFor(total === 0 ? 0 : correct / total);

  // Itens errados, sem repetir o mesmo item (itemKey) se errou duas vezes.
  const mistakes = result.answers
    .filter((a) => !a.correct)
    .map((a) => a.question)
    .filter((q, i, all) => all.findIndex((other) => other.itemKey === q.itemKey) === i);

  return (
    <main className={styles.screen}>
      <div className={styles.stars} role="img" aria-label={`${stars} de 3 estrelas`}>
        {[0, 1, 2].map((i) => (
          <Star
            key={i}
            className={`${styles.star} ${i === 1 ? styles.middle : ''} ${i >= stars ? styles.off : ''}`}
            style={{ animationDelay: `${i * 220}ms` }}
            size={62}
            strokeWidth={0}
            fill="currentColor"
          />
        ))}
      </div>
      <h1 className={styles.title}>Lição concluída</h1>

      <div className={styles.tiles}>
        <StatTile label="XP" value={`+${correct * XP_PER_CORRECT}`} tone="sun" />
        <StatTile label="Acertos" value={`${correct}/${total}`} tone="success" />
        <StatTile label="Tempo" value={formatTime(result.totalMs)} tone="accent" />
      </div>

      {mistakes.length > 0 && (
        <section className={styles.review}>
          <h2 className={styles.reviewTitle}>Pra revisar</h2>
          {mistakes.map((q) => (
            <div key={q.itemKey} className={styles.reviewRow}>
              <span>{q.reviewLabel}</span>
              <button
                type="button"
                className={styles.listen}
                aria-label={`Ouvir ${q.reviewLabel}`}
                onClick={() => void playSequence(q.play)}
              >
                <Volume2 size={22} strokeWidth={2.5} />
              </button>
            </div>
          ))}
        </section>
      )}

      <div className={styles.footer}>
        <Button fullWidth onClick={onContinue}>
          Continuar
        </Button>
        {mistakes.length > 0 && (
          <Button fullWidth variant="secondary" onClick={() => onReviewMistakes(mistakes)}>
            Revisar erros agora
          </Button>
        )}
      </div>
    </main>
  );
}
