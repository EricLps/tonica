import { Clock, Play, Plus } from 'lucide-react';
import { Button } from '../Button/Button';
import styles from './SessionCard.module.css';

type SessionCardProps = {
  title: string;
  body: string;
  minutes: number;
  newCount: number;
  reviewCount?: number;
  onStart: () => void;
};

export function SessionCard({ title, body, minutes, newCount, reviewCount, onStart }: SessionCardProps) {
  return (
    <section className={styles.card}>
      <div className={styles.top}>
        <span className={styles.caption}>Sessão de hoje</span>
        <span className={styles.chip}>
          <Clock size={16} strokeWidth={2.5} />~{minutes} min
        </span>
      </div>
      <h2 className={styles.title}>{title}</h2>
      <p className={styles.body}>{body}</p>
      <div className={styles.chips}>
        {newCount > 0 && (
          <span className={`${styles.chip} ${styles.chipNew}`}>
            <Plus size={16} strokeWidth={2.5} />
            {newCount} {newCount === 1 ? 'novo' : 'novos'}
          </span>
        )}
        {reviewCount !== undefined && reviewCount > 0 && (
          <span className={styles.chip}>
            {reviewCount} {reviewCount === 1 ? 'revisão' : 'revisões'}
          </span>
        )}
      </div>
      <Button
        variant="white"
        fullWidth
        onClick={onStart}
        icon={<Play size={24} strokeWidth={2.5} fill="currentColor" />}
      >
        Começar sessão
      </Button>
    </section>
  );
}
