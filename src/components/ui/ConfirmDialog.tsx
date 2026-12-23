import { useEffect, useRef } from 'react';
import Button from './Button';

interface Props {
  open: boolean;
  title: string;
  children: React.ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onClose: () => void;
  /** e.g. until a required reason is typed. */
  confirmDisabled?: boolean;
}

/**
 * A painted confirmation on the native <dialog>: focus is trapped, Escape and
 * the backdrop close it, and focus returns to the opener.
 */
export default function ConfirmDialog({
  open,
  title,
  children,
  confirmLabel,
  cancelLabel = 'Keep it',
  onConfirm,
  onClose,
  confirmDisabled,
}: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal?.();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby="confirm-title"
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      className="w-[min(32rem,calc(100vw-2.5rem))] border-[3px] border-tar bg-chalk p-0 text-tar shadow-lift backdrop:bg-tar/60"
    >
      <div className="tape-strip" aria-hidden />
      <div className="p-6">
        <h2 id="confirm-title" className="letter text-letter-md text-enamel">
          {title}
        </h2>
        <div className="mt-2 text-tar/80">{children}</div>
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <Button paint="outline-tar" onClick={onClose} autoFocus>
            {cancelLabel}
          </Button>
          <Button paint="vermilion" onClick={onConfirm} disabled={confirmDisabled}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </dialog>
  );
}
