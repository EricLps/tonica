import { Check, X } from 'lucide-react';
import styles from './OptionCard.module.css';

export type OptionState = 'idle' | 'selected' | 'correct' | 'wrong' | 'dimmed';

type OptionCardProps = {
  label: string;
  /** Tecla de atalho mostrada no canto (ex.: "1") */
  shortcut?: string;
  state?: OptionState;
  onClick?: () => void;
};

export function OptionCard({ label, shortcut, state = 'idle', onClick }: OptionCardProps) {
  // Depois de responder (certa, errada, apagada) a opção não aceita mais toque.
  const locked = state === 'correct' || state === 'wrong' || state === 'dimmed';

  return (
    <button
      type="button"
      className={`${styles.card} ${styles[state]}`}
      onClick={onClick}
      disabled={locked}
      aria-pressed={state === 'selected'}
    >
      {shortcut && state !== 'correct' && state !== 'wrong' && (
        <span className={styles.shortcut} aria-hidden="true">
          {shortcut}
        </span>
      )}
      {/* certo/errado nunca só por cor: ícone + texto */}
      {state === 'correct' && <Check size={20} strokeWidth={2.5} aria-label="Certa" />}
      {state === 'wrong' && <X size={20} strokeWidth={2.5} aria-label="Errada" />}
      {label}
    </button>
  );
}
