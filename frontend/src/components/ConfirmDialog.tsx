import { useEffect, useRef } from 'react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

/**
 * Usa <dialog> nativo em vez de window.confirm: o confirm abre um popup do
 * sistema operacional, fora do layout e sem nenhuma das cores do app.
 * showModal() entrega de graça o que custaria caro à mão: foco preso no
 * diálogo, Escape, e o resto da tela inert.
 */
export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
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
      className="dialog"
      onCancel={(event) => {
        // O estado é a fonte da verdade; o fechamento vem do efeito acima.
        event.preventDefault();
        onCancel();
      }}
      onClick={(event) => {
        // Clique no ::backdrop chega aqui com o próprio <dialog> como alvo.
        if (event.target === ref.current) onCancel();
      }}
    >
      <div className="dialog-head">
        <h2>{title}</h2>
        <p>{message}</p>
      </div>
      <div className="dialog-actions">
        <button type="button" className="btn btn-secondary" onClick={onCancel} autoFocus>
          {cancelLabel}
        </button>
        <button type="button" className="btn btn-danger" onClick={onConfirm}>
          {confirmLabel}
        </button>
      </div>
    </dialog>
  );
}
