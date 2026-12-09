import type { ReactNode } from 'react';
import styles from './SkillCard.module.css';

export type SkillId = 'notas' | 'intervalos' | 'acordes' | 'escalas' | 'graus' | 'harmonia';

type SkillCardProps = {
  skill: SkillId;
  icon: ReactNode;
  title: string;
  subtitle: string;
  done: number;
  total: number;
  onClick?: () => void;
};

export function SkillCard({ skill, icon, title, subtitle, done, total, onClick }: SkillCardProps) {
  const progress = total > 0 ? Math.min(1, done / total) : 0;

  return (
    <button type="button" className={`${styles.card} ${styles[skill]}`} onClick={onClick}>
      <span className={styles.tile}>{icon}</span>
      <span className={styles.title}>{title}</span>
      <span className={styles.subtitle}>{subtitle}</span>
      <span className={styles.track}>
        <span className={styles.fill} style={{ width: `${progress * 100}%` }} />
      </span>
      <span className={`${styles.count} num`}>
        {done} de {total} lições
      </span>
    </button>
  );
}
