import { Flame } from 'lucide-react';
import styles from './StreakPill.module.css';

type StreakPillProps = {
  days: number;
};

export function StreakPill({ days }: StreakPillProps) {
  return (
    <span className={styles.pill} aria-label={`${days} dias seguidos`}>
      <Flame size={24} strokeWidth={2.5} fill="currentColor" className={styles.flame} />
      <span className="num">{days}</span>
    </span>
  );
}
