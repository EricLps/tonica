import styles from './WeekStrip.module.css';

export type WeekDay = {
  label: string;
  state: 'done' | 'today' | 'future';
};

type WeekStripProps = {
  days: WeekDay[];
};

export function WeekStrip({ days }: WeekStripProps) {
  return (
    <ol className={styles.strip} aria-label="Semana">
      {days.map((day, i) => (
        <li
          key={i}
          className={`${styles.day} ${styles[day.state]}`}
          aria-current={day.state === 'today' ? 'date' : undefined}
        >
          {day.label}
        </li>
      ))}
    </ol>
  );
}
