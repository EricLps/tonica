import styles from './StatTile.module.css';

export type StatTone = 'sun' | 'success' | 'accent';

type StatTileProps = {
  /** Rótulo da faixa de cima ("XP", "Acertos", "Tempo") */
  label: string;
  /** Valor já formatado ("+85", "8/10", "2:14") */
  value: string;
  tone: StatTone;
};

export function StatTile({ label, value, tone }: StatTileProps) {
  return (
    <div className={`${styles.tile} ${styles[tone]}`}>
      <small className={styles.label}>{label}</small>
      <b className={styles.value}>{value}</b>
    </div>
  );
}
