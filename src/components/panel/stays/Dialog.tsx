"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";

import { usePanelI18n } from "@/components/panel/PanelLanguageProvider";

/**
 * Modal built on the native <dialog>: focus stays inside, Escape closes it and the
 * page behind is inert. A bottom sheet on phones, a centered card from `sm` up.
 * Mount it to open it; the parent unmounts it in `onClose`.
 */
export function Dialog({
  title,
  onClose,
  children,
  footer,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const { t } = usePanelI18n();
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const active = document.activeElement;
    // The element to give focus back to; never one inside this dialog.
    const opener = active instanceof HTMLElement && !dialog.contains(active) ? active : null;
    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = "hidden";
    if (!dialog.open) dialog.showModal();
    return () => {
      // Close first: while the dialog is modal the rest of the page is inert and
      // cannot take focus (this also runs on Strict Mode's extra effect pass).
      if (dialog.open) dialog.close();
      root.style.overflow = overflow;
      opener?.focus();
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      // Escape: let the parent unmount the dialog instead of the browser closing it.
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="bg-cream text-ink backdrop:bg-ink/45 mx-auto mt-auto mb-0 max-h-[92dvh] w-full max-w-none overflow-y-auto rounded-t-3xl p-0 shadow-xl sm:my-auto sm:max-w-lg sm:rounded-3xl"
    >
      <div className="space-y-5 p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <h2 id={titleId} className="text-xl leading-tight">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t("Cerrar")}
            className="text-ink-soft hover:bg-cream-dark hover:text-ink -mt-1 -mr-1 flex size-9 shrink-0 items-center justify-center rounded-full"
          >
            <svg
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
        {children}
      </div>
      {footer ? (
        <div className="border-cream-dark bg-cream sticky bottom-0 flex flex-wrap items-center justify-end gap-2 border-t px-5 py-3 sm:px-6">
          {footer}
        </div>
      ) : null}
    </dialog>
  );
}
