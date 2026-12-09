import type { Midi } from '../../types';
import { midiToName, pitchClass } from '../../theory/notes';
import styles from './MiniKeyboard.module.css';

type MiniKeyboardProps = {
  /** Primeira e última nota (MIDI, inclusive). Pontas pretas são aparadas: começa e termina em tecla branca. */
  range: [Midi, Midi];
  /** Notas destacadas em roxo (o que foi tocado) */
  highlight?: Midi[];
  /** Notas destacadas em verde (a resposta certa); vence o roxo */
  answer?: Midi[];
  /** Se informado, as teclas viram botões */
  onKeyPress?: (midi: Midi) => void;
};

// Classes de altura (0–11) das teclas pretas: Dó♯, Ré♯, Fá♯, Sol♯, Lá♯.
const BLACK = new Set([1, 3, 6, 8, 10]);
// Largura da tecla preta relativa à branca.
const BLACK_RATIO = 0.6;

function isBlack(midi: Midi): boolean {
  return BLACK.has(pitchClass(midi));
}

export function MiniKeyboard({ range, highlight = [], answer = [], onKeyPress }: MiniKeyboardProps) {
  let [first, last] = range;
  if (isBlack(first)) first += 1;
  if (isBlack(last)) last -= 1;

  const whites: Midi[] = [];
  const blacks: { midi: Midi; whiteIndex: number }[] = [];
  for (let midi = first; midi <= last; midi++) {
    if (isBlack(midi)) blacks.push({ midi, whiteIndex: whites.length }); // fica depois da última branca
    else whites.push(midi);
  }

  const stateOf = (midi: Midi) =>
    answer.includes(midi) ? styles.answer : highlight.includes(midi) ? styles.played : '';

  const blackWidth = (BLACK_RATIO / whites.length) * 100;
  const marked = [...new Set([...highlight, ...answer])].sort((a, b) => a - b);
  const interactive = onKeyPress !== undefined;

  // Sem onKeyPress o teclado é só ilustração: um único "image" com texto alternativo,
  // em vez de dezenas de elementos mudos para o leitor de tela.
  return (
    <div
      className={styles.keyboard}
      {...(interactive
        ? { role: 'group', 'aria-label': 'Teclado' }
        : {
            role: 'img',
            'aria-label': marked.length
              ? `Teclado com ${marked.map((m) => midiToName(m, { octave: true })).join(', ')} destacadas`
              : 'Teclado',
          })}
    >
      <div className={styles.whites}>
        {whites.map((midi) => (
          <Key
            key={midi}
            midi={midi}
            className={`${styles.white} ${stateOf(midi)}`}
            onKeyPress={onKeyPress}
          />
        ))}
      </div>
      {blacks.map(({ midi, whiteIndex }) => (
        <Key
          key={midi}
          midi={midi}
          className={`${styles.black} ${stateOf(midi)}`}
          style={{
            width: `${blackWidth}%`,
            left: `${(whiteIndex / whites.length) * 100 - blackWidth / 2}%`,
          }}
          onKeyPress={onKeyPress}
        />
      ))}
    </div>
  );
}

type KeyProps = {
  midi: Midi;
  className: string;
  style?: React.CSSProperties;
  onKeyPress?: (midi: Midi) => void;
};

function Key({ midi, className, style, onKeyPress }: KeyProps) {
  if (!onKeyPress) return <div className={className} style={style} />;
  return (
    <button
      type="button"
      className={className}
      style={style}
      aria-label={midiToName(midi, { octave: true })}
      onClick={() => onKeyPress(midi)}
    />
  );
}
