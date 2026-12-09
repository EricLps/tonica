import styles from './TopProgress.module.css';

type TopProgressProps = {
  /** 0 a 1 */
  value: number;
};

export function TopProgress({ value }: TopProgressProps) {
  const clamped = Math.min(1, Math.max(0, value));
  return (
    <div
      className={styles.track}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clamped * 100)}
    >
      <div className={styles.fill} style={{ width: `${clamped * 100}%` }} />
    </div>
  );
}
