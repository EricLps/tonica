import { useEffect, useRef, type ReactNode } from 'react';
import styles from './Sheet.module.css';

type SheetProps = {
  open: boolean;
  onClose: () => void;
  /** Nome lido por leitores de tela (ex.: "Intervalos") */
  label: string;
  children: ReactNode;
};

/**
 * Folha de baixo. Usa o <dialog> nativo: o navegador cuida do foco preso dentro,
 * da tecla Esc e da camada acima do resto da página. O pai controla `open`.
 */
export function Sheet({ open, onClose, label, children }: SheetProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className={styles.sheet}
      aria-label={label}
      // Esc: o navegador fecharia sozinho; cancelamos para o estado ficar só no pai.
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      // Clique no escurecido: o alvo é o próprio <dialog>, não um filho dele.
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={styles.grab} aria-hidden="true" />
      {children}
    </dialog>
  );
}
