import styles from './KeyTile.module.css';

type KeyTileProps = {
  /** Nome da nota já formatado para exibição (ex.: "Mi", "Sol♯") */
  label: string;
};

export function KeyTile({ label }: KeyTileProps) {
  // "Mi" cabe em 56 px; "Sol♯" ou "Si♭" encostariam na borda, então encolhem.
  const long = label.length > 2;
  return <div className={`${styles.tile} ${long ? styles.long : ''}`}>{label}</div>;
}
