import { ChevronLeft, X } from 'lucide-react';
import styles from './BackButton.module.css';

type BackButtonProps = {
  onClick: () => void;
  /** 'back' = seta (trilha, teoria); 'close' = X (sair da lição) */
  variant?: 'back' | 'close';
};

export function BackButton({ onClick, variant = 'back' }: BackButtonProps) {
  const Icon = variant === 'close' ? X : ChevronLeft;
  return (
    <button
      type="button"
      className={styles.button}
      onClick={onClick}
      aria-label={variant === 'close' ? 'Sair' : 'Voltar'}
    >
      <Icon size={24} strokeWidth={2.5} />
    </button>
  );
}
