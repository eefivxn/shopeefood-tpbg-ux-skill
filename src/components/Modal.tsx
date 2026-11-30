import React, { useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { useModalBehavior } from '../a11y/useModalBehavior';
import { cx } from '../design/cx';
import { Button } from './Button';

export interface ModalProps {
  readonly isOpen: boolean;
  readonly onDismiss: () => void;
  readonly title: string;
  readonly variant?: 'sheet' | 'dialog';
  readonly role?: 'dialog' | 'alertdialog';
  readonly initialFocusSelector?: string;
  readonly hideCloseButton?: boolean;
  readonly children: React.ReactNode;
  readonly footer?: React.ReactNode;
}

export function Modal({
  isOpen,
  onDismiss,
  title,
  variant = 'sheet',
  role = 'dialog',
  initialFocusSelector = '[data-initial-focus]',
  hideCloseButton = false,
  children,
  footer,
}: ModalProps): JSX.Element | null {
  const panelRef = useRef<HTMLDivElement>(null);

  useModalBehavior({
    panelRef: isOpen ? panelRef : { current: null },
    initialFocus: initialFocusSelector,
    onEscape: onDismiss,
  });

  if (!isOpen) return null;

  const overlayRoot = typeof document !== 'undefined' ? document.getElementById('overlay-root') : null;
  if (overlayRoot === null) return null;

  const content = (
    <>
      <div
        aria-hidden="true"
        className="fixed inset-0 z-40 bg-stone-900/60"
        onClick={onDismiss}
      />
      <div
        className={cx([
          'fixed inset-0 z-50 flex justify-center',
          variant === 'sheet' ? 'items-end md:items-center md:p-4' : 'items-center p-4',
        ])}
        onClick={onDismiss}
      >
        <div
          ref={panelRef}
          role={role}
          aria-modal="true"
          aria-labelledby="modal-title"
          tabIndex={-1}
          onClick={(e) => e.stopPropagation()}
          className={cx([
            'flex w-full flex-col overflow-hidden bg-white shadow-xl overscroll-contain',
            variant === 'sheet'
              ? 'max-h-[85vh] rounded-t-2xl md:max-w-lg md:rounded-2xl'
              : 'max-h-[85vh] max-w-sm rounded-2xl md:max-w-md',
          ])}
        >
          <div className="flex shrink-0 items-start justify-between gap-3 px-4 pb-2 pt-4">
            <h2 id="modal-title" className="min-w-0 break-words text-lg font-semibold leading-7 text-stone-900">
              {title}
            </h2>
            {!hideCloseButton && (
              <Button
                variant="icon"
                aria-label="Tutup"
                className="-mr-2 -mt-1"
                onClick={onDismiss}
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </Button>
            )}
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4">{children}</div>
          {footer !== undefined && (
            <div className="shrink-0 border-t border-stone-200 bg-white px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
              {footer}
            </div>
          )}
        </div>
      </div>
    </>
  );

  return createPortal(content, overlayRoot);
}
