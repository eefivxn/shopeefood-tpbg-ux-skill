import type { ButtonVariant } from './Button';
import { Button } from './Button';
import { Modal } from './Modal';

export interface ConfirmDialogProps {
  readonly isOpen: boolean;
  readonly title: string;
  readonly message: string;
  readonly confirmLabel: string;
  readonly cancelLabel: string;
  readonly cancelVariant?: ButtonVariant;
  readonly onConfirm: () => void;
  readonly onCancel: () => void;
}

export function ConfirmDialog({
  isOpen,
  title,
  message,
  confirmLabel,
  cancelLabel,
  cancelVariant = 'primary',
  onConfirm,
  onCancel,
}: ConfirmDialogProps): JSX.Element | null {
  if (!isOpen) return null;

  return (
    <Modal
      variant="dialog"
      title={title}
      isOpen={isOpen}
      onDismiss={onCancel}
      initialFocusSelector="[data-initial-focus]"
    >
      <p className="text-sm leading-5 text-stone-700 md:text-base md:leading-6">{message}</p>
      <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:justify-end">
        <Button
          variant="danger-outline"
          className="w-full sm:w-auto"
          onClick={onConfirm}
        >
          {confirmLabel}
        </Button>
        <Button
          variant={cancelVariant}
          className="w-full sm:w-auto"
          data-initial-focus="true"
          onClick={onCancel}
        >
          {cancelLabel}
        </Button>
      </div>
    </Modal>
  );
}
