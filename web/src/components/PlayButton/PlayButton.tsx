import { Loader2, Volume2 } from 'lucide-react';
import styles from './PlayButton.module.css';

type PlayButtonProps = {
  state?: 'idle' | 'playing' | 'loading';
  /** Diâmetro em px (padrão 96) */
  size?: number;
  onClick?: () => void;
};

export function PlayButton({ state = 'idle', size = 96, onClick }: PlayButtonProps) {
  const iconSize = Math.round(size * 0.44);

  return (
    <button
      type="button"
      className={`${styles.button} ${state === 'playing' ? styles.playing : ''}`}
      style={{ width: size, height: size }}
      onClick={onClick}
      disabled={state === 'loading'}
      aria-label={state === 'loading' ? 'Carregando o som' : 'Ouvir'}
    >
      {state === 'loading' ? (
        <Loader2 className={styles.spin} size={iconSize} strokeWidth={2.5} />
      ) : (
        <Volume2 size={iconSize} strokeWidth={2.5} fill="currentColor" />
      )}
    </button>
  );
}
