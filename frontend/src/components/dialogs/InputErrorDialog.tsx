/**
 * InputErrorDialog.tsx
 *
 * Modal mirroring desktop CustomMessageBox and CustomTitleBar
 * from osdagbridge.desktop.ui.dialogs.custom_messagebox.
 * Title defaults to "Input Error"; type "warning" (default) or "critical"
 * selects the desktop icon and OK button colours (orange / red).
 */

import React, { useEffect, useRef } from 'react';
import { useBridgeStore } from '../../store/useBridgeStore';
import { CustomTitleBar } from './CustomTitleBar';

export const InputErrorDialog: React.FC<{ nativeModal?: boolean }> = ({ nativeModal = false }) => {
  const inputErrorDialog = useBridgeStore((s) => s.inputErrorDialog);
  const dismissInputErrorDialog = useBridgeStore((s) => s.dismissInputErrorDialog);
  const modal = useRef<HTMLDialogElement | null>(null);
  const okButton = useRef<HTMLButtonElement>(null);
  const visible = inputErrorDialog !== null;

  useEffect(() => {
    if (!visible) return;
    const node = modal.current;
    if (nativeModal && node) {
      // Use the browser's modal layer to appear above Additional Inputs.
      node.showModal();
      okButton.current?.focus();
      return () => node.close();
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') dismissInputErrorDialog();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [dismissInputErrorDialog, nativeModal, visible]);

  if (!inputErrorDialog) return null;

  const isCritical = inputErrorDialog.type === 'critical';
  const Container = nativeModal ? 'dialog' : 'div';
  const cardWidth = nativeModal ? 'w-full' : 'min-w-[380px] max-w-[460px]';

  const handleOk = () => {
    inputErrorDialog.onOk();
    dismissInputErrorDialog();
  };

  return (
    <Container
      ref={(node: HTMLElement | null) => { modal.current = node instanceof HTMLDialogElement ? node : null; }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="input-error-title"
      aria-describedby="input-error-message"
      className={nativeModal
        ? 'm-auto max-h-[90dvh] w-[min(460px,calc(100vw-24px))] overflow-auto rounded-[4px] bg-transparent p-0 shadow-[0_8px_24px_rgba(0,0,0,0.25)] backdrop:bg-black/40'
        : 'fixed inset-0 bg-black/40 flex items-center justify-center z-[10000]'}
      onCancel={event => {
        event.preventDefault();
        dismissInputErrorDialog();
      }}
    >
      {/* Dialog card — mirrors CustomMessageBox (1px solid #90AF13 border, white bg) */}
      <div className={`bg-surface border border-accent rounded-[4px] shadow-[0_8px_24px_rgba(0,0,0,0.25)] overflow-hidden flex flex-col ${cardWidth}`}>
        <CustomTitleBar
          title={inputErrorDialog.title ?? 'Input Error'}
          titleId="input-error-title"
          onClose={dismissInputErrorDialog}
        />

        {/* ContentWidget — mirrors contentLayout (20px margins, icon, 12px text) */}
        <div className="p-[20px_20px_16px_20px] flex flex-col">
          {/* Inner row: warning/critical icon + text */}
          <div className="flex items-start gap-3.5">
            <img
              src={isCritical ? '/vectors/msg_critical.svg' : '/vectors/msg_warning.svg'}
              alt={isCritical ? 'Critical' : 'Warning'}
              width={34}
              height={34}
              className="shrink-0 block mt-0.5"
            />
            <div
              id="input-error-message"
              className="text-xs text-main leading-normal m-0 text-left whitespace-pre-line font-sans"
            >
              {inputErrorDialog.message}
            </div>
          </div>

          {/* Button layout — right-aligned OK button */}
          <div className="flex justify-end mt-4">
            <button
              ref={okButton}
              type="button"
              onClick={handleOk}
              autoFocus
              className={`h-[30px] min-w-[70px] px-[18px] py-[5px] text-white border-0 rounded-[5px] text-xs font-semibold cursor-pointer transition-colors ${
                isCritical
                  ? 'bg-[#F44336] hover:bg-[#E53935] active:bg-[#D32F2F]'
                  : 'bg-[#FF9800] hover:bg-[#FB8C00] active:bg-[#F57C00]'
              }`}
            >
              OK
            </button>
          </div>
        </div>
      </div>
    </Container>
  );
};
