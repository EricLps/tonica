import { ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';
import styles from './ChoiceCard.module.css';

type ChoiceCardProps = {
  variant?: 'white' | 'primary';
  icon: ReactNode;
  title: string;
  subtitle: string;
  onClick?: () => void;
};

export function ChoiceCard({ variant = 'white', icon, title, subtitle, onClick }: ChoiceCardProps) {
  return (
    <button type="button" className={`${styles.card} ${styles[variant]}`} onClick={onClick}>
      <span className={styles.tile}>{icon}</span>
      <span className={styles.text}>
        <span className={styles.title}>{title}</span>
        <span className={styles.subtitle}>{subtitle}</span>
      </span>
      <ChevronRight className={styles.chevron} size={24} strokeWidth={2.5} />
    </button>
  );
}
