import { Check, X } from 'lucide-react';
import { Button } from '../Button/Button';
import styles from './FeedbackSheet.module.css';

type FeedbackSheetProps = {
  result: 'correct' | 'wrong';
  title: string;
  detail?: string;
  onContinue: () => void;
  /** Só no erro: toca a sua resposta e a certa, uma depois da outra */
  onCompare?: () => void;
};

export function FeedbackSheet({ result, title, detail, onContinue, onCompare }: FeedbackSheetProps) {
  const Icon = result === 'correct' ? Check : X;

  return (
    // aria-live: leitores de tela anunciam o resultado assim que a faixa aparece
    <div className={`${styles.sheet} ${styles[result]}`} aria-live="polite">
      <div className={styles.header}>
        <span className={styles.icon}>
          <Icon size={20} strokeWidth={2.5} />
        </span>
        <span className={styles.title}>{title}</span>
      </div>
      {detail && <p className={styles.detail}>{detail}</p>}
      <div className={styles.actions}>
        {result === 'wrong' && onCompare && (
          <Button variant="secondary" onClick={onCompare}>
            Comparar
          </Button>
        )}
        <Button
          variant={result === 'correct' ? 'success' : 'danger'}
          className={styles.continue}
          onClick={onContinue}
        >
          Continuar
        </Button>
      </div>
    </div>
  );
}
