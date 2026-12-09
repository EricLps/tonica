import { playNote } from '../audio/engine';
import styles from './Provisoria.module.css';

const LA4 = 69;

export function Provisoria() {
  return (
    <main className={styles.page}>
      <h1 className={styles.title}>Tônica</h1>
      <button className={styles.button} onClick={() => void playNote(LA4)}>
        Tocar Lá 440
      </button>
    </main>
  );
}
