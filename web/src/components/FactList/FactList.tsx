import styles from './FactList.module.css';

/** Uma frase: pedaços de texto comuns e pedaços destacados ({ em: 'Mi' }). */
export type RichText = Array<string | { em: string }>;

type FactListProps = {
  items: RichText[];
};

export function FactList({ items }: FactListProps) {
  return (
    <ul className={styles.list}>
      {items.map((fact, i) => (
        <li key={i} className={styles.item}>
          {fact.map((part, j) =>
            typeof part === 'string' ? part : <em key={j}>{part.em}</em>,
          )}
        </li>
      ))}
    </ul>
  );
}
