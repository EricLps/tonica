import { play } from '../audio/engine';
import styles from './Provisoria.module.css';

const LA4 = 69;

export function Provisoria() {
  return (
    <main className={styles.page}>
      <h1 className={styles.title}>Tônica</h1>
      <button className={styles.button} onClick={() => void play([LA4], { mode: 'melodic' })}>
        Tocar Lá 4
      </button>
    </main>
  );
}
